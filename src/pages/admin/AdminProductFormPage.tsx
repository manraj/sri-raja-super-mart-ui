import { useEffect, useMemo, useRef, useState } from 'react'
import { useBlocker, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ProductItemsSection } from '../../components/admin/products/ProductItemsSection'
import {
  CardContainer,
  FormField,
  PageSeo,
  PrimaryButton,
  StatusMessage,
} from '../../components/common'
import { ADMIN_ROUTES } from '../../constants/admin'
import { buildProductCategoryOptions } from '../../features/catalog/categoryTree'
import { getCategoryTree } from '../../integrations/backend/ecommerce/categoryApi'
import type { CategoryTreeNode } from '../../integrations/backend/ecommerce/category.types'
import type { AdminItem } from '../../integrations/backend/ecommerce/item.types'
import {
  createProduct,
  getAdminProduct,
  updateProduct,
} from '../../integrations/backend/ecommerce/productApi'
import type { ProductImage, SaveProductPayload } from '../../integrations/backend/ecommerce/product.types'
import { BackendApiError } from '../../integrations/backend'
import { slugify } from '../../utils/slugify'

const DRAFT_CREATED_NOTICE = 'Draft saved. Add the items (SKUs) below, then activate the product.'

type FormState = {
  name: string
  slug: string
  brand: string
  shortDescription: string
  description: string
  categoryId: string
  primaryImageUrl: string
  galleryUrls: string
}

const emptyForm: FormState = {
  name: '',
  slug: '',
  brand: '',
  shortDescription: '',
  description: '',
  categoryId: '',
  primaryImageUrl: '',
  galleryUrls: '',
}

function toPayload(form: FormState, activate?: boolean): SaveProductPayload {
  const galleryImages: ProductImage[] = form.galleryUrls
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((url, index) => ({ url, sortOrder: index, primary: false }))

  return {
    name: form.name.trim(),
    slug: form.slug.trim() || slugify(form.name),
    brand: form.brand.trim() || undefined,
    shortDescription: form.shortDescription.trim() || undefined,
    description: form.description.trim() || undefined,
    categoryId: form.categoryId || undefined,
    primaryImageUrl: form.primaryImageUrl.trim() || undefined,
    galleryImages,
    activate,
  }
}

function fromProduct(product: Awaited<ReturnType<typeof getAdminProduct>>): FormState {
  return {
    name: product.name,
    slug: product.slug ?? '',
    brand: product.brand ?? '',
    shortDescription: product.shortDescription ?? '',
    description: product.description ?? '',
    categoryId: product.category?.id ?? '',
    primaryImageUrl: product.primaryImageUrl ?? '',
    galleryUrls: product.galleryImages.map((image) => image.url).join('\n'),
  }
}

export function AdminProductFormPage() {
  const { productId } = useParams()
  const isEdit = Boolean(productId)
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState<FormState>(emptyForm)
  const [initialForm, setInitialForm] = useState<FormState>(emptyForm)
  const [categoryTree, setCategoryTree] = useState<CategoryTreeNode[]>([])
  const [items, setItems] = useState<AdminItem[]>([])
  const [loading, setLoading] = useState(isEdit)
  const [canEdit, setCanEdit] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(() => (location.state as { notice?: string } | null)?.notice ?? '')
  // Set right before a navigation that is already confirmed or saved, so the blocker does not prompt again.
  const skipUnsavedPromptRef = useRef(false)

  const isDirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(initialForm), [form, initialForm])
  const categoryOptions = useMemo(
    () => buildProductCategoryOptions(categoryTree, initialForm.categoryId),
    [categoryTree, initialForm.categoryId],
  )
  const hasActiveItem = items.some((item) => item.status === 'ACTIVE')

  useBlocker(({ currentLocation, nextLocation }) => {
    if (skipUnsavedPromptRef.current) {
      skipUnsavedPromptRef.current = false
      return false
    }
    if (!isDirty || currentLocation.pathname === nextLocation.pathname) return false
    return !window.confirm('You have unsaved changes. Leave this page?')
  })

  useEffect(() => {
    void getCategoryTree().then(setCategoryTree).catch(() => setCategoryTree([]))
  }, [])

  useEffect(() => {
    if (!productId) return
    setLoading(true)
    void getAdminProduct(productId)
      .then((product) => {
        const next = fromProduct(product)
        setForm(next)
        setInitialForm(next)
        setCanEdit(product.canEdit)
      })
      .catch((err) => {
        setError(err instanceof BackendApiError ? err.message : 'Unable to load product.')
      })
      .finally(() => setLoading(false))
  }, [productId])

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'name' && !isEdit && !prev.slug) {
        next.slug = slugify(String(value))
      }
      return next
    })
  }

  const save = async (activate?: boolean) => {
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const payload = toPayload(form, activate)
      if (isEdit && productId) {
        await updateProduct(productId, payload)
        setSuccess(activate ? 'Product saved and activated.' : 'Product updated.')
      } else {
        const created = await createProduct(payload)
        setSuccess(DRAFT_CREATED_NOTICE)
        skipUnsavedPromptRef.current = true
        navigate(ADMIN_ROUTES.productEdit(created.id), { replace: true, state: { notice: DRAFT_CREATED_NOTICE } })
      }
      setInitialForm(form)
    } catch (err) {
      setError(err instanceof BackendApiError ? err.message : 'Unable to save product.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="text-sm text-text-secondary">Loading product…</p>
  }

  return (
    <>
      <PageSeo page={isEdit ? 'adminProductEdit' : 'adminProductNew'} />
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">
          {isEdit ? 'Edit Product' : 'Add Product'}
        </h1>
      </div>

      <StatusMessage message={error} type="error" />
      <StatusMessage message={success} type="success" />
      {!canEdit && (
        <StatusMessage
          message="This product was created by another store. You can view it but not change it."
          type="error"
        />
      )}

      <div className="space-y-6">
        <CardContainer>
          <h2 className="mb-4 text-lg font-semibold text-text-primary">Basic information</h2>
          <FormField id="name" label="Product name" value={form.name} onChange={(e) => updateField('name', e.target.value)} required />
          <FormField id="slug" label="Slug" value={form.slug} onChange={(e) => updateField('slug', e.target.value)} />
          <FormField id="brand" label="Brand" value={form.brand} onChange={(e) => updateField('brand', e.target.value)} />
          <FormField id="shortDescription" label="Short description" value={form.shortDescription} onChange={(e) => updateField('shortDescription', e.target.value)} />
          <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-text-primary">Description</label>
          <textarea
            id="description"
            rows={5}
            value={form.description}
            onChange={(e) => updateField('description', e.target.value)}
            className="mb-4 w-full rounded-lg border border-line px-3 py-2.5 text-sm"
          />
        </CardContainer>

        <CardContainer>
          <h2 className="mb-4 text-lg font-semibold text-text-primary">Classification</h2>
          <label htmlFor="categoryId" className="mb-1.5 block text-sm font-medium text-text-primary">Category</label>
          <select
            id="categoryId"
            value={form.categoryId}
            onChange={(e) => updateField('categoryId', e.target.value)}
            className="mb-4 w-full rounded-lg border border-line px-3 py-2.5 text-sm"
          >
            <option value="">Select category</option>
            {categoryOptions.map((option) => (
              <option key={option.id} value={option.id} disabled={option.disabled}>
                {option.label}
              </option>
            ))}
          </select>
        </CardContainer>

        <CardContainer>
          <h2 className="mb-4 text-lg font-semibold text-text-primary">Images</h2>
          <FormField id="primaryImageUrl" label="Primary image URL" value={form.primaryImageUrl} onChange={(e) => updateField('primaryImageUrl', e.target.value)} placeholder="/products/tomato.webp" />
          <label htmlFor="galleryUrls" className="mb-1.5 block text-sm font-medium text-text-primary">Gallery image URLs (one per line)</label>
          <textarea
            id="galleryUrls"
            rows={4}
            value={form.galleryUrls}
            onChange={(e) => updateField('galleryUrls', e.target.value)}
            className="mb-4 w-full rounded-lg border border-line px-3 py-2.5 text-sm"
          />
        </CardContainer>

        {productId ? (
          <ProductItemsSection productId={productId} canEditProduct={canEdit} onItemsChange={setItems} />
        ) : (
          <CardContainer>
            <h2 className="text-lg font-semibold text-text-primary">Items (SKUs)</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Save the draft first, then add the product&apos;s items here.
            </p>
          </CardContainer>
        )}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <PrimaryButton label="Save Draft" disabled={saving || !canEdit} onClick={() => void save(false)} />
        {isEdit && (
          <PrimaryButton
            label="Save & Activate"
            disabled={saving || !canEdit || !hasActiveItem}
            onClick={() => void save(true)}
          />
        )}
        {isEdit && canEdit && !hasActiveItem && (
          <p className="text-sm text-text-secondary">Add an active item to activate the product.</p>
        )}
        <PrimaryButton
          label="Cancel"
          variant="secondary"
          onClick={() => {
            if (!isDirty || window.confirm('You have unsaved changes. Leave this page?')) {
              skipUnsavedPromptRef.current = true
              navigate(ADMIN_ROUTES.PRODUCTS)
            }
          }}
        />
      </div>
    </>
  )
}
