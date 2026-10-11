import type { AccessScope, AccessScopeLevel } from '../../../types/user'

export type AdminUserStatus = 'ACTIVE' | 'INACTIVE' | 'LOCKED'

export interface AdminUserAssignment {
  assignmentId: number
  roleCode: string
  scope: AccessScope
}

/** A user as seen from the caller's access level: only assignments inside that level are included. */
export interface AdminUser {
  id: string
  username: string
  email: string
  displayName: string | null
  status: AdminUserStatus
  lastLoginAt: string | null
  createdAt: string | null
  assignments: AdminUserAssignment[]
}

/** A role the signed-in admin may grant, and the level it is held at. */
export interface GrantableRole {
  roleCode: string
  level: AccessScopeLevel
}

/** Send the lowest id of the place; the backend fills in and checks the parents. */
export interface AssignRolePayload {
  roleCode: string
  tenantId?: string | null
  organizationId?: string | null
  organizationUnitId?: string | null
}

/** A new account with its first role; the user replaces the temporary password at first sign-in. */
export interface CreateAdminUserPayload extends AssignRolePayload {
  username: string
  email: string
  displayName: string
  temporaryPassword: string
}

export type SettableUserStatus = Exclude<AdminUserStatus, 'LOCKED'>

export interface AdminUserListQuery {
  search?: string
  roleCode?: string
  status?: AdminUserStatus | ''
  page?: number
  size?: number
}
