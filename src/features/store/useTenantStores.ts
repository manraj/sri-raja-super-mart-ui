import { useEffect, useMemo, useState } from 'react'
import { BackendApiError } from '../../integrations/backend'
import { listOrganizationsByTenant } from '../../integrations/backend/organization/organizationApi'
import type { Organization } from '../../integrations/backend/organization/organization.types'
import { friendlyApiError } from '../../utils/organizationLabels'
import { isStoreType, useTenantConfiguration } from '../organization/useTenantConfiguration'

/** Active organizations of a tenant whose type is a store (ONLINE_STORE capability, D-10). */
export function useTenantStores(tenantId: string | null | undefined) {
  const tenantTypes = useTenantConfiguration(tenantId)
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!tenantId) return
    let cancelled = false
    setLoading(true)
    setError('')
    listOrganizationsByTenant(tenantId)
      .then((items) => !cancelled && setOrganizations(items))
      .catch((err) => {
        if (cancelled) return
        setOrganizations([])
        setError(err instanceof BackendApiError ? friendlyApiError(err.message, err.status) : 'Unable to load stores.')
      })
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [tenantId])

  const stores = useMemo(
    () =>
      organizations.filter(
        (org) => org.status === 'ACTIVE' && isStoreType(tenantTypes.configuration, org.type),
      ),
    [organizations, tenantTypes.configuration],
  )

  return {
    stores,
    loading: loading || tenantTypes.loading,
    error: error || tenantTypes.error,
  }
}
