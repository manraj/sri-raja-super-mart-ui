import { backendRequest } from '../http/apiClient'
import { ADMIN_API } from '../../../constants/admin'
import type { AdminItem, SaveItemPayload } from './item.types'

export function listProductItems(productId: string): Promise<AdminItem[]> {
  return backendRequest<AdminItem[]>(`${ADMIN_API.products}/${productId}/items`)
}

export function createItem(productId: string, payload: SaveItemPayload): Promise<AdminItem> {
  return backendRequest<AdminItem>(`${ADMIN_API.products}/${productId}/items`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateItem(itemId: string, payload: SaveItemPayload): Promise<AdminItem> {
  return backendRequest<AdminItem>(`${ADMIN_API.items}/${itemId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function activateItem(itemId: string): Promise<AdminItem> {
  return backendRequest<AdminItem>(`${ADMIN_API.items}/${itemId}/activate`, { method: 'PATCH' })
}

export function deactivateItem(itemId: string): Promise<AdminItem> {
  return backendRequest<AdminItem>(`${ADMIN_API.items}/${itemId}/deactivate`, { method: 'PATCH' })
}
