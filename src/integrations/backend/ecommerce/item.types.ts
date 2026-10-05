export const UNITS_OF_MEASURE = ['PIECE', 'KG', 'GRAM', 'LITRE', 'ML', 'PACK', 'DOZEN'] as const

export type UnitOfMeasure = (typeof UNITS_OF_MEASURE)[number]

export type ItemStatus = 'ACTIVE' | 'INACTIVE'

/** Sellable unit (SKU) of a tenant product. Price and stock are store-level (Phases 4–5). */
export interface AdminItem {
  id: string
  tenantId: string
  productId: string
  sku: string
  barcode: string | null
  variantLabel: string | null
  unitOfMeasure: UnitOfMeasure
  netQuantity: number
  imageUrl: string | null
  hsnCode: string | null
  status: ItemStatus
  originOrganizationId: string | null
  originStoreId: string | null
  canEdit: boolean
  createdBy: string
  createdDate: string
  updatedBy: string | null
  updatedDate: string | null
  version: number
}

export interface SaveItemPayload {
  sku: string
  barcode?: string
  variantLabel?: string
  unitOfMeasure: UnitOfMeasure
  netQuantity: number
  imageUrl?: string
  hsnCode?: string
}
