import { classNames } from '../../utils/classNames'

export type PrimaryButtonVariant = 'primary' | 'secondary'

export interface PrimaryButtonProps {
  label: string
  onClick?: () => void
  variant?: PrimaryButtonVariant
  disabled?: boolean
  fullWidth?: boolean
  type?: 'button' | 'submit' | 'reset'
  className?: string
}

const variantStyles: Record<PrimaryButtonVariant, string> = {
  primary: 'bg-primary text-white hover:opacity-90 focus-visible:ring-primary',
  secondary: 'bg-secondary text-white hover:opacity-90 focus-visible:ring-secondary',
}

export function PrimaryButton({
  label,
  onClick,
  variant = 'primary',
  disabled = false,
  fullWidth = false,
  type = 'button',
  className,
}: PrimaryButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={classNames(
        'inline-flex min-h-11 items-center justify-center rounded-xl px-5 py-2.5',
        'text-sm font-medium transition-opacity sm:text-base',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-50',
        fullWidth && 'w-full',
        variantStyles[variant],
        className,
      )}
    >
      {label}
    </button>
  )
}
