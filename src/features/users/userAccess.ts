import type { AuthUser } from '../../types/user'
import { PLATFORM_ROLES, canAccess } from '../auth/accessControl'

const USER_ADMIN_ROLES = [
  PLATFORM_ROLES.SUPER_ADMIN,
  PLATFORM_ROLES.TENANT_ADMIN,
  PLATFORM_ROLES.ORG_ADMIN,
  PLATFORM_ROLES.ORG_UNIT_ADMIN,
]

/** Mirrors auth-service `GET /v1/users`: an admin role plus `USER_VIEW`. */
export function canViewUsers(user: AuthUser | null | undefined): boolean {
  return canAccess(user, { roles: USER_ADMIN_ROLES, permissions: ['USER_VIEW'] })
}

/** Mirrors auth-service `POST /v1/users`: an admin role plus `USER_CREATE`. */
export function canCreateUsers(user: AuthUser | null | undefined): boolean {
  return canAccess(user, { roles: USER_ADMIN_ROLES, permissions: ['USER_CREATE'] })
}

/** Mirrors auth-service activate / deactivate: an admin role plus `USER_UPDATE`; authority over the user is checked there. */
export function canChangeUserStatus(user: AuthUser | null | undefined): boolean {
  return canAccess(user, { roles: USER_ADMIN_ROLES, permissions: ['USER_UPDATE'] })
}

/** Mirrors auth-service role assignment: an admin role plus `ROLE_ASSIGN`; which roles and where is checked there. */
export function canAssignRoles(user: AuthUser | null | undefined): boolean {
  return canAccess(user, { roles: USER_ADMIN_ROLES, permissions: ['ROLE_ASSIGN'] })
}
