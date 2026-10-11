/**
 * Shared DTO contracts for the Arivoli orchestration public auth API
 * (`/app-api/auth/*`). Keep aligned with academic-ui / AuthPublicController.
 */

import type { AccessScope, AccessScopeLevel } from '../../../types/user'

export interface AuthUserSummary {
  scopeLevel?: AccessScopeLevel
  userId: string
  username: string
  email: string
  displayName: string
  roles?: string[]
  permissions?: string[]
  tenantId?: string | null
  organizationId?: string | null
  organizationIds?: string[]
  organizationUnitId?: string | null
  organizationUnitIds?: string[]
}

export interface AuthSession {
  authenticated: boolean
  user?: AuthUserSummary
  scope?: AccessScope | null
  /** Application codes enabled for the session's tenant; null at platform level or when unknown. */
  enabledApplications?: string[] | null
  onboardingRequired?: boolean
}

/** A level the user holds roles at. Levels below it can be entered too (listed from the organization API). */
export interface AccessScopeEntry {
  scope: AccessScope
  roles: string[]
}

export interface AccessScopeOptions {
  active: AccessScope
  entries: AccessScopeEntry[]
}

/** Send only the lowest id; the backend fills in the parents. All empty means platform. */
export interface SwitchScopePayload {
  tenantId?: string | null
  organizationId?: string | null
  organizationUnitId?: string | null
}

export interface SignInPayload {
  usernameOrEmail: string
  password: string
}

/** Replaces the password using the current one; used to retire a temporary password at first sign-in. */
export interface ChangePasswordPayload {
  usernameOrEmail: string
  currentPassword: string
  newPassword: string
}

export interface SignUpPayload {
  username: string
  email: string
  password: string
  displayName: string
}

export interface AuthActionResponse {
  authenticated: boolean
  onboardingRequired?: boolean
}

export interface ApiResponse<T> {
  success: boolean
  message: string | null
  data: T
  timestamp?: string
}
