export type TenantStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'
export type OrganizationStatus = 'ACTIVE' | 'INACTIVE'
export type OrganizationType =
  | 'COMPANY'
  | 'INSTITUTION'
  | 'BUSINESS'
  | 'PARTNER'
  | 'CLIENT'
  | 'OTHER'
export type OrganizationUnitStatus = 'ACTIVE' | 'INACTIVE'
export type OrganizationUnitType =
  | 'BUSINESS_UNIT'
  | 'DIVISION'
  | 'DEPARTMENT'
  | 'TEAM'
  | 'BRANCH'
  | 'OTHER'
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
  timezone: string | null
  defaultLocale: string | null
  createdDate: string
  updatedDate: string | null
  version: number
}

export interface Organization {
  id: string
  tenantId: string
  organizationCode: string
  name: string
  displayName: string | null
  type: OrganizationType
  status: OrganizationStatus
  parentOrganizationId: string | null
  createdDate: string
  updatedDate: string | null
  version: number
}

export interface OrganizationUnit {
  id: string
  tenantId: string
  organizationId: string
  parentUnitId: string | null
  unitCode: string
  name: string
  type: OrganizationUnitType
  status: OrganizationUnitStatus
  createdDate: string
  updatedDate: string | null
  version: number
}

export interface OrganizationUnitTreeNode extends Omit<
  OrganizationUnit,
  'createdDate' | 'updatedDate' | 'version'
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
  type: OrganizationType
  status?: OrganizationStatus
  parentOrganizationId?: string
}

export interface UpdateOrganizationPayload {
  name: string
  displayName?: string
  type: OrganizationType
  parentOrganizationId?: string | null
}

export interface CreateOrganizationUnitPayload {
  tenantId: string
  organizationId: string
  parentUnitId?: string
  unitCode: string
  name: string
  type: OrganizationUnitType
  status?: OrganizationUnitStatus
}

export interface UpdateOrganizationUnitPayload {
  parentUnitId?: string | null
  name: string
  type: OrganizationUnitType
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
