export type AccessScopeLevel = 'PLATFORM' | 'TENANT' | 'ORGANIZATION' | 'ORGANIZATION_UNIT'

/** The level the session works in (D-9). Lower ids are null above that level; names are best effort. */
export interface AccessScope {
  level: AccessScopeLevel
  tenantId?: string | null
  tenantName?: string | null
  organizationId?: string | null
  organizationName?: string | null
  organizationUnitId?: string | null
  organizationUnitName?: string | null
}

/** Outcome of a sign-in attempt; an admin-created account must replace its temporary password first. */
export type LoginResult =
  | { status: 'signed-in' }
  | { status: 'password-change-required' }
  | { status: 'error'; message: string }

export interface AuthUser {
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
  scope?: AccessScope | null
  /** Applications enabled for the session's tenant; null at platform level or when unknown. */
  enabledApplications?: string[] | null
}
