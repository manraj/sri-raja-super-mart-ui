import type { AuthUser } from '../../types/user'

export const PLATFORM_ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  TENANT_ADMIN: 'TENANT_ADMIN',
  ORG_ADMIN: 'ORG_ADMIN',
  /** Store admin — scoped to an organization unit. */
  ORG_UNIT_ADMIN: 'ORG_UNIT_ADMIN',
  ORG_MANAGER: 'ORG_MANAGER',
  ECOM_ADMIN: 'ECOM_ADMIN',
  ECOM_MANAGER: 'ECOM_MANAGER',
  STAFF: 'STAFF',
  USER: 'USER',
} as const

/** Roles that cover every store of their tenant/organization (mirrors backend AccessGuard). */
export const ORGANIZATION_LEVEL_ROLES: string[] = [
  PLATFORM_ROLES.SUPER_ADMIN,
  PLATFORM_ROLES.TENANT_ADMIN,
  PLATFORM_ROLES.ORG_ADMIN,
  PLATFORM_ROLES.ORG_MANAGER,
]

/** Store admin / ecom roles / staff are locked to the store in their session. */
export function isStoreScopedUser(user: AuthUser | null | undefined): boolean {
  return Boolean(user?.organizationUnitId) && !hasAnyRole(user, ORGANIZATION_LEVEL_ROLES)
}

export function hasRole(user: AuthUser | null | undefined, role: string): boolean {
  return Boolean(user?.roles?.includes(role))
}

export function hasAnyRole(user: AuthUser | null | undefined, roles: string[]): boolean {
  if (!user?.roles?.length) return false
  if (roles.length === 0) return true
  return roles.some((role) => user.roles!.includes(role))
}

export function hasPermission(user: AuthUser | null | undefined, permission: string): boolean {
  return Boolean(user?.permissions?.includes(permission))
}

export function hasAnyPermission(user: AuthUser | null | undefined, permissions: string[]): boolean {
  if (!user?.permissions?.length) return false
  if (permissions.length === 0) return true
  return permissions.some((permission) => user.permissions!.includes(permission))
}

/**
 * Role-first, permission-second visibility check (UX only — backend enforces).
 */
export function canAccess(
  user: AuthUser | null | undefined,
  options: { roles?: string[]; permissions?: string[] },
): boolean {
  const roles = options.roles ?? []
  const permissions = options.permissions ?? []
  if (roles.length > 0 && !hasAnyRole(user, roles)) {
    return false
  }
  if (permissions.length > 0 && !hasAnyPermission(user, permissions)) {
    return false
  }
  return roles.length > 0 || permissions.length > 0
}
