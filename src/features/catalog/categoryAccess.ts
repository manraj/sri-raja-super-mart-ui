import type { AuthUser } from '../../types/user'
import { PLATFORM_ROLES, canAccess } from '../auth/accessControl'

export function canManageCategories(user: AuthUser | null | undefined): boolean {
  return canAccess(user, {
    roles: [
      PLATFORM_ROLES.SUPER_ADMIN,
      PLATFORM_ROLES.TENANT_ADMIN,
      PLATFORM_ROLES.ORG_ADMIN,
      PLATFORM_ROLES.ORG_UNIT_ADMIN,
      PLATFORM_ROLES.ECOM_ADMIN,
    ],
    permissions: ['ECOMMERCE_CATEGORY_ADMIN_MANAGE'],
  })
}
