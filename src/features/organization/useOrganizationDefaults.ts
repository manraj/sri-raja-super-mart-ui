import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import {
  listOrganizations,
  listTenants,
} from '../../integrations/backend/organization/organizationApi'
import type {
  Organization,
  Tenant,
} from '../../integrations/backend/organization/organization.types'

export type OrgContextDefaults = {
  tenant: Tenant | null
  organization: Organization | null
  tenants: Tenant[]
  organizations: Organization[]
  loading: boolean
  error: string
  refresh: () => Promise<void>
  isSingleStore: boolean
  /** Several tenants are visible and the session is above tenant level. */
  tenantChoiceNeeded: boolean
  /** Several organizations are visible and the session is above organization level. */
  organizationChoiceNeeded: boolean
}

/**
 * Resolves the current tenant/organization from the session's access level.
 * Above that level, falls back to the only tenant/organization when exactly one is visible.
 */
export function useOrganizationDefaults(): OrgContextDefaults {
  const { user } = useAuth()
  const activeTenantId = user?.tenantId ?? null
  const activeOrganizationId = user?.organizationId ?? null
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [tenantPage, orgPage] = await Promise.all([
        listTenants({ page: 0, size: 50 }),
        listOrganizations({ page: 0, size: 50, tenantId: activeTenantId ?? undefined }),
      ])
      setTenants(tenantPage.items ?? [])
      setOrganizations(orgPage.items ?? [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load organization context.')
      setTenants([])
      setOrganizations([])
    } finally {
      setLoading(false)
    }
  }, [activeTenantId])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const organization = activeOrganizationId
    ? organizations.find((o) => o.id === activeOrganizationId) ?? null
    : organizations.length === 1
      ? organizations[0]
      : null
  const tenantId = activeTenantId ?? organization?.tenantId ?? null
  const tenant = tenantId
    ? tenants.find((t) => t.id === tenantId) ?? null
    : tenants.length === 1
      ? tenants[0]
      : null

  return {
    tenant,
    organization,
    tenants,
    organizations,
    loading,
    error,
    refresh,
    isSingleStore: tenants.length <= 1 && organizations.length <= 1,
    tenantChoiceNeeded: !loading && !tenant && tenants.length > 1,
    organizationChoiceNeeded: !loading && !organization && organizations.length > 1,
  }
}
