import type { SaveStoreItemRow, StoreItem } from '../../integrations/backend/ecommerce/storeItem.types'

/** Editable price values of one store item; prices stay strings while the user types. */
export type PriceDraft = {
  listed: boolean
  mrp: string
  sellingPrice: string
}

export const MAX_PRICES_PER_SAVE = 200

const PRICE_PATTERN = /^\d{1,10}(\.\d{1,2})?$/

function priceText(price: number | null): string {
  return price == null ? '' : price.toFixed(2)
}

function normalizePrice(value: string): string {
  const trimmed = value.trim()
  return PRICE_PATTERN.test(trimmed) ? Number(trimmed).toFixed(2) : trimmed
}

function isValidPrice(value: string): boolean {
  return PRICE_PATTERN.test(value) && Number(value) > 0
}

export function toPriceDraft(item: StoreItem): PriceDraft {
  return { listed: item.listed, mrp: priceText(item.mrp), sellingPrice: priceText(item.sellingPrice) }
}

export function isPriceDraftDirty(item: StoreItem, draft: PriceDraft): boolean {
  return (
    draft.listed !== item.listed ||
    normalizePrice(draft.mrp) !== priceText(item.mrp) ||
    normalizePrice(draft.sellingPrice) !== priceText(item.sellingPrice)
  )
}

/** Mirrors the server rules (D-7) so most mistakes show inline before saving. */
export function validatePriceDraft(draft: PriceDraft): string | null {
  const mrp = draft.mrp.trim()
  const sellingPrice = draft.sellingPrice.trim()
  if (!mrp && !sellingPrice) {
    return draft.listed ? 'Set MRP and selling price before listing.' : null
  }
  if (!mrp || !sellingPrice) return 'Enter both MRP and selling price.'
  if (!isValidPrice(mrp) || !isValidPrice(sellingPrice)) return 'Enter prices above 0 with up to 2 decimals.'
  if (Number(sellingPrice) > Number(mrp)) return 'Selling price cannot be more than MRP.'
  return null
}

export function toSaveStoreItemRow(item: StoreItem, draft: PriceDraft): SaveStoreItemRow {
  const mrp = draft.mrp.trim()
  const sellingPrice = draft.sellingPrice.trim()
  return {
    itemId: item.itemId,
    listed: draft.listed,
    mrp: mrp ? Number(mrp) : null,
    sellingPrice: sellingPrice ? Number(sellingPrice) : null,
    version: item.version,
  }
}

/** "12% off" when both prices are valid and the selling price is below MRP. */
export function discountLabel(draft: PriceDraft): string | null {
  const mrp = draft.mrp.trim()
  const sellingPrice = draft.sellingPrice.trim()
  if (!isValidPrice(mrp) || !isValidPrice(sellingPrice)) return null
  const percent = Math.round((1 - Number(sellingPrice) / Number(mrp)) * 100)
  return percent > 0 ? `${percent}% off` : null
}
