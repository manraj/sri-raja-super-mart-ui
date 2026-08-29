import { backendRequest } from '../http/apiClient'
import { ADMIN_API } from '../../../constants/admin'
import type { Category } from './product.types'

export function listAdminCategories(): Promise<Category[]> {
  return backendRequest<Category[]>(ADMIN_API.categories)
}
