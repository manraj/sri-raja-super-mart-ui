import type { ProductStatus } from '../../../integrations/backend/ecommerce/product.types'
import { classNames } from '../../../utils/classNames'

const styles: Record<ProductStatus, string> = {
  DRAFT: 'bg-slate-100 text-slate-700',
  ACTIVE: 'bg-soft-green text-primary',
  INACTIVE: 'bg-orange-100 text-orange-800',
}

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  return (
    <span
      className={classNames(
        'inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide',
        styles[status],
      )}
    >
      {status}
    </span>
  )
}
