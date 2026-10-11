import { classNames } from '../../../utils/classNames'

const toneByStatus: Record<string, string> = {
  ACTIVE: 'bg-soft-green text-primary',
  ENABLED: 'bg-soft-green text-primary',
  INACTIVE: 'bg-orange-100 text-orange-800',
  DISABLED: 'bg-orange-100 text-orange-800',
  SUSPENDED: 'bg-red-100 text-red-800',
  LOCKED: 'bg-red-100 text-red-800',
  INVITED: 'bg-slate-100 text-slate-700',
  DRAFT: 'bg-slate-100 text-slate-700',
  OPEN: 'bg-soft-green text-primary',
  CLOSED: 'bg-orange-100 text-orange-800',
}

type EntityStatusBadgeProps = {
  status: string
}

export function EntityStatusBadge({ status }: EntityStatusBadgeProps) {
  return (
    <span
      className={classNames(
        'inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide',
        toneByStatus[status] ?? 'bg-slate-100 text-slate-700',
      )}
    >
      {status.replace(/_/g, ' ')}
    </span>
  )
}
