import { FormField, PrimaryButton } from '../../common'
import { UNITS_OF_MEASURE, type UnitOfMeasure } from '../../../integrations/backend/ecommerce/item.types'
import {
  ITEM_SKU_MAX_LENGTH,
  ITEM_VARIANT_LABEL_MAX_LENGTH,
  UNIT_LABELS,
  type ItemFormErrors,
  type ItemFormValues,
} from '../../../features/catalog/itemForm'

interface ProductItemEditorProps {
  title: string
  values: ItemFormValues
  fieldErrors: ItemFormErrors
  requiresVariantLabel: boolean
  saving: boolean
  onChange: (patch: Partial<ItemFormValues>) => void
  onSave: () => void
  onCancel: () => void
}

export function ProductItemEditor({
  title,
  values,
  fieldErrors,
  requiresVariantLabel,
  saving,
  onChange,
  onSave,
  onCancel,
}: ProductItemEditorProps) {
  return (
    <form
      className="mt-4 rounded-lg border border-line bg-background p-4"
      onSubmit={(event) => {
        event.preventDefault()
        onSave()
      }}
      noValidate
    >
      <h3 className="mb-4 font-semibold text-text-primary">{title}</h3>
      <div className="grid gap-x-4 sm:grid-cols-2 lg:grid-cols-3">
        <FormField
          id="itemSku"
          label="SKU"
          value={values.sku}
          onChange={(e) => onChange({ sku: e.target.value })}
          error={fieldErrors.sku}
          maxLength={ITEM_SKU_MAX_LENGTH}
          placeholder="IG-BAS-5KG"
          required
        />
        <FormField
          id="itemVariantLabel"
          label={requiresVariantLabel ? 'Variant label' : 'Variant label (optional)'}
          value={values.variantLabel}
          onChange={(e) => onChange({ variantLabel: e.target.value })}
          error={fieldErrors.variantLabel}
          maxLength={ITEM_VARIANT_LABEL_MAX_LENGTH}
          placeholder="5 kg"
        />
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <FormField
            id="itemNetQuantity"
            label="Net quantity"
            value={values.netQuantity}
            onChange={(e) => onChange({ netQuantity: e.target.value })}
            error={fieldErrors.netQuantity}
            inputMode="decimal"
            placeholder="5"
            required
          />
          <div className="mb-4">
            <label htmlFor="itemUnit" className="mb-1.5 block text-sm font-medium text-text-primary">
              Unit
            </label>
            <select
              id="itemUnit"
              value={values.unitOfMeasure}
              onChange={(e) => onChange({ unitOfMeasure: e.target.value as UnitOfMeasure })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {UNITS_OF_MEASURE.map((unit) => (
                <option key={unit} value={unit}>
                  {UNIT_LABELS[unit].long} ({UNIT_LABELS[unit].short})
                </option>
              ))}
            </select>
          </div>
        </div>
        <FormField
          id="itemBarcode"
          label="Barcode (optional)"
          value={values.barcode}
          onChange={(e) => onChange({ barcode: e.target.value })}
          error={fieldErrors.barcode}
          inputMode="numeric"
          placeholder="EAN / UPC"
        />
        <FormField
          id="itemHsnCode"
          label="HSN code (optional)"
          value={values.hsnCode}
          onChange={(e) => onChange({ hsnCode: e.target.value })}
          error={fieldErrors.hsnCode}
          inputMode="numeric"
        />
        <FormField
          id="itemImageUrl"
          label="Image URL (optional)"
          value={values.imageUrl}
          onChange={(e) => onChange({ imageUrl: e.target.value })}
          placeholder="Uses the product image when empty"
        />
      </div>
      <div className="flex flex-wrap gap-3">
        <PrimaryButton type="submit" label={saving ? 'Saving…' : 'Save item'} disabled={saving} />
        <PrimaryButton label="Cancel" variant="secondary" disabled={saving} onClick={onCancel} />
      </div>
    </form>
  )
}
