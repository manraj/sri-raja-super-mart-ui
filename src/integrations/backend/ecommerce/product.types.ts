export type ProductStatus = 'DRAFT' | 'ACTIVE' | 'INACTIVE'
export type StockStatus = 'IN_STOCK' | 'OUT_OF_STOCK'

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

export interface AdminProduct {
  id: string
  name: string
  slug: string | null
  sku: string | null
  shortDescription: string | null
  description: string | null
  category: CategorySummary | null
  regularPrice: number | null
  salePrice: number | null
  status: ProductStatus
  trackInventory: boolean
  stockQuantity: number
  stockStatus: StockStatus
  primaryImageUrl: string | null
  galleryImages: ProductImage[]
  createdBy: string
  createdDate: string
  updatedBy: string | null
  updatedDate: string | null
}

export interface AdminProductListItem {
  id: string
  name: string
  slug: string | null
  sku: string | null
  categoryName: string | null
  regularPrice: number | null
  salePrice: number | null
  status: ProductStatus
  stockStatus: StockStatus
  stockQuantity: number | null
  trackInventory: boolean
  primaryImageUrl: string | null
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
  sku?: string
  shortDescription?: string
  description?: string
  categoryId?: string
  regularPrice?: number
  salePrice?: number
  trackInventory?: boolean
  stockQuantity?: number
  primaryImageUrl?: string
  galleryImages?: ProductImage[]
  activate?: boolean
}

export interface ProductListQuery {
  page?: number
  size?: number
  sort?: 'name' | 'createdDate' | 'updatedDate' | 'price'
  direction?: 'asc' | 'desc'
  search?: string
  status?: ProductStatus | ''
  categoryId?: string
}
