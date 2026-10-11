import type { TenantConfiguration } from '../../integrations/backend/organization/organization.types'
import type { AccessScopeLevel } from '../../types/user'
import { PLATFORM_ROLES } from '../auth/accessControl'
import { typesAtLevel } from './useTenantConfiguration'

/** Words the admin UI uses for organizations and units, taken from the active tenant's types (D-10). */
export type NodeLabels = {
  organization: string
  organizations: string
  unit: string
  units: string
  /** Name of the admin area that manages the structure: the organization word once the session works inside one. */
  area: string
  levelLabel: (level: AccessScopeLevel) => string
  roleLabel: (roleCode: string) => string
}

const GENERIC_NAMES = {
  organization: ['Organization', 'Organizations'],
  unit: ['Unit', 'Units'],
} as const

/** A level takes its type's name only when the tenant allows exactly one type there (e.g. Store / Stores). */
function namesAt(configuration: TenantConfiguration | null, level: 'ORGANIZATION' | 'ORGANIZATION_UNIT') {
  const types = typesAtLevel(configuration, level)
  if (types.length === 1) return [types[0].name, types[0].pluralName] as const
  return level === 'ORGANIZATION' ? GENERIC_NAMES.organization : GENERIC_NAMES.unit
}

const FIXED_ROLE_LABELS: Record<string, string> = {
  [PLATFORM_ROLES.SUPER_ADMIN]: 'Super admin',
  [PLATFORM_ROLES.TENANT_ADMIN]: 'Tenant admin',
  [PLATFORM_ROLES.ECOM_ADMIN]: 'Ecommerce admin',
  [PLATFORM_ROLES.ECOM_MANAGER]: 'Ecommerce manager',
  [PLATFORM_ROLES.STAFF]: 'Staff',
  [PLATFORM_ROLES.USER]: 'Customer',
}

export const ROLE_CODES = [
  PLATFORM_ROLES.SUPER_ADMIN,
  PLATFORM_ROLES.TENANT_ADMIN,
  PLATFORM_ROLES.ORG_ADMIN,
  PLATFORM_ROLES.ORG_MANAGER,
  PLATFORM_ROLES.ORG_UNIT_ADMIN,
  PLATFORM_ROLES.ECOM_ADMIN,
  PLATFORM_ROLES.ECOM_MANAGER,
  PLATFORM_ROLES.STAFF,
  PLATFORM_ROLES.USER,
]

export function buildNodeLabels(
  configuration: TenantConfiguration | null,
  insideOrganization: boolean,
): NodeLabels {
  const [organization, organizations] = namesAt(configuration, 'ORGANIZATION')
  const [unit, units] = namesAt(configuration, 'ORGANIZATION_UNIT')
  const levelLabels: Record<AccessScopeLevel, string> = {
    PLATFORM: 'Platform',
    TENANT: 'Tenant',
    ORGANIZATION: organization,
    ORGANIZATION_UNIT: unit,
  }
  const roleLabels: Record<string, string> = {
    ...FIXED_ROLE_LABELS,
    [PLATFORM_ROLES.ORG_ADMIN]: `${organization} admin`,
    [PLATFORM_ROLES.ORG_MANAGER]: `${organization} manager`,
    [PLATFORM_ROLES.ORG_UNIT_ADMIN]: `${unit} admin`,
  }
  return {
    organization,
    organizations,
    unit,
    units,
    area: insideOrganization ? organization : GENERIC_NAMES.organization[0],
    levelLabel: (level) => levelLabels[level],
    roleLabel: (roleCode) => roleLabels[roleCode] ?? roleCode,
  }
}

export const DEFAULT_NODE_LABELS = buildNodeLabels(null, false)

/** Fills `{Area}`, `{Organization}`, `{Organizations}`, `{Unit}` and `{Units}` in static text such as page titles. */
export function fillNodeLabels(text: string, labels: NodeLabels): string {
  const words: Record<string, string> = {
    Area: labels.area,
    Organization: labels.organization,
    Organizations: labels.organizations,
    Unit: labels.unit,
    Units: labels.units,
  }
  return text.replace(/\{(Area|Organizations|Organization|Units|Unit)\}/g, (_, key: string) => words[key])
}
