import { useEffect, useState } from 'react'
import { PrimaryButton } from '../../common'
import {
  listOrganizationsByTenant,
  listTenants,
  listUnitsByOrganization,
} from '../../../integrations/backend/organization/organizationApi'
import type {
  Organization,
  OrganizationUnit,
  Tenant,
} from '../../../integrations/backend/organization/organization.types'
import { scopeName } from '../../../features/accessScope/accessScopeUtils'
import { useNodeLabels } from '../../../features/organization/NodeLabelsContext'
import type { AccessScope } from '../../../types/user'

const TENANT_LIST_SIZE = 100
const selectClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60'

type ScopeDrilldownProps = {
  active: AccessScope
  disabled: boolean
  onPick: (scope: AccessScope) => void
}

/** Pick a tenant, organization or unit below the active level; the lists come from the organization API. */
export function ScopeDrilldown({ active, disabled, onPick }: ScopeDrilldownProps) {
  const labels = useNodeLabels()
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [units, setUnits] = useState<OrganizationUnit[]>([])
  const [tenantId, setTenantId] = useState('')
  const [organizationId, setOrganizationId] = useState('')
  const [unitId, setUnitId] = useState('')
  const [error, setError] = useState('')

  const effectiveTenantId = active.tenantId ?? tenantId
  const effectiveOrganizationId = active.organizationId ?? organizationId

  useEffect(() => {
    if (active.level !== 'PLATFORM') return
    let cancelled = false
    listTenants({ page: 0, size: TENANT_LIST_SIZE })
      .then((page) => !cancelled && setTenants(page.items))
      .catch(() => !cancelled && setError('Could not load tenants.'))
    return () => {
      cancelled = true
    }
  }, [active.level])

  useEffect(() => {
    setOrganizations([])
    if (active.organizationId || !effectiveTenantId) return
    let cancelled = false
    listOrganizationsByTenant(effectiveTenantId)
      .then((list) => !cancelled && setOrganizations(list))
      .catch(() => !cancelled && setError('Could not load the list.'))
    return () => {
      cancelled = true
    }
  }, [active.organizationId, effectiveTenantId])

  useEffect(() => {
    setUnits([])
    if (!effectiveOrganizationId) return
    let cancelled = false
    listUnitsByOrganization(effectiveOrganizationId)
      .then((list) => !cancelled && setUnits(list))
      .catch(() => !cancelled && setError('Could not load the list.'))
    return () => {
      cancelled = true
    }
  }, [effectiveOrganizationId])

  const target: AccessScope | null = unitId
    ? {
        level: 'ORGANIZATION_UNIT',
        tenantId: effectiveTenantId,
        organizationId: effectiveOrganizationId,
        organizationUnitId: unitId,
      }
    : organizationId
      ? { level: 'ORGANIZATION', tenantId: effectiveTenantId, organizationId }
      : tenantId
        ? { level: 'TENANT', tenantId }
        : null

  const onTenantChange = (next: string) => {
    setTenantId(next)
    setOrganizationId('')
    setUnitId('')
  }

  const onOrganizationChange = (next: string) => {
    setOrganizationId(next)
    setUnitId('')
  }

  return (
    <section aria-labelledby="scopeDrilldownTitle">
      <h3 id="scopeDrilldownTitle" className="text-sm font-semibold text-text-primary">
        Go to a level inside {scopeName(active)}
      </h3>
      <div className="mt-3 grid gap-3">
        {active.level === 'PLATFORM' && (
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-text-secondary">{labels.levelLabel('TENANT')}</span>
            <select
              className={selectClass}
              value={tenantId}
              disabled={disabled}
              onChange={(e) => onTenantChange(e.target.value)}
            >
              <option value="">Select a tenant…</option>
              {tenants.map((tenant) => (
                <option key={tenant.id} value={tenant.id}>
                  {tenant.displayName || tenant.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {!active.organizationId && (
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-text-secondary">{labels.organization}</span>
            <select
              className={selectClass}
              value={organizationId}
              disabled={disabled || !effectiveTenantId}
              onChange={(e) => onOrganizationChange(e.target.value)}
            >
              <option value="">{effectiveTenantId ? 'Whole tenant' : 'Select a tenant first'}</option>
              {organizations.map((organization) => (
                <option key={organization.id} value={organization.id}>
                  {organization.displayName || organization.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-text-secondary">{labels.unit}</span>
          <select
            className={selectClass}
            value={unitId}
            disabled={disabled || !effectiveOrganizationId}
            onChange={(e) => setUnitId(e.target.value)}
          >
            <option value="">
              {effectiveOrganizationId
                ? `Whole ${labels.organization.toLowerCase()}`
                : `Select ${labels.organization.toLowerCase()} first`}
            </option>
            {units.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name} ({unit.unitCode})
              </option>
            ))}
          </select>
        </label>
      </div>
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
      <PrimaryButton
        className="mt-3"
        label="Switch to this level"
        disabled={disabled || !target}
        onClick={() => target && onPick(target)}
      />
    </section>
  )
}
