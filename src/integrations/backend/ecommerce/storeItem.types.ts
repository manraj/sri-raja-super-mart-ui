import type { ItemStatus, UnitOfMeasure } from './item.types'
import type { ProductStatus } from './product.types'

/**
 * A tenant item as seen by one store. Store fields (`storeItemId`, prices, audit, `version`) are null until the
 * store prices the item; `listed` is then false.
 */
export interface StoreItem {
  storeId: string
  itemId: string
  productId: string
  productName: string
  brand: string | null
  categoryId: string | null
  categoryName: string | null
  sku: string
  barcode: string | null
  variantLabel: string | null
  unitOfMeasure: UnitOfMeasure
  netQuantity: number
  imageUrl: string | null
  itemStatus: ItemStatus
  productStatus: ProductStatus
  storeItemId: string | null
  listed: boolean
  mrp: number | null
  sellingPrice: number | null
  updatedBy: string | null
  updatedDate: string | null
  version: number | null
}

export interface StoreItemListQuery {
  search?: string
  categoryId?: string
  listed?: boolean
  page?: number
  size?: number
}

export interface SaveStoreItemRow {
  itemId: string
  listed: boolean
  mrp: number | null
  sellingPrice: number | null
  /** Null when the store has never priced the item. */
  version: number | null
}
