import type { StoreItem } from '../../../integrations/backend/ecommerce/storeItem.types'
import { formatItemSize } from '../../../features/catalog/itemForm'
import {
  discountLabel,
  toPriceDraft,
  validatePriceDraft,
  type PriceDraft,
} from '../../../features/store/pricingDraft'
import { formatInr } from '../../../utils/currency'
import { classNames } from '../../../utils/classNames'

type PricingTableProps = {
  rows: StoreItem[]
  /** Unsaved drafts by item id; rows without a draft show saved values. */
  drafts: Record<string, PriceDraft>
  readOnly: boolean
  disabled: boolean
  onChange: (item: StoreItem, draft: PriceDraft) => void
}

const inputClass =
  'w-28 rounded-lg border px-2 py-1.5 text-right text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:bg-slate-50'

function visibilityWarnings(item: StoreItem): string[] {
  const warnings: string[] = []
  if (item.productStatus !== 'ACTIVE') warnings.push(`Product ${item.productStatus.toLowerCase()}`)
  if (item.itemStatus !== 'ACTIVE') warnings.push('Item inactive')
  return warnings
}

function savedPrice(price: number | null): string {
  return price == null ? '—' : formatInr(price)
}

export function PricingTable({ rows, drafts, readOnly, disabled, onChange }: PricingTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-line text-text-secondary">
            <th className="px-2 py-3 font-semibold">Item</th>
            <th className="px-2 py-3 font-semibold">Category</th>
            <th className="px-2 py-3 text-right font-semibold">MRP (₹)</th>
            <th className="px-2 py-3 text-right font-semibold">Selling price (₹)</th>
            <th className="px-2 py-3 font-semibold">Listed</th>
            <th className="px-2 py-3 font-semibold">Updated</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((item) => {
            const isDirty = Boolean(drafts[item.itemId])
            const draft = drafts[item.itemId] ?? toPriceDraft(item)
            const error = isDirty ? validatePriceDraft(draft) : null
            const discount = discountLabel(draft)
            const warnings = visibilityWarnings(item)
            const label = item.variantLabel ? `${item.productName} · ${item.variantLabel}` : item.productName
            const inputBorder = error ? 'border-red-500' : 'border-slate-300'

            return (
              <tr
                key={item.itemId}
                className={classNames('border-b border-line/70 align-top', isDirty && 'bg-soft-green/50')}
              >
                <td className="px-2 py-3">
                  <div className="flex items-start gap-3">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt="" className="h-10 w-10 shrink-0 rounded object-cover" />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-slate-100 text-xs text-text-secondary">
                        —
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-medium text-text-primary">
                        {label}
                        {isDirty && <span className="ml-2 text-xs font-semibold text-primary">Edited</span>}
                      </p>
                      <p className="text-xs text-text-secondary">
                        {item.sku} · {formatItemSize(item)}
                      </p>
                      {warnings.length > 0 && (
                        <p className="text-xs text-amber-700" title="Hidden from customers until active">
                          {warnings.join(' · ')}
                        </p>
                      )}
                      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
                    </div>
                  </div>
                </td>
                <td className="px-2 py-3">{item.categoryName ?? '—'}</td>
                <td className="px-2 py-3 text-right">
                  {readOnly ? (
                    savedPrice(item.mrp)
                  ) : (
                    <input
                      type="text"
                      inputMode="decimal"
                      aria-label={`MRP for ${item.sku}`}
                      placeholder="0.00"
                      value={draft.mrp}
                      disabled={disabled}
                      onChange={(e) => onChange(item, { ...draft, mrp: e.target.value })}
                      className={classNames(inputClass, inputBorder)}
                    />
                  )}
                </td>
                <td className="px-2 py-3 text-right">
                  {readOnly ? (
                    savedPrice(item.sellingPrice)
                  ) : (
                    <input
                      type="text"
                      inputMode="decimal"
                      aria-label={`Selling price for ${item.sku}`}
                      placeholder="0.00"
                      value={draft.sellingPrice}
                      disabled={disabled}
                      onChange={(e) => onChange(item, { ...draft, sellingPrice: e.target.value })}
                      className={classNames(inputClass, inputBorder)}
                    />
                  )}
                  {discount && <p className="mt-1 text-xs text-primary">{discount}</p>}
                </td>
                <td className="px-2 py-3">
                  {readOnly ? (
                    item.listed ? 'Yes' : 'No'
                  ) : (
                    <input
                      type="checkbox"
                      aria-label={`List ${item.sku} in this store`}
                      checked={draft.listed}
                      disabled={disabled}
                      onChange={(e) => onChange(item, { ...draft, listed: e.target.checked })}
                      className="h-4 w-4 accent-primary"
                    />
                  )}
                </td>
                <td className="px-2 py-3 text-xs text-text-secondary">
                  {item.updatedDate ? (
                    <>
                      <p>{new Date(item.updatedDate).toLocaleString()}</p>
                      {item.updatedBy && <p>{item.updatedBy}</p>}
                    </>
                  ) : (
                    'Not priced'
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
