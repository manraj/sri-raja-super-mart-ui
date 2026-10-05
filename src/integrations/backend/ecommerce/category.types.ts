export type CategoryStatus = 'ACTIVE' | 'INACTIVE'

export interface AdminCategory {
  id: string
  tenantId: string
  parentId?: string | null
  parentName?: string | null
  name: string
  slug: string
  path: string
  depth: number
  description?: string | null
  imageUrl?: string | null
  sortOrder: number
  status: CategoryStatus
  childCount: number
  productCount: number
  originOrganizationId?: string | null
  originStoreId?: string | null
  canEdit: boolean
  createdBy?: string | null
  createdDate?: string | null
  updatedBy?: string | null
  updatedDate?: string | null
  version: number
}

export interface CategoryTreeNode extends AdminCategory {
  children?: CategoryTreeNode[]
}

export interface SaveCategoryPayload {
  name: string
  slug?: string
  parentId?: string | null
  description?: string
  imageUrl?: string
  sortOrder?: number
  status?: CategoryStatus
  /** Required on update; ignored on create. */
  version?: number
}

export interface ReorderCategoryItem {
  id: string
  sortOrder: number
}

export interface CategoryListQuery {
  search?: string
  status?: CategoryStatus | ''
  parentId?: string
  sort?: 'sortOrder' | 'name' | 'updatedDate'
  page?: number
  size?: number
}
