import { BackendApiError } from '../../integrations/backend'
import type {
  AdminItem,
  SaveItemPayload,
  UnitOfMeasure,
} from '../../integrations/backend/ecommerce/item.types'
import { friendlyApiError } from '../../utils/organizationLabels'

export type ItemFormValues = {
  sku: string
  variantLabel: string
  netQuantity: string
  unitOfMeasure: UnitOfMeasure
  barcode: string
  hsnCode: string
  imageUrl: string
}

export type ItemFormErrors = Partial<Record<keyof ItemFormValues, string>>

export const UNIT_LABELS: Record<UnitOfMeasure, { short: string; long: string }> = {
  PIECE: { short: 'pc', long: 'Piece' },
  KG: { short: 'kg', long: 'Kilogram' },
  GRAM: { short: 'g', long: 'Gram' },
  LITRE: { short: 'L', long: 'Litre' },
  ML: { short: 'ml', long: 'Millilitre' },
  PACK: { short: 'pack', long: 'Pack' },
  DOZEN: { short: 'dozen', long: 'Dozen' },
}

export const ITEM_SKU_MAX_LENGTH = 80
export const ITEM_VARIANT_LABEL_MAX_LENGTH = 80
const SKU_PATTERN = /^[A-Za-z0-9._-]+$/
const BARCODE_PATTERN = /^\d{8,14}$/
const HSN_PATTERN = /^\d{4,8}$/
const NET_QUANTITY_PATTERN = /^\d{1,9}(\.\d{1,3})?$/

export function emptyItemValues(): ItemFormValues {
  return { sku: '', variantLabel: '', netQuantity: '', unitOfMeasure: 'KG', barcode: '', hsnCode: '', imageUrl: '' }
}

export function toItemValues(item: AdminItem): ItemFormValues {
  return {
    sku: item.sku,
    variantLabel: item.variantLabel ?? '',
    netQuantity: String(item.netQuantity),
    unitOfMeasure: item.unitOfMeasure,
    barcode: item.barcode ?? '',
    hsnCode: item.hsnCode ?? '',
    imageUrl: item.imageUrl ?? '',
  }
}

/** `requiresVariantLabel`: the product has (or will have) more than one item. */
export function validateItem(values: ItemFormValues, requiresVariantLabel: boolean): ItemFormErrors {
  const errors: ItemFormErrors = {}
  const sku = values.sku.trim()
  if (!sku) {
    errors.sku = 'SKU is required.'
  } else if (sku.length > ITEM_SKU_MAX_LENGTH || !SKU_PATTERN.test(sku)) {
    errors.sku = "Use letters, digits, '.', '_' and '-' only."
  }

  if (requiresVariantLabel && !values.variantLabel.trim()) {
    errors.variantLabel = 'Required when the product has more than one item, e.g. "5 kg".'
  }

  const quantity = values.netQuantity.trim()
  if (!NET_QUANTITY_PATTERN.test(quantity) || Number(quantity) <= 0) {
    errors.netQuantity = 'Enter a quantity above 0 with up to 3 decimals.'
  }

  if (values.barcode.trim() && !BARCODE_PATTERN.test(values.barcode.trim())) {
    errors.barcode = 'Barcode must be 8–14 digits (EAN/UPC).'
  }
  if (values.hsnCode.trim() && !HSN_PATTERN.test(values.hsnCode.trim())) {
    errors.hsnCode = 'HSN code must be 4–8 digits.'
  }
  return errors
}

export function toItemPayload(values: ItemFormValues): SaveItemPayload {
  return {
    sku: values.sku.trim(),
    variantLabel: values.variantLabel.trim() || undefined,
    netQuantity: Number(values.netQuantity.trim()),
    unitOfMeasure: values.unitOfMeasure,
    barcode: values.barcode.trim() || undefined,
    hsnCode: values.hsnCode.trim() || undefined,
    imageUrl: values.imageUrl.trim() || undefined,
  }
}

export function formatItemSize(item: Pick<AdminItem, 'netQuantity' | 'unitOfMeasure'>): string {
  return `${item.netQuantity} ${UNIT_LABELS[item.unitOfMeasure].short}`
}

export type ItemSaveError = {
  fieldErrors: ItemFormErrors
  message: string
}

const FIELD_ERRORS_BY_CODE: Record<string, (err: BackendApiError) => ItemFormErrors> = {
  SKU_EXISTS: () => ({ sku: 'This SKU is already used by another item in your catalog.' }),
  BARCODE_EXISTS: () => ({ barcode: 'This barcode is already used by another item.' }),
  ITEM_VARIANT_LABEL_REQUIRED: (err) => ({ variantLabel: err.message }),
}

export function toItemSaveError(err: unknown): ItemSaveError {
  if (!(err instanceof BackendApiError)) {
    return { fieldErrors: {}, message: 'Unable to save the item.' }
  }
  const toFieldErrors = err.code ? FIELD_ERRORS_BY_CODE[err.code] : undefined
  if (toFieldErrors) {
    return { fieldErrors: toFieldErrors(err), message: '' }
  }
  const message = err.status === 400 || err.status === 403 ? err.message : friendlyApiError(err.message, err.status)
  return { fieldErrors: {}, message: message || 'Unable to save the item.' }
}
