import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CategoryForm } from '../../../components/admin/catalog/CategoryForm'
import { AdminPageHeader } from '../../../components/admin/organization/AdminPageHeader'
import { CardContainer, PageSeo, StatusMessage } from '../../../components/common'
import { ADMIN_ROUTES } from '../../../constants/admin'
import { useAuth } from '../../../features/auth/AuthContext'
import { canManageCategories } from '../../../features/catalog/categoryAccess'
import { buildParentOptions } from '../../../features/catalog/categoryTree'
import { useAdminStoreContext } from '../../../features/store/AdminStoreContext'
import { BackendApiError } from '../../../integrations/backend'
import { getCategory, getCategoryTree } from '../../../integrations/backend/ecommerce/categoryApi'
import type {
  AdminCategory,
  CategoryTreeNode,
} from '../../../integrations/backend/ecommerce/category.types'
import { formatDateTime } from '../../../utils/formatDate'
import { friendlyApiError } from '../../../utils/organizationLabels'

function CategoryMetaPanel({ category }: { category: AdminCategory }) {
  const { stores, currentStore } = useAdminStoreContext()
  const originStoreName = category.originOrganizationId
    ? [...stores, ...(currentStore ? [currentStore] : [])].find((s) => s.storeId === category.originOrganizationId)
        ?.displayName ?? 'Another store'
    : 'Tenant-wide'

  const rows: Array<[string, string]> = [
    ['Path', category.path],
    ['Created', `${formatDateTime(category.createdDate)}${category.createdBy ? ` by ${category.createdBy}` : ''}`],
    ['Updated', `${formatDateTime(category.updatedDate)}${category.updatedBy ? ` by ${category.updatedBy}` : ''}`],
    ['Created by store', originStoreName],
    ['Subcategories', String(category.childCount)],
    ['Products', String(category.productCount)],
  ]

  return (
    <CardContainer>
      <h2 className="mb-4 text-lg font-semibold">Details</h2>
      <dl className="space-y-3 text-sm">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-text-secondary">{label}</dt>
            <dd className="break-words font-medium text-text-primary">{value}</dd>
          </div>
        ))}
      </dl>
      <Link
        to={`${ADMIN_ROUTES.PRODUCTS}?categoryId=${category.id}`}
        className="mt-4 inline-block text-sm font-semibold text-primary hover:underline"
      >
        View products in this category
      </Link>
    </CardContainer>
  )
}

export function CategoryFormPage() {
  const { categoryId } = useParams<{ categoryId: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const canManage = canManageCategories(user)
  const isEdit = Boolean(categoryId)
  const initialParentId = searchParams.get('parentId') ?? ''

  const [tree, setTree] = useState<CategoryTreeNode[]>([])
  const [category, setCategory] = useState<AdminCategory | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [nodes, loaded] = await Promise.all([
        getCategoryTree(),
        categoryId ? getCategory(categoryId) : Promise.resolve(null),
      ])
      setTree(nodes)
      setCategory(loaded)
    } catch (err) {
      setError(
        err instanceof BackendApiError ? friendlyApiError(err.message, err.status) : 'Unable to load the category.',
      )
    } finally {
      setLoading(false)
    }
  }, [categoryId])

  useEffect(() => {
    void load()
  }, [load])

  const parentOptions = useMemo(
    () =>
      buildParentOptions(
        tree,
        category ? { id: category.id, currentParentId: category.parentId ?? '' } : undefined,
      ),
    [category, tree],
  )

  const readOnly = !canManage || (isEdit && category !== null && !category.canEdit)
  const readOnlyReason = !canManage
    ? 'You can view this category. Ask a store admin to change it.'
    : 'This category was created by another store, so you can view it but not change it.'

  const onSaved = (_saved: AdminCategory, addAnother: boolean) => {
    if (addAnother) {
      void getCategoryTree().then(setTree).catch(() => undefined)
      return
    }
    navigate(ADMIN_ROUTES.CATEGORIES)
  }

  const title = isEdit ? (category ? category.name : 'Edit category') : 'Add category'

  return (
    <>
      <PageSeo page={isEdit ? 'adminCategoryEdit' : 'adminCategoryNew'} />
      <AdminPageHeader
        title={title}
        description={isEdit ? 'Update the category details.' : 'Create a top-level category or a subcategory.'}
        breadcrumbs={[
          { label: 'Admin', to: ADMIN_ROUTES.ROOT },
          { label: 'Catalog' },
          { label: 'Categories', to: ADMIN_ROUTES.CATEGORIES },
          { label: isEdit ? 'Edit' : 'Add' },
        ]}
      />

      {error && <StatusMessage message={error} type="error" />}
      {loading && <p className="text-sm text-text-secondary">Loading…</p>}

      {!loading && !error && (!isEdit || category) && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <CategoryForm
            key={category ? `${category.id}:${category.version}` : `new:${initialParentId}`}
            category={category ?? undefined}
            initialParentId={initialParentId}
            parentOptions={parentOptions}
            readOnly={readOnly}
            readOnlyReason={readOnly ? readOnlyReason : undefined}
            onSaved={onSaved}
            onCancel={() => navigate(ADMIN_ROUTES.CATEGORIES)}
            onReload={() => void load()}
          />
          {category && (
            <div>
              <CategoryMetaPanel category={category} />
            </div>
          )}
        </div>
      )}
    </>
  )
}
