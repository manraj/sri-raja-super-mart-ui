import { ADMIN_API } from '../../../constants/admin'
import { backendRequest } from '../http/apiClient'
import { requestPage } from '../http/pagination'
import type {
  BusinessDomain,
  CreateLocationPayload,
  CreateOrganizationMemberPayload,
  CreateOrganizationPayload,
  CreateOrganizationUnitPayload,
  CreateTenantApplicationPayload,
  CreateTenantPayload,
  ListQuery,
  Location,
  NodeType,
  Organization,
  OrganizationMember,
  OrganizationStatus,
  OrganizationUnit,
  OrganizationUnitTreeNode,
  PageResult,
  Tenant,
  TenantApplication,
  TenantApplicationStatus,
  TenantConfiguration,
  TenantStatus,
  UpdateLocationPayload,
  UpdateOrganizationMemberPayload,
  UpdateOrganizationPayload,
  UpdateOrganizationUnitPayload,
  UpdateTenantConfigurationPayload,
  UpdateTenantPayload,
} from './organization.types'

function toQuery(query: ListQuery = {}): string {
  const params = new URLSearchParams()
  if (query.page != null) params.set('page', String(query.page))
  if (query.size != null) params.set('size', String(query.size))
  if (query.search?.trim()) params.set('search', query.search.trim())
  if (query.status) params.set('status', query.status)
  if (query.tenantId) params.set('tenantId', query.tenantId)
  if (query.organizationId) params.set('organizationId', query.organizationId)
  if (query.tenantCode) params.set('tenantCode', query.tenantCode)
  if (query.applicationCode) params.set('applicationCode', query.applicationCode)
  if (query.userId) params.set('userId', query.userId)
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

/* Tenants */
export function listTenants(query: ListQuery = {}): Promise<PageResult<Tenant>> {
  return requestPage(`${ADMIN_API.organization.tenants}${toQuery({ page: 0, size: 20, ...query })}`)
}

export function getTenant(id: string): Promise<Tenant> {
  return backendRequest(`${ADMIN_API.organization.tenants}/${id}`)
}

export function createTenant(payload: CreateTenantPayload): Promise<Tenant> {
  return backendRequest(ADMIN_API.organization.tenants, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateTenant(id: string, payload: UpdateTenantPayload): Promise<Tenant> {
  return backendRequest(`${ADMIN_API.organization.tenants}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function changeTenantStatus(id: string, status: TenantStatus): Promise<Tenant> {
  return backendRequest(`${ADMIN_API.organization.tenants}/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export function listOrganizationsByTenant(tenantId: string): Promise<Organization[]> {
  return backendRequest(`${ADMIN_API.organization.tenants}/${tenantId}/organizations`)
}

export function listApplicationsByTenant(tenantId: string): Promise<TenantApplication[]> {
  return backendRequest(`${ADMIN_API.organization.tenants}/${tenantId}/applications`)
}

/* Node types and tenant configuration (D-10) */
export function listBusinessDomains(): Promise<BusinessDomain[]> {
  return backendRequest(ADMIN_API.organization.businessDomains)
}

export function listNodeTypes(): Promise<NodeType[]> {
  return backendRequest(ADMIN_API.organization.nodeTypes)
}

export function getTenantConfiguration(tenantId: string): Promise<TenantConfiguration> {
  return backendRequest(`${ADMIN_API.organization.tenants}/${tenantId}/node-types`)
}

export function updateTenantConfiguration(
  tenantId: string,
  payload: UpdateTenantConfigurationPayload,
): Promise<TenantConfiguration> {
  return backendRequest(`${ADMIN_API.organization.tenants}/${tenantId}/node-types`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

/* Organizations */
export function listOrganizations(query: ListQuery = {}): Promise<PageResult<Organization>> {
  return requestPage(
    `${ADMIN_API.organization.organizations}${toQuery({ page: 0, size: 20, ...query })}`,
  )
}

export function getOrganization(id: string, tenantId?: string): Promise<Organization> {
  return backendRequest(
    `${ADMIN_API.organization.organizations}/${id}${toQuery({ tenantId })}`,
  )
}

export function createOrganization(payload: CreateOrganizationPayload): Promise<Organization> {
  return backendRequest(ADMIN_API.organization.organizations, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateOrganization(
  id: string,
  payload: UpdateOrganizationPayload,
): Promise<Organization> {
  return backendRequest(`${ADMIN_API.organization.organizations}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function changeOrganizationStatus(
  id: string,
  status: OrganizationStatus,
): Promise<Organization> {
  return backendRequest(`${ADMIN_API.organization.organizations}/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export function listUnitsByOrganization(organizationId: string): Promise<OrganizationUnit[]> {
  return backendRequest(`${ADMIN_API.organization.organizations}/${organizationId}/units`)
}

export function getOrganizationUnitTree(
  organizationId: string,
): Promise<OrganizationUnitTreeNode[]> {
  return backendRequest(`${ADMIN_API.organization.organizations}/${organizationId}/units/tree`)
}

export function listMembersByOrganization(
  organizationId: string,
): Promise<OrganizationMember[]> {
  return backendRequest(`${ADMIN_API.organization.organizations}/${organizationId}/members`)
}

export function listLocationsByOrganization(organizationId: string): Promise<Location[]> {
  return backendRequest(`${ADMIN_API.organization.organizations}/${organizationId}/locations`)
}

/* Units */
export function listOrganizationUnits(
  query: ListQuery = {},
): Promise<PageResult<OrganizationUnit>> {
  return requestPage(
    `${ADMIN_API.organization.units}${toQuery({ page: 0, size: 50, ...query })}`,
  )
}

export function getOrganizationUnit(id: string): Promise<OrganizationUnit> {
  return backendRequest(`${ADMIN_API.organization.units}/${id}`)
}

export function createOrganizationUnit(
  payload: CreateOrganizationUnitPayload,
): Promise<OrganizationUnit> {
  return backendRequest(ADMIN_API.organization.units, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateOrganizationUnit(
  id: string,
  payload: UpdateOrganizationUnitPayload,
): Promise<OrganizationUnit> {
  return backendRequest(`${ADMIN_API.organization.units}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

/* Members */
export function listOrganizationMembers(
  query: ListQuery = {},
): Promise<PageResult<OrganizationMember>> {
  return requestPage(
    `${ADMIN_API.organization.members}${toQuery({ page: 0, size: 20, ...query })}`,
  )
}

export function getOrganizationMember(id: string): Promise<OrganizationMember> {
  return backendRequest(`${ADMIN_API.organization.members}/${id}`)
}

export function createOrganizationMember(
  payload: CreateOrganizationMemberPayload,
): Promise<OrganizationMember> {
  return backendRequest(ADMIN_API.organization.members, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateOrganizationMember(
  id: string,
  payload: UpdateOrganizationMemberPayload,
): Promise<OrganizationMember> {
  return backendRequest(`${ADMIN_API.organization.members}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

/* Locations */
export function listLocations(query: ListQuery = {}): Promise<PageResult<Location>> {
  return requestPage(
    `${ADMIN_API.organization.locations}${toQuery({ page: 0, size: 20, ...query })}`,
  )
}

export function getLocation(id: string): Promise<Location> {
  return backendRequest(`${ADMIN_API.organization.locations}/${id}`)
}

export function createLocation(payload: CreateLocationPayload): Promise<Location> {
  return backendRequest(ADMIN_API.organization.locations, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateLocation(id: string, payload: UpdateLocationPayload): Promise<Location> {
  return backendRequest(`${ADMIN_API.organization.locations}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

/* Tenant applications */
export function listTenantApplications(
  query: ListQuery = {},
): Promise<PageResult<TenantApplication>> {
  return requestPage(
    `${ADMIN_API.organization.applications}${toQuery({ page: 0, size: 20, ...query })}`,
  )
}

export function getTenantApplication(id: string): Promise<TenantApplication> {
  return backendRequest(`${ADMIN_API.organization.applications}/${id}`)
}

export function createTenantApplication(
  payload: CreateTenantApplicationPayload,
): Promise<TenantApplication> {
  return backendRequest(ADMIN_API.organization.applications, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function changeTenantApplicationStatus(
  id: string,
  status: TenantApplicationStatus,
): Promise<TenantApplication> {
  return backendRequest(`${ADMIN_API.organization.applications}/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}
