import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ProductStatusBadge } from '../../components/admin/products/ProductStatusBadge'
import { CardContainer, EmptyState, PageSeo, PrimaryButton, StatusMessage } from '../../components/common'
import { ADMIN_ROUTES } from '../../constants/admin'
import {
  activateProduct,
  deactivateProduct,
  listAdminProducts,
} from '../../integrations/backend/ecommerce/productApi'
import { listAdminCategories } from '../../integrations/backend/ecommerce/categoryApi'
import type {
  AdminProductListItem,
  Category,
  ProductListQuery,
  ProductPage,
  ProductStatus,
} from '../../integrations/backend/ecommerce/product.types'
import { BackendApiError } from '../../integrations/backend'
import { useAuth } from '../../features/auth/AuthContext'
import { PLATFORM_ROLES, canAccess } from '../../features/auth/accessControl'

const PAGE_SIZES = [20, 50, 100] as const
const OTHER_STORE_TOOLTIP = 'Created by another store'
const statusButtonClass =
  'text-primary hover:underline disabled:cursor-not-allowed disabled:text-text-secondary disabled:no-underline'

export function AdminProductsPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user } = useAuth()
  const canCreate = canAccess(user, {
    roles: [
      PLATFORM_ROLES.SUPER_ADMIN,
      PLATFORM_ROLES.TENANT_ADMIN,
      PLATFORM_ROLES.ORG_ADMIN,
      PLATFORM_ROLES.ORG_UNIT_ADMIN,
      PLATFORM_ROLES.ECOM_ADMIN,
      PLATFORM_ROLES.ECOM_MANAGER,
    ],
    permissions: ['ECOMMERCE_PRODUCT_ADMIN_CREATE'],
  })
  const [query, setQuery] = useState<ProductListQuery>(() => ({
    page: 0,
    size: 20,
    sort: 'updatedDate',
    direction: 'desc',
    categoryId: searchParams.get('categoryId') ?? undefined,
  }))
  const [data, setData] = useState<ProductPage | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionMessage, setActionMessage] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const page = await listAdminProducts(query)
      setData(page)
    } catch (err) {
      setError(err instanceof BackendApiError ? err.message : 'Unable to load products.')
    } finally {
      setLoading(false)
    }
  }, [query])

  useEffect(() => {
    void listAdminCategories().then(setCategories).catch(() => setCategories([]))
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const handleStatusAction = async (product: AdminProductListItem, action: 'activate' | 'deactivate') => {
    setActionMessage('')
    try {
      if (action === 'activate') {
        await activateProduct(product.id)
        setActionMessage(`${product.name} activated.`)
      } else {
        await deactivateProduct(product.id)
        setActionMessage(`${product.name} deactivated.`)
      }
      await load()
    } catch (err) {
      setActionMessage(err instanceof BackendApiError ? err.message : 'Action failed.')
    }
  }

  const hasFilters = Boolean(query.search || query.status || query.categoryId)
  const isEmpty = !loading && data && data.totalElements === 0

  return (
    <>
      <PageSeo page="adminProducts" />
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Products</h1>
          <p className="mt-1 text-sm text-text-secondary">Manage your ecommerce catalog.</p>
        </div>
        {canCreate && (
          <PrimaryButton label="Add Product" onClick={() => navigate(ADMIN_ROUTES.PRODUCT_NEW)} />
        )}
      </div>

      <CardContainer className="mb-6">
        <div className="grid gap-4 md:grid-cols-4">
          <input
            type="search"
            placeholder="Search name, brand, SKU or barcode"
            value={query.search ?? ''}
            onChange={(e) => setQuery((prev) => ({ ...prev, search: e.target.value, page: 0 }))}
            className="rounded-lg border border-line px-3 py-2 text-sm md:col-span-2"
          />
          <select
            value={query.status ?? ''}
            onChange={(e) =>
              setQuery((prev) => ({
                ...prev,
                status: e.target.value as ProductStatus | '',
                page: 0,
              }))
            }
            className="rounded-lg border border-line px-3 py-2 text-sm"
          >
            <option value="">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
          <select
            value={query.categoryId ?? ''}
            onChange={(e) => setQuery((prev) => ({ ...prev, categoryId: e.target.value, page: 0 }))}
            className="rounded-lg border border-line px-3 py-2 text-sm"
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <select
            value={query.sort ?? 'updatedDate'}
            onChange={(e) =>
              setQuery((prev) => ({
                ...prev,
                sort: e.target.value as ProductListQuery['sort'],
                page: 0,
              }))
            }
            className="rounded-lg border border-line px-3 py-2 text-sm"
          >
            <option value="updatedDate">Updated date</option>
            <option value="createdDate">Created date</option>
            <option value="name">Name</option>
          </select>
          <select
            value={query.direction ?? 'desc'}
            onChange={(e) =>
              setQuery((prev) => ({
                ...prev,
                direction: e.target.value as 'asc' | 'desc',
                page: 0,
              }))
            }
            className="rounded-lg border border-line px-3 py-2 text-sm"
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
          <select
            value={query.size ?? 20}
            onChange={(e) =>
              setQuery((prev) => ({ ...prev, size: Number(e.target.value), page: 0 }))
            }
            className="rounded-lg border border-line px-3 py-2 text-sm"
          >
            {PAGE_SIZES.map((size) => (
              <option key={size} value={size}>
                {size} per page
              </option>
            ))}
          </select>
        </div>
      </CardContainer>

      <StatusMessage message={actionMessage} type="success" />
      {error && <StatusMessage message={error} type="error" />}

      <CardContainer>
        {loading && <p className="text-sm text-text-secondary">Loading products…</p>}
        {isEmpty && !hasFilters && (
          <EmptyState
            title="No products have been added yet."
            description="Create your first product to get started."
          />
        )}
        {isEmpty && hasFilters && (
          <EmptyState title="No products match the selected filters." />
        )}

        {!loading && data && data.items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-text-secondary">
                  <th className="px-2 py-3 font-semibold">Product</th>
                  <th className="px-2 py-3 font-semibold">Brand</th>
                  <th className="px-2 py-3 font-semibold">Category</th>
                  <th className="px-2 py-3 font-semibold">Items</th>
                  <th className="px-2 py-3 font-semibold">Status</th>
                  <th className="px-2 py-3 font-semibold">Updated</th>
                  <th className="px-2 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((product) => (
                  <tr key={product.id} className="border-b border-line/70">
                    <td className="px-2 py-3">
                      <div className="flex items-center gap-3">
                        {product.primaryImageUrl ? (
                          <img
                            src={product.primaryImageUrl}
                            alt=""
                            className="h-10 w-10 rounded object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded bg-slate-100 text-xs text-text-secondary">
                            —
                          </div>
                        )}
                        <span className="font-medium text-text-primary">{product.name}</span>
                      </div>
                    </td>
                    <td className="px-2 py-3">{product.brand ?? '—'}</td>
                    <td className="px-2 py-3">{product.categoryName ?? '—'}</td>
                    <td className="px-2 py-3">{product.itemCount}</td>
                    <td className="px-2 py-3">
                      <ProductStatusBadge status={product.status} />
                    </td>
                    <td className="px-2 py-3">
                      {product.updatedDate
                        ? new Date(product.updatedDate).toLocaleString()
                        : '—'}
                    </td>
                    <td className="px-2 py-3">
                      <div className="flex flex-wrap gap-2">
                        <Link
                          to={ADMIN_ROUTES.productPreview(product.id)}
                          className="text-primary hover:underline"
                        >
                          Preview
                        </Link>
                        <Link
                          to={ADMIN_ROUTES.productEdit(product.id)}
                          className="text-primary hover:underline"
                          title={product.canEdit ? undefined : OTHER_STORE_TOOLTIP}
                        >
                          {product.canEdit ? 'Edit' : 'View'}
                        </Link>
                        {product.status !== 'ACTIVE' && (
                          <button
                            type="button"
                            onClick={() => void handleStatusAction(product, 'activate')}
                            className={statusButtonClass}
                            disabled={!product.canEdit}
                            title={product.canEdit ? undefined : OTHER_STORE_TOOLTIP}
                          >
                            Activate
                          </button>
                        )}
                        {product.status === 'ACTIVE' && (
                          <button
                            type="button"
                            onClick={() => void handleStatusAction(product, 'deactivate')}
                            className={statusButtonClass}
                            disabled={!product.canEdit}
                            title={product.canEdit ? undefined : OTHER_STORE_TOOLTIP}
                          >
                            Deactivate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && data && data.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <p className="text-sm text-text-secondary">
              Page {data.page + 1} of {data.totalPages} ({data.totalElements} products)
            </p>
            <div className="flex gap-2">
              <PrimaryButton
                label="Previous"
                disabled={data.page <= 0}
                onClick={() => setQuery((prev) => ({ ...prev, page: Math.max(0, (prev.page ?? 0) - 1) }))}
              />
              <PrimaryButton
                label="Next"
                disabled={data.page + 1 >= data.totalPages}
                onClick={() =>
                  setQuery((prev) => ({ ...prev, page: (prev.page ?? 0) + 1 }))
                }
              />
            </div>
          </div>
        )}
      </CardContainer>
    </>
  )
}
