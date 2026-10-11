import type { AccessScopeEntry } from '../../integrations/backend'
import type { AccessScope, AccessScopeLevel, AuthUser } from '../../types/user'
import { PLATFORM_ROLES } from '../auth/accessControl'
import { DEFAULT_NODE_LABELS } from '../organization/nodeLabels'

/** Only used when a scope arrives without names; pages show tenant-aware words from `useNodeLabels`. */
const FALLBACK_LEVEL_NAMES = DEFAULT_NODE_LABELS.levelLabel

const LEVEL_ORDER: AccessScopeLevel[] = ['PLATFORM', 'TENANT', 'ORGANIZATION', 'ORGANIZATION_UNIT']

export const PLATFORM_SCOPE: AccessScope = { level: 'PLATFORM' }

export type ScopeCrumb = { level: AccessScopeLevel; label: string }

export type ScopeOption = { scope: AccessScope; roles: string[] }

/** Anyone with a role besides the customer role works in levels and sees the switcher. */
export function hasAdminRole(user: AuthUser | null | undefined): boolean {
  return Boolean(user?.roles?.some((role) => role !== PLATFORM_ROLES.USER))
}

/** The session's level; derived from the ids when an older cached session has no scope yet. */
export function activeScopeOf(user: AuthUser | null | undefined): AccessScope {
  if (user?.scope) return user.scope
  if (!user?.tenantId) return PLATFORM_SCOPE
  const level: AccessScopeLevel = user.organizationUnitId
    ? 'ORGANIZATION_UNIT'
    : user.organizationId
      ? 'ORGANIZATION'
      : 'TENANT'
  return {
    level,
    tenantId: user.tenantId,
    organizationId: user.organizationId ?? null,
    organizationUnitId: user.organizationUnitId ?? null,
  }
}

export function scopeTrail(scope: AccessScope): ScopeCrumb[] {
  const trail: ScopeCrumb[] = [{ level: 'PLATFORM', label: FALLBACK_LEVEL_NAMES('PLATFORM') }]
  if (scope.tenantId) trail.push({ level: 'TENANT', label: scope.tenantName || FALLBACK_LEVEL_NAMES('TENANT') })
  if (scope.organizationId) {
    trail.push({ level: 'ORGANIZATION', label: scope.organizationName || FALLBACK_LEVEL_NAMES('ORGANIZATION') })
  }
  if (scope.organizationUnitId) {
    trail.push({
      level: 'ORGANIZATION_UNIT',
      label: scope.organizationUnitName || FALLBACK_LEVEL_NAMES('ORGANIZATION_UNIT'),
    })
  }
  return trail
}

export function scopeName(scope: AccessScope): string {
  return scopeTrail(scope).at(-1)!.label
}

export function scopeKey(scope: AccessScope): string {
  return [scope.tenantId ?? '', scope.organizationId ?? '', scope.organizationUnitId ?? ''].join('/')
}

/** True when `inner` is `outer` or sits below it. */
export function scopeContains(outer: AccessScope, inner: AccessScope): boolean {
  if (outer.tenantId && outer.tenantId !== inner.tenantId) return false
  if (outer.organizationId && outer.organizationId !== inner.organizationId) return false
  if (outer.organizationUnitId && outer.organizationUnitId !== inner.organizationUnitId) return false
  return true
}

/** Platform, tenant and organization levels above `scope`, using the names `scope` carries. */
function ancestorScopes(scope: AccessScope): AccessScope[] {
  if (scope.level === 'PLATFORM') return []
  const ancestors: AccessScope[] = [PLATFORM_SCOPE]
  if (scope.organizationId) {
    ancestors.push({ level: 'TENANT', tenantId: scope.tenantId, tenantName: scope.tenantName })
  }
  if (scope.organizationUnitId) {
    ancestors.push({
      level: 'ORGANIZATION',
      tenantId: scope.tenantId,
      tenantName: scope.tenantName,
      organizationId: scope.organizationId,
      organizationName: scope.organizationName,
    })
  }
  return ancestors
}

/**
 * Levels the user can switch to: every level they hold a role at, plus levels above the current one that one of
 * those roles covers (roles flow down, so a tenant admin who stepped into a store can step back up).
 */
export function switchableScopes(active: AccessScope, entries: AccessScopeEntry[]): ScopeOption[] {
  const adminEntries = entries
    .map((entry) => ({ scope: entry.scope, roles: entry.roles.filter((role) => role !== PLATFORM_ROLES.USER) }))
    .filter((entry) => entry.roles.length > 0)

  const options = new Map<string, ScopeOption>()
  for (const entry of adminEntries) options.set(scopeKey(entry.scope), entry)
  for (const ancestor of ancestorScopes(active)) {
    const key = scopeKey(ancestor)
    if (options.has(key)) continue
    const roles = adminEntries.filter((entry) => scopeContains(entry.scope, ancestor)).flatMap((entry) => entry.roles)
    if (roles.length > 0) options.set(key, { scope: ancestor, roles: [...new Set(roles)] })
  }
  options.delete(scopeKey(active))

  return [...options.values()].sort(
    (a, b) =>
      LEVEL_ORDER.indexOf(a.scope.level) - LEVEL_ORDER.indexOf(b.scope.level) ||
      scopeName(a.scope).localeCompare(scopeName(b.scope)),
  )
}
