import type { ApplicationCode } from '../../integrations/backend/organization/organization.types'
import type { AuthUser } from '../../types/user'
import { PLATFORM_ROLES, canAccess } from '../auth/accessControl'

/** Applications are tenant entitlements: only the platform owner enables or disables them. */
export function canManageApplications(user: AuthUser | null | undefined): boolean {
  return canAccess(user, { roles: [PLATFORM_ROLES.SUPER_ADMIN] })
}

/**
 * Whether the session's tenant has the application. An unknown list (platform level, or not resolved) counts as
 * enabled for navigation only — orchestration still refuses calls for a tenant without it.
 */
export function hasApplication(user: AuthUser | null | undefined, code: ApplicationCode): boolean {
  const enabled = user?.enabledApplications
  return enabled == null || enabled.includes(code)
}
