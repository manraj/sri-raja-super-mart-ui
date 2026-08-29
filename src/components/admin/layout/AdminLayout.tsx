import { Link, NavLink } from 'react-router-dom'
import type { ReactNode } from 'react'
import { ADMIN_ROUTES } from '../../../constants/admin'
import { ROUTES } from '../../../constants'
import { Logo } from '../../layout/Logo'
import { UserProfileMenu } from '../../layout/UserProfileMenu'
import { classNames } from '../../../utils/classNames'
const adminLinks = [
  { to: ADMIN_ROUTES.PRODUCTS, label: 'Products' },
] as const

type AdminLayoutProps = {
  children: ReactNode
}

export function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <div className="app-shell flex min-h-screen min-w-0 flex-col overflow-x-hidden">
      <header className="app-header border-b border-line bg-surface">
        <div className="app-header-inner mx-auto flex w-full items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Logo />
            <span className="rounded-full bg-soft-green px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
              Admin
            </span>
          </div>
          <nav className="flex items-center gap-2" aria-label="Admin navigation">
            {adminLinks.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  classNames(
                    'rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
                    isActive
                      ? 'bg-soft-green text-primary'
                      : 'text-text-secondary hover:bg-soft-green/60 hover:text-primary',
                  )
                }
              >
                {label}
              </NavLink>
            ))}
            <Link
              to={ROUTES.HOME}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-text-secondary hover:bg-soft-green/60 hover:text-primary"
            >
              Storefront
            </Link>
            <UserProfileMenu />
          </nav>        </div>
      </header>
      <main className="app-content mx-auto w-full min-w-0 flex-1">{children}</main>
    </div>
  )
}
