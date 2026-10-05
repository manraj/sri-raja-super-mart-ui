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
import {
  changeOrganizationStatus,
  listOrganizations,
} from '../../../integrations/backend/organization/organizationApi'
import type {
  Organization,
  OrganizationStatus,
  PageResult,
} from '../../../integrations/backend/organization/organization.types'
import { BackendApiError } from '../../../integrations/backend'
import { formatDate } from '../../../utils/formatDate'
import { friendlyApiError, labelEnum } from '../../../utils/organizationLabels'

export function OrganizationsListPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<OrganizationStatus | ''>('')
  const [type, setType] = useState('')
  const [data, setData] = useState<PageResult<Organization> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await listOrganizations({
        page,
        size: 20,
        search: search || undefined,
        status: status || undefined,
      })
      setData(result)
    } catch (err) {
      setError(
        err instanceof BackendApiError
          ? friendlyApiError(err.message, err.status)
          : 'Unable to load organizations.',
      )
    } finally {
      setLoading(false)
    }
  }, [page, search, status])

  useEffect(() => {
    void load()
  }, [load])

  const items = useMemo(() => {
    if (!data) return []
    if (!type) return data.items
    return data.items.filter((item) => item.type === type)
  }, [data, type])

  const parentName = (id: string | null) => {
    if (!id || !data) return '—'
    return data.items.find((o) => o.id === id)?.name ?? '—'
  }

  const toggleStatus = async (org: Organization) => {
    const next = org.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    const verb = next === 'INACTIVE' ? 'deactivate' : 'activate'
    if (
      !window.confirm(
        next === 'INACTIVE'
          ? 'This organization will become inactive. Existing data will remain available.'
          : 'Activate this organization?',
      )
    ) {
      return
    }
    setMessage('')
    try {
      await changeOrganizationStatus(org.id, next)
      setMessage(`Organization ${verb}d.`)
      await load()
    } catch (err) {
      setMessage(
        err instanceof BackendApiError
          ? friendlyApiError(err.message, err.status)
          : `Unable to ${verb} organization.`,
      )
    }
  }

  const isEmpty = !loading && data && data.totalElements === 0

  return (
    <>
      <PageSeo page="adminOrganizations" />
      <AdminPageHeader
        title="Organizations"
        description="Manage store organizations and related structure."
        breadcrumbs={[
          { label: 'Admin', to: ADMIN_ROUTES.ROOT },
          { label: 'Organization', to: ADMIN_ROUTES.ORGANIZATION },
          { label: 'Organizations' },
        ]}
        actions={
          <PrimaryButton
            label="Add Organization"
            onClick={() => navigate(ADMIN_ROUTES.ORGANIZATION_NEW)}
          />
        }
      />

      <CardContainer className="mb-6">
        <div className="grid gap-3 md:grid-cols-3">
          <input
            type="search"
            placeholder="Search name or code"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(0)
            }}
            className="rounded-lg border border-line px-3 py-2 text-sm"
          />
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as OrganizationStatus | '')
              setPage(0)
            }}
            className="rounded-lg border border-line px-3 py-2 text-sm"
          >
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="rounded-lg border border-line px-3 py-2 text-sm"
          >
            <option value="">All types</option>
            {['COMPANY', 'INSTITUTION', 'BUSINESS', 'PARTNER', 'CLIENT', 'OTHER'].map((t) => (
              <option key={t} value={t}>
                {labelEnum(t)}
              </option>
            ))}
          </select>
        </div>
      </CardContainer>

      {message && (
        <StatusMessage
          message={message}
          type={message.toLowerCase().includes('unable') ? 'error' : 'success'}
        />
      )}
      {error && <StatusMessage message={error} type="error" />}

      <CardContainer>
        {loading && <p className="text-sm text-text-secondary">Loading organizations…</p>}
        {isEmpty && (
          <EmptyState
            title="No organizations yet"
            description="Create your store organization to manage staff, units, and locations."
          />
        )}
        {!loading && items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-text-secondary">
                  <th className="px-2 py-3 font-semibold">Organization</th>
                  <th className="px-2 py-3 font-semibold">Code</th>
                  <th className="px-2 py-3 font-semibold">Type</th>
                  <th className="px-2 py-3 font-semibold">Parent</th>
                  <th className="px-2 py-3 font-semibold">Status</th>
                  <th className="px-2 py-3 font-semibold">Updated</th>
                  <th className="px-2 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((org) => (
                  <tr key={org.id} className="border-b border-line/70">
                    <td className="px-2 py-3 font-medium text-text-primary">
                      {org.displayName || org.name}
                    </td>
                    <td className="px-2 py-3">{org.organizationCode}</td>
                    <td className="px-2 py-3">{labelEnum(org.type)}</td>
                    <td className="px-2 py-3">{parentName(org.parentOrganizationId)}</td>
                    <td className="px-2 py-3">
                      <EntityStatusBadge status={org.status} />
                    </td>
                    <td className="px-2 py-3">{formatDate(org.updatedDate)}</td>
                    <td className="px-2 py-3">
                      <div className="flex flex-wrap gap-2">
                        <Link
                          className="font-semibold text-primary"
                          to={ADMIN_ROUTES.organizationDetail(org.id)}
                        >
                          View
                        </Link>
                        <Link
                          className="font-semibold text-primary"
                          to={ADMIN_ROUTES.organizationEdit(org.id)}
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="font-semibold text-text-secondary hover:text-primary"
                          onClick={() => void toggleStatus(org)}
                        >
                          {org.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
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
