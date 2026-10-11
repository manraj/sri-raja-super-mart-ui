import { ADMIN_ROUTES } from '../../constants/admin'
import type { AccessScopeLevel, AuthUser } from '../../types/user'
import { PLATFORM_ROLES, canAccess } from '../auth/accessControl'
import { hasApplication } from '../organization/applicationAccess'
import { canViewUsers } from '../users/userAccess'
import { activeScopeOf } from './accessScopeUtils'

export type AdminSection =
  | 'products'
  | 'categories'
  | 'pricing'
  | 'onlineStore'
  | 'users'
  | 'organization'
  | 'organizations'
  | 'units'
  | 'members'
  | 'locations'
  | 'applications'
  | 'tenants'

type MaybeUser = AuthUser | null | undefined

const ABOVE_ORGANIZATION: AccessScopeLevel[] = ['PLATFORM', 'TENANT']
const ABOVE_STORE: AccessScopeLevel[] = ['PLATFORM', 'TENANT', 'ORGANIZATION']

const WORKSPACE_ROLES = [
  PLATFORM_ROLES.SUPER_ADMIN,
  PLATFORM_ROLES.TENANT_ADMIN,
  PLATFORM_ROLES.ORG_ADMIN,
  PLATFORM_ROLES.ORG_UNIT_ADMIN,
  PLATFORM_ROLES.ORG_MANAGER,
  PLATFORM_ROLES.ECOM_ADMIN,
  PLATFORM_ROLES.ECOM_MANAGER,
  PLATFORM_ROLES.STAFF,
]

const TENANT_ADMIN_ROLES = [PLATFORM_ROLES.SUPER_ADMIN, PLATFORM_ROLES.TENANT_ADMIN]

function atLevel(user: MaybeUser, levels: AccessScopeLevel[]): boolean {
  return levels.includes(activeScopeOf(user).level)
}

function canViewEcommerce(user: MaybeUser, permission: string, roles?: string[]): boolean {
  return hasApplication(user, 'ECOMMERCE') && canAccess(user, { roles, permissions: [permission] })
}

function canViewOrganization(user: MaybeUser): boolean {
  return canAccess(user, { roles: WORKSPACE_ROLES, permissions: ['ORGANIZATION_VIEW', 'ORGANIZATION_TENANT_VIEW'] })
}

/**
 * Admin sections open to the session (D-9): its roles decide what it may do, its active level decides what it
 * sees. Lists of things above or beside the active level are hidden — an organization works in one organization,
 * a store in one store.
 */
const SECTION_RULES: Record<AdminSection, (user: MaybeUser) => boolean> = {
  products: (user) => canViewEcommerce(user, 'ECOMMERCE_PRODUCT_ADMIN_VIEW', WORKSPACE_ROLES),
  categories: (user) => canViewEcommerce(user, 'ECOMMERCE_CATEGORY_ADMIN_VIEW', WORKSPACE_ROLES),
  pricing: (user) => canViewEcommerce(user, 'ECOMMERCE_PRICING_ADMIN_VIEW'),
  onlineStore: (user) => canViewEcommerce(user, 'ECOMMERCE_STORE_ADMIN_VIEW'),
  users: canViewUsers,
  organization: canViewOrganization,
  organizations: (user) => canViewOrganization(user) && atLevel(user, ABOVE_ORGANIZATION),
  units: (user) => canViewOrganization(user) && atLevel(user, ABOVE_STORE),
  members: (user) => canViewOrganization(user) && atLevel(user, ABOVE_STORE),
  locations: (user) => canViewOrganization(user) && atLevel(user, ABOVE_STORE),
  applications: (user) =>
    atLevel(user, ABOVE_ORGANIZATION) &&
    canAccess(user, { roles: TENANT_ADMIN_ROLES, permissions: ['ORGANIZATION_APPLICATION_VIEW'] }),
  tenants: (user) =>
    atLevel(user, ABOVE_ORGANIZATION) &&
    canAccess(user, { roles: TENANT_ADMIN_ROLES, permissions: ['ORGANIZATION_TENANT_VIEW'] }),
}

export function canOpenAdminSection(user: MaybeUser, section: AdminSection): boolean {
  return SECTION_RULES[section](user)
}

const LANDING_SECTIONS: { section: AdminSection; to: string }[] = [
  { section: 'products', to: ADMIN_ROUTES.PRODUCTS },
  { section: 'onlineStore', to: ADMIN_ROUTES.STORE_SETTINGS },
  { section: 'users', to: ADMIN_ROUTES.USERS },
  { section: 'organization', to: ADMIN_ROUTES.ORGANIZATION },
]

/** First admin page the session can open; the organization overview when none of them is. */
export function adminLandingRoute(user: MaybeUser): string {
  return LANDING_SECTIONS.find(({ section }) => canOpenAdminSection(user, section))?.to ?? ADMIN_ROUTES.ORGANIZATION
}
