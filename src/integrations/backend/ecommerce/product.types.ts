export type ProductStatus = 'DRAFT' | 'ACTIVE' | 'INACTIVE'

export interface CategorySummary {
  id: string
  name: string
  slug: string
}

export interface Category {
  id: string
  name: string
  slug: string
  parentId: string | null
}

export interface ProductImage {
  id?: string
  url: string
  sortOrder: number
  primary: boolean
}

/** Tenant catalog product. Price and stock are store-level and arrive with store pricing / inventory. */
export interface AdminProduct {
  id: string
  tenantId: string
  name: string
  slug: string | null
  brand: string | null
  shortDescription: string | null
  description: string | null
  category: CategorySummary | null
  status: ProductStatus
  primaryImageUrl: string | null
  galleryImages: ProductImage[]
  originOrganizationId: string | null
  originStoreId: string | null
  canEdit: boolean
  createdBy: string
  createdDate: string
  updatedBy: string | null
  updatedDate: string | null
  version: number
}

export interface AdminProductListItem {
  id: string
  tenantId: string
  name: string
  slug: string | null
  brand: string | null
  categoryId: string | null
  categoryName: string | null
  status: ProductStatus
  primaryImageUrl: string | null
  itemCount: number
  originStoreId: string | null
  canEdit: boolean
  updatedDate: string | null
}

export interface ProductPage {
  items: AdminProductListItem[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface SaveProductPayload {
  name: string
  slug?: string
  brand?: string
  shortDescription?: string
  description?: string
  categoryId?: string
  primaryImageUrl?: string
  galleryImages?: ProductImage[]
  activate?: boolean
}

export interface ProductListQuery {
  page?: number
  size?: number
  sort?: 'name' | 'createdDate' | 'updatedDate'
  direction?: 'asc' | 'desc'
  search?: string
  status?: ProductStatus | ''
  categoryId?: string
}
