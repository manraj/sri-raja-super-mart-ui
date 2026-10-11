import { Link, NavLink, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import {
  ADMIN_NAV_LINKS,
  ADMIN_ROUTES,
  ORGANIZATION_NAV_LINKS,
  type NavNodeLabel,
} from '../../../constants/admin'
import { ROUTES } from '../../../constants'
import { canOpenAdminSection } from '../../../features/accessScope/adminSections'
import { useAuth } from '../../../features/auth/AuthContext'
import { useNodeLabels } from '../../../features/organization/NodeLabelsContext'
import { Logo } from '../../layout/Logo'
import { UserProfileMenu } from '../../layout/UserProfileMenu'
import { ScopeContextBar } from '../scope/ScopeContextBar'
import { classNames } from '../../../utils/classNames'

type AdminLayoutProps = {
  children: ReactNode
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const location = useLocation()
  const { user } = useAuth()
  const labels = useNodeLabels()
  const showOrgNav = location.pathname.startsWith(ADMIN_ROUTES.ORGANIZATION)

  const withNodeLabel = <T extends { label: string; nodeLabel?: NavNodeLabel }>(link: T) => ({
    ...link,
    label: link.nodeLabel ? labels[link.nodeLabel] : link.label,
  })
  const orgLinks = ORGANIZATION_NAV_LINKS.filter((link) => canOpenAdminSection(user, link.section)).map(
    withNodeLabel,
  )
  const adminLinks = ADMIN_NAV_LINKS.filter((link) => canOpenAdminSection(user, link.section)).map(withNodeLabel)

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
                    isActive || (to === ADMIN_ROUTES.ORGANIZATION && showOrgNav)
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
          </nav>
        </div>
        <ScopeContextBar />
        {showOrgNav && orgLinks.length > 0 && (
          <div className="border-t border-line bg-soft-green/20">
            <nav
              className="mx-auto flex w-full gap-1 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8"
              aria-label={`${labels.area} navigation`}
            >
              {orgLinks.map(({ to, label, ...rest }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={'end' in rest ? rest.end : false}
                  className={({ isActive }) =>
                    classNames(
                      'whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-surface text-primary shadow-sm'
                        : 'text-text-secondary hover:bg-surface/70 hover:text-primary',
                    )
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>
        )}
      </header>
      <main className="app-content mx-auto w-full min-w-0 flex-1">{children}</main>
    </div>
  )
}
