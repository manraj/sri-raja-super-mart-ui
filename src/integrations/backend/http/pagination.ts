import { backendRequest } from './apiClient'

export interface PageResult<T> {
  items: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

/** Backend PageResponse uses `content`; UI PageResult uses `items`. */
type BackendPage<T> = {
  content?: T[]
  items?: T[]
  page?: number
  size?: number
  totalElements?: number
  totalPages?: number
}

function toPageResult<T>(page: BackendPage<T> | null | undefined): PageResult<T> {
  const raw = page?.items ?? page?.content
  const items = Array.isArray(raw) ? raw : []
  return {
    items,
    page: page?.page ?? 0,
    size: page?.size ?? items.length,
    totalElements: page?.totalElements ?? items.length,
    totalPages: page?.totalPages ?? (items.length > 0 ? 1 : 0),
  }
}

export async function requestPage<T>(path: string, options?: RequestInit): Promise<PageResult<T>> {
  const data = await backendRequest<BackendPage<T>>(path, options)
  return toPageResult(data)
}
