import { Link } from 'react-router-dom'
import { APP_NAME, ROUTES } from '../../constants'
import { classNames } from '../../utils/classNames'

type LogoProps = {
  className?: string
  size?: 'sm' | 'md'
  /** Show brand wordmark next to the mark (header). Footer can hide it. */
  showWordmark?: boolean
}

export function Logo({ className, size = 'md', showWordmark = true }: LogoProps) {
  return (
    <Link
      to={ROUTES.HOME}
      className={classNames(
        'inline-flex min-w-0 max-w-full shrink items-center gap-2 sm:gap-2.5',
        className,
      )}
      aria-label={APP_NAME}
    >
      <img
        src="/logo-header.webp"
        alt=""
        className={classNames(
          'w-auto shrink-0 object-contain',
          size === 'sm' ? 'h-9 sm:h-10' : 'h-10 sm:h-12',
        )}
        width={140}
        height={48}
      />
      {showWordmark && (
        <span
          className={classNames(
            'min-w-0 truncate font-semibold leading-none tracking-tight text-text-primary',
            size === 'sm'
              ? 'text-sm sm:text-[0.9375rem]'
              : 'text-sm sm:text-base',
          )}
        >
          Sri Raja Supermart
        </span>
      )}
    </Link>
  )
}
