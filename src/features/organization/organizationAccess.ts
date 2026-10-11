import type { AuthUser } from '../../types/user'
import { PLATFORM_ROLES, canAccess } from '../auth/accessControl'

/** Only tenant-wide admins add organizations (stores); a store admin manages the one it belongs to (D-10). */
export function canCreateOrganization(user: AuthUser | null | undefined): boolean {
  return canAccess(user, {
    roles: [PLATFORM_ROLES.SUPER_ADMIN, PLATFORM_ROLES.TENANT_ADMIN],
    permissions: ['ORGANIZATION_CREATE'],
  })
}

/** A tenant's business domain and allowed types are platform configuration. */
export function canEditTenantTypes(user: AuthUser | null | undefined): boolean {
  return canAccess(user, {
    roles: [PLATFORM_ROLES.SUPER_ADMIN],
    permissions: ['ORGANIZATION_TENANT_UPDATE'],
  })
}
