import { Link } from 'react-router-dom'
import { APP_NAME, ROUTES } from '../../constants'
import { classNames } from '../../utils/classNames'

type LogoProps = {
  className?: string
  size?: 'sm' | 'md'
}

export function Logo({ className, size = 'md' }: LogoProps) {
  return (
    <Link
      to={ROUTES.HOME}
      className={classNames('inline-flex shrink-0 items-center', className)}
      aria-label={APP_NAME}
    >
      <img
        src="/logo-header.webp"
        alt={APP_NAME}
        className={classNames(
          'w-auto object-contain',
          size === 'sm' ? 'h-10 sm:h-11' : 'h-12 sm:h-14',
        )}
        width={160}
        height={56}
      />
    </Link>
  )
}
