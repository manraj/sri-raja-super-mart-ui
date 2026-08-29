import { useEffect, useMemo, useState } from 'react'
import { useBlocker, useNavigate, useParams } from 'react-router-dom'
import {
  CardContainer,
  FormField,
  PageSeo,
  PrimaryButton,
  StatusMessage,
} from '../../components/common'
import { ADMIN_ROUTES } from '../../constants/admin'
import { listAdminCategories } from '../../integrations/backend/ecommerce/categoryApi'
import {
  createProduct,
  getAdminProduct,
  updateProduct,
} from '../../integrations/backend/ecommerce/productApi'
import type { Category, ProductImage, SaveProductPayload } from '../../integrations/backend/ecommerce/product.types'
import { BackendApiError } from '../../integrations/backend'
import { slugify } from '../../utils/slugify'

type FormState = {
  name: string
  slug: string
  sku: string
  shortDescription: string
  description: string
  categoryId: string
  regularPrice: string
  salePrice: string
  trackInventory: boolean
  stockQuantity: string
  primaryImageUrl: string
  galleryUrls: string
}

const emptyForm: FormState = {
  name: '',
  slug: '',
  sku: '',
  shortDescription: '',
  description: '',
  categoryId: '',
  regularPrice: '',
  salePrice: '',
  trackInventory: false,
  stockQuantity: '0',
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
    sku: form.sku.trim() || undefined,
    shortDescription: form.shortDescription.trim() || undefined,
    description: form.description.trim() || undefined,
    categoryId: form.categoryId || undefined,
    regularPrice: form.regularPrice ? Number(form.regularPrice) : undefined,
    salePrice: form.salePrice ? Number(form.salePrice) : undefined,
    trackInventory: form.trackInventory,
    stockQuantity: form.stockQuantity ? Number(form.stockQuantity) : 0,
    primaryImageUrl: form.primaryImageUrl.trim() || undefined,
    galleryImages,
    activate,
  }
}

function fromProduct(product: Awaited<ReturnType<typeof getAdminProduct>>): FormState {
  return {
    name: product.name,
    slug: product.slug ?? '',
    sku: product.sku ?? '',
    shortDescription: product.shortDescription ?? '',
    description: product.description ?? '',
    categoryId: product.category?.id ?? '',
    regularPrice: product.regularPrice != null ? String(product.regularPrice) : '',
    salePrice: product.salePrice != null ? String(product.salePrice) : '',
    trackInventory: product.trackInventory,
    stockQuantity: String(product.stockQuantity ?? 0),
    primaryImageUrl: product.primaryImageUrl ?? '',
    galleryUrls: product.galleryImages.map((image) => image.url).join('\n'),
  }
}

export function AdminProductFormPage() {
  const { productId } = useParams()
  const isEdit = Boolean(productId)
  const navigate = useNavigate()
  const [form, setForm] = useState<FormState>(emptyForm)
  const [initialForm, setInitialForm] = useState<FormState>(emptyForm)
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const isDirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(initialForm), [form, initialForm])

  useBlocker(({ currentLocation, nextLocation }) => {
    if (!isDirty || currentLocation.pathname === nextLocation.pathname) return false
    return !window.confirm('You have unsaved changes. Leave this page?')
  })

  useEffect(() => {
    void listAdminCategories().then(setCategories).catch(() => setCategories([]))
  }, [])

  useEffect(() => {
    if (!productId) return
    setLoading(true)
    void getAdminProduct(productId)
      .then((product) => {
        const next = fromProduct(product)
        setForm(next)
        setInitialForm(next)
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
        setSuccess(activate ? 'Product created and activated.' : 'Draft saved.')
        navigate(ADMIN_ROUTES.productEdit(created.id), { replace: true })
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

      <div className="space-y-6">
        <CardContainer>
          <h2 className="mb-4 text-lg font-semibold text-text-primary">Basic information</h2>
          <FormField id="name" label="Product name" value={form.name} onChange={(e) => updateField('name', e.target.value)} required />
          <FormField id="slug" label="Slug" value={form.slug} onChange={(e) => updateField('slug', e.target.value)} />
          <FormField id="sku" label="SKU" value={form.sku} onChange={(e) => updateField('sku', e.target.value)} />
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
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </CardContainer>

        <CardContainer>
          <h2 className="mb-4 text-lg font-semibold text-text-primary">Pricing</h2>
          <FormField id="regularPrice" label="Regular price" type="number" min="0" step="0.01" value={form.regularPrice} onChange={(e) => updateField('regularPrice', e.target.value)} />
          <FormField id="salePrice" label="Sale price" type="number" min="0" step="0.01" value={form.salePrice} onChange={(e) => updateField('salePrice', e.target.value)} />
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

        <CardContainer>
          <h2 className="mb-4 text-lg font-semibold text-text-primary">Inventory</h2>
          <label className="mb-4 flex items-center gap-2 text-sm text-text-primary">
            <input type="checkbox" checked={form.trackInventory} onChange={(e) => updateField('trackInventory', e.target.checked)} />
            Track inventory
          </label>
          {form.trackInventory && (
            <FormField id="stockQuantity" label="Stock quantity" type="number" min="0" value={form.stockQuantity} onChange={(e) => updateField('stockQuantity', e.target.value)} />
          )}
        </CardContainer>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <PrimaryButton label="Save Draft" disabled={saving} onClick={() => void save(false)} />
        <PrimaryButton label="Save & Activate" disabled={saving} onClick={() => void save(true)} />
        <PrimaryButton
          label="Cancel"
          variant="secondary"
          onClick={() => {
            if (!isDirty || window.confirm('You have unsaved changes. Leave this page?')) {
              navigate(ADMIN_ROUTES.PRODUCTS)
            }
          }}
        />
      </div>
    </>
  )
}
