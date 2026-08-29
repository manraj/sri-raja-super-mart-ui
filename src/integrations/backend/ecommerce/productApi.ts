import { backendRequest } from '../http/apiClient'
import { ADMIN_API, STOREFRONT_API } from '../../../constants/admin'
import type {
  AdminProduct,
  ProductListQuery,
  ProductPage,
  SaveProductPayload,
} from './product.types'

function toQueryString(query: ProductListQuery): string {
  const params = new URLSearchParams()
  params.set('page', String(query.page ?? 0))
  params.set('size', String(query.size ?? 20))
  if (query.sort) params.set('sort', query.sort)
  if (query.direction) params.set('direction', query.direction)
  if (query.search?.trim()) params.set('search', query.search.trim())
  if (query.status) params.set('status', query.status)
  if (query.categoryId) params.set('categoryId', query.categoryId)
  return params.toString()
}

export function listAdminProducts(query: ProductListQuery = {}): Promise<ProductPage> {
  return backendRequest<ProductPage>(`${ADMIN_API.products}?${toQueryString(query)}`)
}

export function getAdminProduct(productId: string): Promise<AdminProduct> {
  return backendRequest<AdminProduct>(`${ADMIN_API.products}/${productId}`)
}

export function createProduct(payload: SaveProductPayload): Promise<AdminProduct> {
  return backendRequest<AdminProduct>(ADMIN_API.products, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateProduct(productId: string, payload: SaveProductPayload): Promise<AdminProduct> {
  return backendRequest<AdminProduct>(`${ADMIN_API.products}/${productId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function activateProduct(productId: string): Promise<AdminProduct> {
  return backendRequest<AdminProduct>(`${ADMIN_API.products}/${productId}/activate`, {
    method: 'PATCH',
  })
}

export function deactivateProduct(productId: string): Promise<AdminProduct> {
  return backendRequest<AdminProduct>(`${ADMIN_API.products}/${productId}/deactivate`, {
    method: 'PATCH',
  })
}

export function listStorefrontProducts(): Promise<AdminProduct[]> {
  return backendRequest<AdminProduct[]>(STOREFRONT_API.products)
}

export function getStorefrontProduct(productId: string): Promise<AdminProduct> {
  return backendRequest<AdminProduct>(`${STOREFRONT_API.products}/${productId}`)
}
