import { backendRequest } from '../http/apiClient'
import { requestPage, type PageResult } from '../http/pagination'
import { ADMIN_API } from '../../../constants/admin'
import type { Category } from './product.types'
import type {
  AdminCategory,
  CategoryListQuery,
  CategoryStatus,
  CategoryTreeNode,
  ReorderCategoryItem,
  SaveCategoryPayload,
} from './category.types'

function toQuery(query: CategoryListQuery): string {
  const params = new URLSearchParams()
  params.set('page', String(query.page ?? 0))
  params.set('size', String(query.size ?? 50))
  if (query.search?.trim()) params.set('search', query.search.trim())
  if (query.status) params.set('status', query.status)
  if (query.parentId) params.set('parentId', query.parentId)
  if (query.sort) params.set('sort', query.sort)
  return `?${params.toString()}`
}

export function listAdminCategories(): Promise<Category[]> {
  return requestPage<Category>(`${ADMIN_API.categories}?size=200&sort=name`).then((page) => page.items)
}

export function listCategories(query: CategoryListQuery = {}): Promise<PageResult<AdminCategory>> {
  return requestPage<AdminCategory>(`${ADMIN_API.categories}${toQuery(query)}`)
}

export function getCategoryTree(status?: CategoryStatus): Promise<CategoryTreeNode[]> {
  const suffix = status ? `?status=${status}` : ''
  return backendRequest<CategoryTreeNode[]>(`${ADMIN_API.categories}/tree${suffix}`)
}

export function getCategory(categoryId: string): Promise<AdminCategory> {
  return backendRequest<AdminCategory>(`${ADMIN_API.categories}/${categoryId}`)
}

export function createCategory(payload: SaveCategoryPayload): Promise<AdminCategory> {
  return backendRequest<AdminCategory>(ADMIN_API.categories, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateCategory(categoryId: string, payload: SaveCategoryPayload): Promise<AdminCategory> {
  return backendRequest<AdminCategory>(`${ADMIN_API.categories}/${categoryId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function activateCategory(categoryId: string): Promise<AdminCategory> {
  return backendRequest<AdminCategory>(`${ADMIN_API.categories}/${categoryId}/activate`, { method: 'PATCH' })
}

export function deactivateCategory(categoryId: string): Promise<AdminCategory> {
  return backendRequest<AdminCategory>(`${ADMIN_API.categories}/${categoryId}/deactivate`, { method: 'PATCH' })
}

export function deleteCategory(categoryId: string): Promise<void> {
  return backendRequest<void>(`${ADMIN_API.categories}/${categoryId}`, { method: 'DELETE' })
}

export function reorderCategories(items: ReorderCategoryItem[]): Promise<AdminCategory[]> {
  return backendRequest<AdminCategory[]>(`${ADMIN_API.categories}/reorder`, {
    method: 'PATCH',
    body: JSON.stringify(items),
  })
}
