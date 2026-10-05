import { ADMIN_API } from '../../../constants/admin'
import { backendRequest } from '../http/apiClient'
import { requestPage, type PageResult } from '../http/pagination'
import type {
  EnableOnlineStorePayload,
  OnlineStore,
  OnlineStoreListQuery,
  UpdateOnlineStorePayload,
} from './store.types'

function toQuery(query: OnlineStoreListQuery): string {
  const params = new URLSearchParams()
  params.set('page', String(query.page ?? 0))
  params.set('size', String(query.size ?? 20))
  if (query.status) params.set('status', query.status)
  if (query.search?.trim()) params.set('search', query.search.trim())
  return `?${params.toString()}`
}

export function listOnlineStores(query: OnlineStoreListQuery = {}): Promise<PageResult<OnlineStore>> {
  return requestPage(`${ADMIN_API.stores}${toQuery(query)}`)
}

export function getCurrentOnlineStore(): Promise<OnlineStore> {
  return backendRequest(`${ADMIN_API.stores}/current`)
}

export function getOnlineStore(storeId: string): Promise<OnlineStore> {
  return backendRequest(`${ADMIN_API.stores}/${storeId}`)
}

export function enableOnlineStore(payload: EnableOnlineStorePayload): Promise<OnlineStore> {
  return backendRequest(ADMIN_API.stores, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateOnlineStore(storeId: string, payload: UpdateOnlineStorePayload): Promise<OnlineStore> {
  return backendRequest(`${ADMIN_API.stores}/${storeId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function openOnlineStore(storeId: string): Promise<OnlineStore> {
  return backendRequest(`${ADMIN_API.stores}/${storeId}/open`, { method: 'PATCH' })
}

export function closeOnlineStore(storeId: string): Promise<OnlineStore> {
  return backendRequest(`${ADMIN_API.stores}/${storeId}/close`, { method: 'PATCH' })
}
