import { ADMIN_API } from '../../../constants/admin'
import { backendRequest } from '../http/apiClient'
import { requestPage, type PageResult } from '../http/pagination'
import type { SaveStoreItemRow, StoreItem, StoreItemListQuery } from './storeItem.types'

function toQuery(query: StoreItemListQuery): string {
  const params = new URLSearchParams()
  params.set('page', String(query.page ?? 0))
  params.set('size', String(query.size ?? 50))
  if (query.search?.trim()) params.set('search', query.search.trim())
  if (query.categoryId) params.set('categoryId', query.categoryId)
  if (query.listed !== undefined) params.set('listed', String(query.listed))
  return `?${params.toString()}`
}

function storeItemsPath(storeId: string): string {
  return `${ADMIN_API.stores}/${encodeURIComponent(storeId)}/items`
}

export function listStoreItems(storeId: string, query: StoreItemListQuery = {}): Promise<PageResult<StoreItem>> {
  return requestPage(`${storeItemsPath(storeId)}${toQuery(query)}`)
}

/** All-or-nothing: the server validates every row before writing any (max 200 rows). */
export function saveStoreItems(storeId: string, items: SaveStoreItemRow[]): Promise<StoreItem[]> {
  return backendRequest(storeItemsPath(storeId), {
    method: 'PUT',
    body: JSON.stringify({ items }),
  })
}
