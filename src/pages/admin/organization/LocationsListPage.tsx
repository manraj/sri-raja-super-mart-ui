import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AdminPageHeader } from '../../../components/admin/organization/AdminPageHeader'
import { EntityStatusBadge } from '../../../components/admin/organization/EntityStatusBadge'
import {
  CardContainer,
  EmptyState,
  PageSeo,
  PrimaryButton,
  StatusMessage,
} from '../../../components/common'
import { ADMIN_ROUTES } from '../../../constants/admin'
import { useNodeLabels } from '../../../features/organization/NodeLabelsContext'
import { useOrganizationDefaults } from '../../../features/organization/useOrganizationDefaults'
import {
  listLocations,
  updateLocation,
} from '../../../integrations/backend/organization/organizationApi'
import type {
  Location,
  LocationStatus,
  LocationType,
  PageResult,
} from '../../../integrations/backend/organization/organization.types'
import { BackendApiError } from '../../../integrations/backend'
import { friendlyApiError, labelEnum, LOCATION_TYPES } from '../../../utils/organizationLabels'

export function LocationsListPage() {
  const navigate = useNavigate()
  const ctx = useOrganizationDefaults()
  const labels = useNodeLabels()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<LocationStatus | ''>('')
  const [type, setType] = useState<LocationType | ''>('')
  const [organizationId, setOrganizationId] = useState('')
  const [data, setData] = useState<PageResult<Location> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (ctx.isSingleStore && ctx.organization && !organizationId) {
      setOrganizationId(ctx.organization.id)
    }
  }, [ctx.isSingleStore, ctx.organization, organizationId])

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await listLocations({
        page,
        size: 20,
        organizationId: organizationId || undefined,
        tenantId: ctx.tenant?.id,
      })
      setData(result)
    } catch (err) {
      setError(
        err instanceof BackendApiError
          ? friendlyApiError(err.message, err.status)
          : 'Unable to load locations.',
      )
    } finally {
      setLoading(false)
    }
  }, [page, organizationId, ctx.tenant?.id])

  useEffect(() => {
    void load()
  }, [load])

  const items = useMemo(() => {
    if (!data) return []
    return data.items.filter((item) => {
      if (status && item.status !== status) return false
      if (type && item.type !== type) return false
      if (search.trim()) {
        const q = search.trim().toLowerCase()
        const hay = `${item.name} ${item.locationCode} ${item.city ?? ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [data, search, status, type])

  const orgName = (id: string) =>
    ctx.organizations.find((o) => o.id === id)?.displayName ||
    ctx.organizations.find((o) => o.id === id)?.name ||
    '—'

  const toggleStatus = async (location: Location) => {
    const next: LocationStatus = location.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    if (
      !window.confirm(
        next === 'INACTIVE'
          ? 'This location will become inactive. Existing data will remain available.'
          : 'Activate this location?',
      )
    ) {
      return
    }
    try {
      await updateLocation(location.id, {
        name: location.name,
        type: location.type,
        addressLine1: location.addressLine1 ?? undefined,
        addressLine2: location.addressLine2 ?? undefined,
        city: location.city ?? undefined,
        state: location.state ?? undefined,
        postalCode: location.postalCode ?? undefined,
        countryCode: location.countryCode ?? undefined,
        timezone: location.timezone ?? undefined,
        status: next,
      })
      setMessage(`Location ${next === 'ACTIVE' ? 'activated' : 'deactivated'}.`)
      await load()
    } catch (err) {
      setMessage(
        err instanceof BackendApiError
          ? friendlyApiError(err.message, err.status)
          : 'Unable to update location status.',
      )
    }
  }

  const isEmpty = !loading && data && data.totalElements === 0

  return (
    <>
      <PageSeo page="adminLocations" />
      <AdminPageHeader
        title="Locations"
        description="Manage stores, warehouses, branches, offices, and other organizational locations."
        breadcrumbs={[
          { label: 'Admin', to: ADMIN_ROUTES.ROOT },
          { label: labels.area, to: ADMIN_ROUTES.ORGANIZATION },
          { label: 'Locations' },
        ]}
        actions={
          <PrimaryButton label="Add Location" onClick={() => navigate(ADMIN_ROUTES.LOCATION_NEW)} />
        }
      />

      <CardContainer className="mb-6">
        <div className="grid gap-3 md:grid-cols-4">
          <input
            type="search"
            placeholder="Search name, code, or city"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-lg border border-line px-3 py-2 text-sm md:col-span-2"
          />
          <select
            value={organizationId}
            onChange={(e) => {
              setOrganizationId(e.target.value)
              setPage(0)
            }}
            className="rounded-lg border border-line px-3 py-2 text-sm"
          >
            <option value="">All {labels.organizations.toLowerCase()}</option>
            {ctx.organizations.map((o) => (
              <option key={o.id} value={o.id}>
                {o.displayName || o.name}
              </option>
            ))}
          </select>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as LocationType | '')}
            className="rounded-lg border border-line px-3 py-2 text-sm"
          >
            <option value="">All types</option>
            {LOCATION_TYPES.map((t) => (
              <option key={t} value={t}>
                {labelEnum(t)}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as LocationStatus | '')}
            className="rounded-lg border border-line px-3 py-2 text-sm"
          >
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </CardContainer>

      {message && <StatusMessage message={message} type="success" />}
      {error && <StatusMessage message={error} type="error" />}

      <CardContainer>
        {loading && <p className="text-sm text-text-secondary">Loading locations…</p>}
        {isEmpty && (
          <div>
            <EmptyState
              title="No locations yet"
              description="Add your first store, warehouse, branch, or office location."
            />
            <div className="mt-4 flex justify-center">
              <PrimaryButton label="Add Location" onClick={() => navigate(ADMIN_ROUTES.LOCATION_NEW)} />
            </div>
          </div>
        )}
        {!loading && items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-text-secondary">
                  <th className="px-2 py-3 font-semibold">Location</th>
                  <th className="px-2 py-3 font-semibold">Code</th>
                  <th className="px-2 py-3 font-semibold">Type</th>
                  <th className="px-2 py-3 font-semibold">{labels.organization}</th>
                  <th className="px-2 py-3 font-semibold">City</th>
                  <th className="px-2 py-3 font-semibold">State</th>
                  <th className="px-2 py-3 font-semibold">Country</th>
                  <th className="px-2 py-3 font-semibold">Status</th>
                  <th className="px-2 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((loc) => (
                  <tr key={loc.id} className="border-b border-line/70">
                    <td className="px-2 py-3 font-medium">{loc.name}</td>
                    <td className="px-2 py-3">{loc.locationCode}</td>
                    <td className="px-2 py-3">{labelEnum(loc.type)}</td>
                    <td className="px-2 py-3">{orgName(loc.organizationId)}</td>
                    <td className="px-2 py-3">{loc.city || '—'}</td>
                    <td className="px-2 py-3">{loc.state || '—'}</td>
                    <td className="px-2 py-3">{loc.countryCode || '—'}</td>
                    <td className="px-2 py-3">
                      <EntityStatusBadge status={loc.status} />
                    </td>
                    <td className="px-2 py-3">
                      <div className="flex flex-wrap gap-2">
                        <Link className="font-semibold text-primary" to={ADMIN_ROUTES.locationDetail(loc.id)}>
                          View
                        </Link>
                        <Link className="font-semibold text-primary" to={ADMIN_ROUTES.locationEdit(loc.id)}>
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="font-semibold text-text-secondary hover:text-primary"
                          onClick={() => void toggleStatus(loc)}
                        >
                          {loc.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && data.totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between text-sm">
            <button
              type="button"
              disabled={page <= 0}
              className="rounded-lg border border-line px-3 py-1.5 disabled:opacity-50"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              Previous
            </button>
            <span>
              Page {page + 1} of {data.totalPages}
            </span>
            <button
              type="button"
              disabled={page + 1 >= data.totalPages}
              className="rounded-lg border border-line px-3 py-1.5 disabled:opacity-50"
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        )}
      </CardContainer>
    </>
  )
}
