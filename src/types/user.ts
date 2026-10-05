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
}
