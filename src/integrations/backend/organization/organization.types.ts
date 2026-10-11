export type TenantStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'
export type OrganizationStatus = 'ACTIVE' | 'INACTIVE'
export type OrganizationUnitStatus = 'ACTIVE' | 'INACTIVE'
export type NodeLevel = 'ORGANIZATION' | 'ORGANIZATION_UNIT'
/** Capability that makes an organization type a store (D-10). */
export const ONLINE_STORE_CAPABILITY = 'ONLINE_STORE'
export type OrganizationMemberStatus = 'ACTIVE' | 'INACTIVE' | 'INVITED' | 'SUSPENDED'
export type OrganizationMemberType =
  | 'OWNER'
  | 'ADMIN'
  | 'EMPLOYEE'
  | 'STAFF'
  | 'CONTRACTOR'
  | 'MEMBER'
export type LocationStatus = 'ACTIVE' | 'INACTIVE'
export type LocationType =
  | 'HEAD_OFFICE'
  | 'OFFICE'
  | 'BRANCH'
  | 'STORE'
  | 'WAREHOUSE'
  | 'CAMPUS'
  | 'TRAINING_CENTER'
  | 'OTHER'
export type ApplicationCode = 'ECOMMERCE' | 'EDUCATION' | 'RECRUITMENT'
export type TenantApplicationStatus = 'ENABLED' | 'DISABLED'

export type { PageResult } from '../http/pagination'

export interface Tenant {
  id: string
  tenantCode: string
  name: string
  displayName: string | null
  status: TenantStatus
  businessDomainCode: string | null
  timezone: string | null
  defaultLocale: string | null
  createdDate: string
  updatedDate: string | null
  version: number
}

/** Custom field values; definitions come later (D-10). */
export type NodeAttributes = Record<string, unknown>

export interface Organization {
  id: string
  tenantId: string
  organizationCode: string
  name: string
  displayName: string | null
  /** A type code allowed for the tenant, e.g. STORE. */
  type: string
  status: OrganizationStatus
  attributes: NodeAttributes | null
  createdDate: string
  updatedDate: string | null
  version: number
}

export interface OrganizationUnit {
  id: string
  tenantId: string
  organizationId: string
  parentUnitId: string | null
  locationId: string | null
  unitCode: string
  name: string
  /** A type code allowed for the tenant, e.g. SECTION. */
  type: string
  status: OrganizationUnitStatus
  attributes: NodeAttributes | null
  createdDate: string
  updatedDate: string | null
  version: number
}

export interface OrganizationUnitTreeNode extends Omit<
  OrganizationUnit,
  'createdDate' | 'updatedDate' | 'version' | 'attributes'
> {
  children: OrganizationUnitTreeNode[]
}

export interface OrganizationMember {
  id: string
  tenantId: string
  organizationId: string
  organizationUnitId: string | null
  userId: string
  memberType: OrganizationMemberType
  status: OrganizationMemberStatus
  joinedAt: string | null
  createdDate: string
  updatedDate: string | null
  version: number
}

export interface Location {
  id: string
  tenantId: string
  organizationId: string
  locationCode: string
  name: string
  type: LocationType
  addressLine1: string | null
  addressLine2: string | null
  city: string | null
  state: string | null
  postalCode: string | null
  countryCode: string | null
  timezone: string | null
  status: LocationStatus
  createdDate: string
  updatedDate: string | null
  version: number
}

export interface TenantApplication {
  id: string
  tenantId: string
  applicationCode: ApplicationCode
  status: TenantApplicationStatus
  enabledAt: string | null
  disabledAt: string | null
  createdDate: string
  updatedDate: string | null
  version: number
}

export interface CreateTenantPayload {
  tenantCode: string
  name: string
  displayName?: string
  status?: TenantStatus
  businessDomainCode?: string
  timezone?: string
  defaultLocale?: string
}

export interface UpdateTenantPayload {
  name: string
  displayName?: string
  timezone?: string
  defaultLocale?: string
}

export interface CreateOrganizationPayload {
  tenantId: string
  organizationCode: string
  name: string
  displayName?: string
  type: string
  status?: OrganizationStatus
}

export interface UpdateOrganizationPayload {
  name: string
  displayName?: string
  type: string
}

export interface CreateOrganizationUnitPayload {
  tenantId: string
  organizationId: string
  parentUnitId?: string
  unitCode: string
  name: string
  type: string
  status?: OrganizationUnitStatus
}

export interface UpdateOrganizationUnitPayload {
  parentUnitId?: string | null
  name: string
  type: string
}

/** Platform catalog: a business domain is a starter template of node types. */
export interface BusinessDomain {
  code: string
  name: string
  description: string | null
  typeCodes: string[]
}

export interface NodeType {
  code: string
  level: NodeLevel
  name: string
  pluralName: string
  capabilities: string[]
}

/** A type the tenant allows; `name` / `pluralName` already include the tenant's label overrides. */
export interface TenantNodeType {
  typeCode: string
  level: NodeLevel
  name: string
  pluralName: string
  label: string | null
  pluralLabel: string | null
  capabilities: string[]
}

export interface TenantConfiguration {
  tenantId: string
  businessDomainCode: string
  types: TenantNodeType[]
}

export interface UpdateTenantConfigurationPayload {
  businessDomainCode: string
  /** Omit to apply the business domain's template. */
  types?: { typeCode: string; label?: string; pluralLabel?: string }[]
}

export interface CreateOrganizationMemberPayload {
  tenantId: string
  organizationId: string
  organizationUnitId?: string
  userId: string
  memberType: OrganizationMemberType
  status?: OrganizationMemberStatus
}

export interface UpdateOrganizationMemberPayload {
  organizationUnitId?: string | null
  memberType: OrganizationMemberType
  status: OrganizationMemberStatus
}

export interface CreateLocationPayload {
  tenantId: string
  organizationId: string
  locationCode: string
  name: string
  type: LocationType
  addressLine1?: string
  addressLine2?: string
  city?: string
  state?: string
  postalCode?: string
  countryCode?: string
  timezone?: string
  status?: LocationStatus
}

export interface UpdateLocationPayload {
  name: string
  type: LocationType
  addressLine1?: string
  addressLine2?: string
  city?: string
  state?: string
  postalCode?: string
  countryCode?: string
  timezone?: string
  status: LocationStatus
}

export interface CreateTenantApplicationPayload {
  tenantId: string
  applicationCode: ApplicationCode
  status?: TenantApplicationStatus
}

export interface ListQuery {
  page?: number
  size?: number
  search?: string
  status?: string
  tenantId?: string
  organizationId?: string
  tenantCode?: string
  applicationCode?: string
  userId?: string
}
