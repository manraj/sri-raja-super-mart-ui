import { Link } from 'react-router-dom'
import { classNames } from '../../utils/classNames'

type TextLinkProps = {
  to: string
  label: string
  className?: string
}

export function TextLink({ to, label, className }: TextLinkProps) {
  return (
    <Link
      to={to}
      className={classNames(
        'inline-flex min-h-11 items-center justify-center rounded-xl px-5 py-2.5',
        'bg-primary text-sm font-medium text-white transition-opacity hover:opacity-90',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
        className,
      )}
    >
      {label}
    </Link>
  )
}
