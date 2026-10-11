import { useEffect, useState } from 'react'
import { useNodeLabels } from '../../../features/organization/NodeLabelsContext'
import { placePickersFor, type PlaceSelection } from '../../../features/users/accessGrant'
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
import type { AccessScope, AccessScopeLevel } from '../../../types/user'

const TENANT_LIST_SIZE = 100
const selectClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60'

type AccessPlacePickerProps = {
  active: AccessScope
  level: AccessScopeLevel
  selection: PlaceSelection
  disabled: boolean
  onChange: (selection: PlaceSelection) => void
}

/** Pick the tenant / organization / unit a role is granted at; levels fixed by the active level are not asked. */
export function AccessPlacePicker({ active, level, selection, disabled, onChange }: AccessPlacePickerProps) {
  const labels = useNodeLabels()
  const pickers = placePickersFor(active, level)
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [units, setUnits] = useState<OrganizationUnit[]>([])
  const [error, setError] = useState('')
  const organizationWord = labels.organization.toLowerCase()
  const unitWord = labels.unit.toLowerCase()

  const tenantId = active.tenantId || selection.tenantId
  const organizationId = active.organizationId || selection.organizationId

  useEffect(() => {
    if (!pickers.tenant) return
    let cancelled = false
    listTenants({ page: 0, size: TENANT_LIST_SIZE })
      .then((page) => !cancelled && setTenants(page.items))
      .catch(() => !cancelled && setError('Could not load tenants.'))
    return () => {
      cancelled = true
    }
  }, [pickers.tenant])

  useEffect(() => {
    setOrganizations([])
    if (!pickers.organization || !tenantId) return
    let cancelled = false
    listOrganizationsByTenant(tenantId)
      .then((list) => !cancelled && setOrganizations(list))
      .catch(() => !cancelled && setError('Could not load the list.'))
    return () => {
      cancelled = true
    }
  }, [pickers.organization, tenantId])

  useEffect(() => {
    setUnits([])
    if (!pickers.unit || !organizationId) return
    let cancelled = false
    listUnitsByOrganization(organizationId)
      .then((list) => !cancelled && setUnits(list))
      .catch(() => !cancelled && setError('Could not load the list.'))
    return () => {
      cancelled = true
    }
  }, [pickers.unit, organizationId])

  if (!pickers.tenant && !pickers.organization && !pickers.unit) return null

  return (
    <div className="grid gap-3">
      {pickers.tenant && (
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-text-secondary">{labels.levelLabel('TENANT')}</span>
          <select
            className={selectClass}
            value={selection.tenantId}
            disabled={disabled}
            onChange={(e) => onChange({ tenantId: e.target.value, organizationId: '', organizationUnitId: '' })}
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
      {pickers.organization && (
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-text-secondary">{labels.organization}</span>
          <select
            className={selectClass}
            value={selection.organizationId}
            disabled={disabled || !tenantId}
            onChange={(e) => onChange({ ...selection, organizationId: e.target.value, organizationUnitId: '' })}
          >
            <option value="">{tenantId ? `Select a ${organizationWord}…` : 'Select a tenant first'}</option>
            {organizations.map((organization) => (
              <option key={organization.id} value={organization.id}>
                {organization.displayName || organization.name}
              </option>
            ))}
          </select>
        </label>
      )}
      {pickers.unit && (
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-text-secondary">{labels.unit}</span>
          <select
            className={selectClass}
            value={selection.organizationUnitId}
            disabled={disabled || !organizationId}
            onChange={(e) => onChange({ ...selection, organizationUnitId: e.target.value })}
          >
            <option value="">
              {organizationId ? `Select a ${unitWord}…` : `Select a ${organizationWord} first`}
            </option>
            {units.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name} ({unit.unitCode})
              </option>
            ))}
          </select>
        </label>
      )}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
}
