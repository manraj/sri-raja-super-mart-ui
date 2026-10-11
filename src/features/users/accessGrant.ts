import type { AccessScope, AccessScopeLevel } from '../../types/user'

/** Ids picked below the active level; empty strings mean "not picked yet". */
export type PlaceSelection = {
  tenantId: string
  organizationId: string
  organizationUnitId: string
}

export const EMPTY_PLACE_SELECTION: PlaceSelection = { tenantId: '', organizationId: '', organizationUnitId: '' }

/** Which of the tenant / organization / store pickers a role at `level` needs inside `active`. */
export function placePickersFor(active: AccessScope, level: AccessScopeLevel) {
  return {
    tenant: level !== 'PLATFORM' && !active.tenantId,
    organization: (level === 'ORGANIZATION' || level === 'ORGANIZATION_UNIT') && !active.organizationId,
    store: level === 'ORGANIZATION_UNIT' && !active.organizationUnitId,
  }
}

/** The place a role at `level` is granted at, or null until every needed level is picked. */
export function placeFor(active: AccessScope, level: AccessScopeLevel, selection: PlaceSelection): AccessScope | null {
  const tenantId = active.tenantId || selection.tenantId
  const organizationId = active.organizationId || selection.organizationId
  const organizationUnitId = active.organizationUnitId || selection.organizationUnitId
  switch (level) {
    case 'PLATFORM':
      return { level }
    case 'TENANT':
      return tenantId ? { level, tenantId } : null
    case 'ORGANIZATION':
      return tenantId && organizationId ? { level, tenantId, organizationId } : null
    case 'ORGANIZATION_UNIT':
      return tenantId && organizationId && organizationUnitId
        ? { level, tenantId, organizationId, organizationUnitId }
        : null
  }
}
