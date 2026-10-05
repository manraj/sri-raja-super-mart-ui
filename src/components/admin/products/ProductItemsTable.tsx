import type { AdminItem } from '../../../integrations/backend/ecommerce/item.types'
import { formatItemSize } from '../../../features/catalog/itemForm'
import { ProductStatusBadge } from './ProductStatusBadge'

export interface ProductItemActions {
  onEdit: (item: AdminItem) => void
  onToggleStatus: (item: AdminItem) => void
  /** Item whose action is in flight; its buttons are disabled. */
  busyItemId: string | null
  /** Disables every action, e.g. while the editor is open. */
  disabled: boolean
}

interface ProductItemsTableProps {
  items: AdminItem[]
  actions?: ProductItemActions
}

const OTHER_STORE_TOOLTIP = 'Created by another store'
const actionClass =
  'text-primary hover:underline disabled:cursor-not-allowed disabled:text-text-secondary disabled:no-underline'

export function ProductItemsTable({ items, actions }: ProductItemsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-line text-text-secondary">
            <th className="px-2 py-3 font-semibold">SKU</th>
            <th className="px-2 py-3 font-semibold">Variant</th>
            <th className="px-2 py-3 font-semibold">Size</th>
            <th className="px-2 py-3 font-semibold">Barcode</th>
            <th className="px-2 py-3 font-semibold">Status</th>
            {actions && <th className="px-2 py-3 font-semibold">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const actionDisabled = !actions || actions.disabled || actions.busyItemId === item.id || !item.canEdit
            const title = item.canEdit ? undefined : OTHER_STORE_TOOLTIP
            return (
              <tr key={item.id} className="border-b border-line/70">
                <td className="px-2 py-3 font-medium text-text-primary">{item.sku}</td>
                <td className="px-2 py-3">{item.variantLabel ?? '—'}</td>
                <td className="px-2 py-3">{formatItemSize(item)}</td>
                <td className="px-2 py-3">{item.barcode ?? '—'}</td>
                <td className="px-2 py-3">
                  <ProductStatusBadge status={item.status} />
                </td>
                {actions && (
                  <td className="px-2 py-3">
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        className={actionClass}
                        disabled={actionDisabled}
                        title={title}
                        onClick={() => actions.onEdit(item)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className={actionClass}
                        disabled={actionDisabled}
                        title={title}
                        onClick={() => actions.onToggleStatus(item)}
                      >
                        {item.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
