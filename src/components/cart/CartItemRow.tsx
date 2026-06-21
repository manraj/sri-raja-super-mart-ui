import type { CartItem } from '../../types/cart'
import { formatInr } from '../../utils/currency'
import { classNames } from '../../utils/classNames'

type CartItemRowProps = {
  item: CartItem
  onUpdateQuantity: (productId: string, change: number) => void
  onRemove: (productId: string) => void
}

export function CartItemRow({ item, onUpdateQuantity, onRemove }: CartItemRowProps) {
  const subtotal = item.price * item.quantity

  return (
    <div className="flex flex-col gap-4 border-b border-slate-200 py-4 sm:flex-row sm:items-center">
      <img
        src={item.image}
        alt={item.name}
        className="h-20 w-20 shrink-0 rounded-lg object-cover"
      />
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold text-text-primary">{item.name}</h3>
        <p className="text-sm text-text-secondary">Price: {formatInr(item.price)}</p>
        <div className="mt-2 flex items-center gap-2 text-sm">
          <span className="text-text-secondary">Qty:</span>
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.id, -1)}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-300 text-lg leading-none"
            aria-label={`Decrease quantity of ${item.name}`}
          >
            −
          </button>
          <span className="min-w-6 text-center font-medium">{item.quantity}</span>
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.id, 1)}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-300 text-lg leading-none"
            aria-label={`Increase quantity of ${item.name}`}
          >
            +
          </button>
        </div>
        <p className="mt-1 text-sm font-medium text-text-primary">
          Subtotal: {formatInr(subtotal)}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onRemove(item.id)}
        className={classNames(
          'shrink-0 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white',
          'hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500',
        )}
      >
        Remove
      </button>
    </div>
  )
}
