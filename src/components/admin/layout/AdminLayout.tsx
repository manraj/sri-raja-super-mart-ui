import { Link, NavLink, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { ADMIN_ROUTES, ORGANIZATION_NAV_LINKS } from '../../../constants/admin'
import { ROUTES } from '../../../constants'
import { useAuth } from '../../../features/auth/AuthContext'
import { PLATFORM_ROLES, canAccess } from '../../../features/auth/accessControl'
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
  const showOrgNav = location.pathname.startsWith(ADMIN_ROUTES.ORGANIZATION)

  const catalogViewerRoles = [
    PLATFORM_ROLES.SUPER_ADMIN,
    PLATFORM_ROLES.TENANT_ADMIN,
    PLATFORM_ROLES.ORG_ADMIN,
    PLATFORM_ROLES.ORG_UNIT_ADMIN,
    PLATFORM_ROLES.ORG_MANAGER,
    PLATFORM_ROLES.ECOM_ADMIN,
    PLATFORM_ROLES.ECOM_MANAGER,
    PLATFORM_ROLES.STAFF,
  ]

  const showProducts = canAccess(user, {
    roles: catalogViewerRoles,
    permissions: ['ECOMMERCE_PRODUCT_ADMIN_VIEW'],
  })

  const showCategories = canAccess(user, {
    roles: catalogViewerRoles,
    permissions: ['ECOMMERCE_CATEGORY_ADMIN_VIEW'],
  })

  const showOrganization = canAccess(user, {
    roles: [
      PLATFORM_ROLES.SUPER_ADMIN,
      PLATFORM_ROLES.TENANT_ADMIN,
      PLATFORM_ROLES.ORG_ADMIN,
      PLATFORM_ROLES.ORG_UNIT_ADMIN,
      PLATFORM_ROLES.ORG_MANAGER,
      PLATFORM_ROLES.ECOM_ADMIN,
      PLATFORM_ROLES.ECOM_MANAGER,
      PLATFORM_ROLES.STAFF,
    ],
    permissions: ['ORGANIZATION_VIEW', 'ORGANIZATION_TENANT_VIEW'],
  })

  const orgLinks = ORGANIZATION_NAV_LINKS.filter((link) => {
    if (link.to === ADMIN_ROUTES.TENANTS) {
      return canAccess(user, {
        roles: [PLATFORM_ROLES.SUPER_ADMIN, PLATFORM_ROLES.TENANT_ADMIN],
        permissions: ['ORGANIZATION_TENANT_VIEW'],
      })
    }
    if (link.to === ADMIN_ROUTES.APPLICATIONS) {
      return canAccess(user, {
        roles: [PLATFORM_ROLES.SUPER_ADMIN, PLATFORM_ROLES.TENANT_ADMIN],
        permissions: ['ORGANIZATION_APPLICATION_VIEW'],
      })
    }
    return showOrganization
  })

  const showStoreSettings = canAccess(user, { permissions: ['ECOMMERCE_STORE_ADMIN_VIEW'] })
  const showPricing = canAccess(user, { permissions: ['ECOMMERCE_PRICING_ADMIN_VIEW'] })

  const adminLinks = [
    ...(showCategories ? [{ to: ADMIN_ROUTES.CATEGORIES, label: 'Categories' }] : []),
    ...(showProducts ? [{ to: ADMIN_ROUTES.PRODUCTS, label: 'Products' }] : []),
    ...(showPricing ? [{ to: ADMIN_ROUTES.STORE_PRICING, label: 'Pricing' }] : []),
    ...(showStoreSettings ? [{ to: ADMIN_ROUTES.STORE_SETTINGS, label: 'Online Store' }] : []),
    ...(showOrganization ? [{ to: ADMIN_ROUTES.ORGANIZATION, label: 'Organization' }] : []),
  ]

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
              aria-label="Organization navigation"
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
