import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ProductItemsTable } from '../../components/admin/products/ProductItemsTable'
import { ProductStatusBadge } from '../../components/admin/products/ProductStatusBadge'
import { CardContainer, PageSeo, PrimaryButton, StatusMessage } from '../../components/common'
import { ADMIN_ROUTES } from '../../constants/admin'
import { listProductItems } from '../../integrations/backend/ecommerce/itemApi'
import type { AdminItem } from '../../integrations/backend/ecommerce/item.types'
import {
  activateProduct,
  deactivateProduct,
  getAdminProduct,
} from '../../integrations/backend/ecommerce/productApi'
import type { AdminProduct } from '../../integrations/backend/ecommerce/product.types'
import { BackendApiError } from '../../integrations/backend'

export function AdminProductPreviewPage() {
  const { productId } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState<AdminProduct | null>(null)
  const [items, setItems] = useState<AdminItem[] | null>(null)
  const [itemsError, setItemsError] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!productId) return
    void getAdminProduct(productId)
      .then(setProduct)
      .catch((err) => setError(err instanceof BackendApiError ? err.message : 'Unable to load preview.'))
    void listProductItems(productId)
      .then(setItems)
      .catch(() => setItemsError('Unable to load items.'))
  }, [productId])

  const handleStatus = async (action: 'activate' | 'deactivate') => {
    if (!productId) return
    setMessage('')
    try {
      const updated =
        action === 'activate'
          ? await activateProduct(productId)
          : await deactivateProduct(productId)
      setProduct(updated)
      setMessage(action === 'activate' ? 'Product activated.' : 'Product deactivated.')
    } catch (err) {
      setMessage(err instanceof BackendApiError ? err.message : 'Status update failed.')
    }
  }

  if (error) return <StatusMessage message={error} type="error" />
  if (!product) return <p className="text-sm text-text-secondary">Loading preview…</p>

  return (
    <>
      <PageSeo page="adminProductPreview" />
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Product Preview</h1>
          <div className="mt-2">
            <ProductStatusBadge status={product.status} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <PrimaryButton
            label={product.canEdit ? 'Edit Product' : 'View details'}
            onClick={() => navigate(ADMIN_ROUTES.productEdit(product.id))}
          />
          <PrimaryButton label="Back to List" variant="secondary" onClick={() => navigate(ADMIN_ROUTES.PRODUCTS)} />
        </div>
      </div>

      <StatusMessage message={message} type="success" />

      <div className="grid gap-6 lg:grid-cols-2">
        <CardContainer>
          {product.primaryImageUrl ? (
            <img src={product.primaryImageUrl} alt={product.name} className="w-full rounded-lg object-cover" />
          ) : (
            <div className="flex h-48 items-center justify-center rounded-lg bg-slate-100 text-text-secondary">No image</div>
          )}
          {product.galleryImages.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-2">
              {product.galleryImages.map((image) => (
                <img key={image.id ?? image.url} src={image.url} alt="" className="h-20 w-full rounded object-cover" />
              ))}
            </div>
          )}
        </CardContainer>

        <CardContainer>
          <h2 className="text-xl font-bold text-text-primary">{product.name}</h2>
          {product.shortDescription && (
            <p className="mt-2 text-text-secondary">{product.shortDescription}</p>
          )}
          <p className="mt-4 text-sm text-text-secondary">Price: set in store pricing</p>
          <dl className="mt-6 space-y-2 text-sm">
            <div><dt className="font-medium text-text-primary">Brand</dt><dd>{product.brand ?? '—'}</dd></div>
            <div><dt className="font-medium text-text-primary">Category</dt><dd>{product.category?.name ?? '—'}</dd></div>
            <div><dt className="font-medium text-text-primary">Created</dt><dd>{new Date(product.createdDate).toLocaleString()}</dd></div>
            <div><dt className="font-medium text-text-primary">Updated</dt><dd>{product.updatedDate ? new Date(product.updatedDate).toLocaleString() : '—'}</dd></div>
          </dl>
          {product.description && (
            <div className="mt-6">
              <h3 className="font-semibold text-text-primary">Description</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm text-text-secondary">{product.description}</p>
            </div>
          )}
        </CardContainer>
      </div>

      <CardContainer className="mt-6">
        <h2 className="mb-2 text-lg font-semibold text-text-primary">Items (SKUs)</h2>
        <StatusMessage message={itemsError} type="error" />
        {!items && !itemsError && <p className="text-sm text-text-secondary">Loading items…</p>}
        {items && items.length === 0 && (
          <p className="text-sm text-text-secondary">No items yet. Add at least one item before activating.</p>
        )}
        {items && items.length > 0 && <ProductItemsTable items={items} />}
      </CardContainer>

      <div className="mt-6 flex gap-3">
        {product.status !== 'ACTIVE' && (
          <PrimaryButton
            label="Activate Product"
            disabled={!product.canEdit}
            onClick={() => void handleStatus('activate')}
          />
        )}
        {product.status === 'ACTIVE' && (
          <PrimaryButton
            label="Deactivate Product"
            variant="secondary"
            disabled={!product.canEdit}
            onClick={() => void handleStatus('deactivate')}
          />
        )}
        <Link to={ADMIN_ROUTES.PRODUCTS} className="inline-flex items-center text-sm font-medium text-primary hover:underline">
          Return to Product List
        </Link>
      </div>
    </>
  )
}
