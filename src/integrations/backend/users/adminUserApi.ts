import { ADMIN_API } from '../../../constants/admin'
import { backendRequest } from '../http/apiClient'
import { requestPage, type PageResult } from '../http/pagination'
import type {
  AdminUser,
  AdminUserAssignment,
  AdminUserListQuery,
  AssignRolePayload,
  CreateAdminUserPayload,
  GrantableRole,
  SettableUserStatus,
} from './adminUser.types'

function toQuery(query: AdminUserListQuery): string {
  const params = new URLSearchParams()
  params.set('page', String(query.page ?? 0))
  params.set('size', String(query.size ?? 20))
  if (query.search?.trim()) params.set('search', query.search.trim())
  if (query.roleCode) params.set('roleCode', query.roleCode)
  if (query.status) params.set('status', query.status)
  return `?${params.toString()}`
}

/** Users visible at the session's active level (platform: everyone; lower levels: users assigned there or below). */
export function listAdminUsers(query: AdminUserListQuery = {}): Promise<PageResult<AdminUser>> {
  return requestPage(`${ADMIN_API.users}${toQuery(query)}`)
}

export function createAdminUser(payload: CreateAdminUserPayload): Promise<AdminUser> {
  return backendRequest(ADMIN_API.users, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

/** Deactivated users cannot sign in; accounts are never deleted. */
export function updateAdminUserStatus(userId: string, status: SettableUserStatus): Promise<AdminUser> {
  return backendRequest(`${ADMIN_API.users}/${encodeURIComponent(userId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

/** Exact username or email match; used to grant access to someone not yet at the active level. */
export function lookupAdminUser(identifier: string): Promise<AdminUser> {
  return backendRequest(`${ADMIN_API.users}/lookup?${new URLSearchParams({ identifier: identifier.trim() })}`)
}

export function listGrantableRoles(): Promise<GrantableRole[]> {
  return backendRequest(`${ADMIN_API.users}/grantable-roles`)
}

export function listUserAssignments(userId: string): Promise<AdminUserAssignment[]> {
  return backendRequest(`${ADMIN_API.users}/${encodeURIComponent(userId)}/role-assignments`)
}

export function assignUserRole(userId: string, payload: AssignRolePayload): Promise<AdminUserAssignment> {
  return backendRequest(`${ADMIN_API.users}/${encodeURIComponent(userId)}/role-assignments`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function revokeUserRole(userId: string, assignmentId: number): Promise<null> {
  return backendRequest(`${ADMIN_API.users}/${encodeURIComponent(userId)}/role-assignments/${assignmentId}`, {
    method: 'DELETE',
  })
}
