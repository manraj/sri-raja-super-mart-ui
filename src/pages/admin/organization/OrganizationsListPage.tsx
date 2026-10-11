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
import { useAuth } from '../../../features/auth/AuthContext'
import { canCreateOrganization } from '../../../features/organization/organizationAccess'
import { useNodeLabels } from '../../../features/organization/NodeLabelsContext'
import { typeName, useTenantConfiguration } from '../../../features/organization/useTenantConfiguration'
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
import { friendlyApiError } from '../../../utils/organizationLabels'

export function OrganizationsListPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { configuration } = useTenantConfiguration(user?.tenantId)
  const labels = useNodeLabels()
  const organizationWord = labels.organization.toLowerCase()
  const organizationsWord = labels.organizations.toLowerCase()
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
          : `Unable to load ${organizationsWord}.`,
      )
    } finally {
      setLoading(false)
    }
  }, [page, search, status, organizationsWord])

  useEffect(() => {
    void load()
  }, [load])

  const items = useMemo(() => {
    if (!data) return []
    if (!type) return data.items
    return data.items.filter((item) => item.type === type)
  }, [data, type])

  const typeOptions = useMemo(
    () => [...new Set((data?.items ?? []).map((org) => org.type))],
    [data],
  )

  const toggleStatus = async (org: Organization) => {
    const next = org.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    const verb = next === 'INACTIVE' ? 'deactivate' : 'activate'
    if (
      !window.confirm(
        next === 'INACTIVE'
          ? `This ${organizationWord} will become inactive. Existing data will remain available.`
          : `Activate this ${organizationWord}?`,
      )
    ) {
      return
    }
    setMessage('')
    try {
      await changeOrganizationStatus(org.id, next)
      setMessage(`${labels.organization} ${verb}d.`)
      await load()
    } catch (err) {
      setMessage(
        err instanceof BackendApiError
          ? friendlyApiError(err.message, err.status)
          : `Unable to ${verb} ${organizationWord}.`,
      )
    }
  }

  const isEmpty = !loading && data && data.totalElements === 0

  return (
    <>
      <PageSeo page="adminOrganizations" />
      <AdminPageHeader
        title={labels.organizations}
        description={`Manage ${organizationsWord} and their structure.`}
        breadcrumbs={[
          { label: 'Admin', to: ADMIN_ROUTES.ROOT },
          { label: labels.area, to: ADMIN_ROUTES.ORGANIZATION },
          { label: labels.organizations },
        ]}
        actions={
          canCreateOrganization(user) ? (
            <PrimaryButton
              label={`Add ${labels.organization}`}
              onClick={() => navigate(ADMIN_ROUTES.ORGANIZATION_NEW)}
            />
          ) : undefined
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
            {typeOptions.map((t) => (
              <option key={t} value={t}>
                {typeName(configuration, t)}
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
        {loading && <p className="text-sm text-text-secondary">Loading {organizationsWord}…</p>}
        {isEmpty && (
          <EmptyState
            title={`No ${organizationsWord} yet`}
            description={`Add a ${organizationWord} to manage its staff, ${labels.units.toLowerCase()} and locations.`}
          />
        )}
        {!loading && items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-text-secondary">
                  <th className="px-2 py-3 font-semibold">{labels.organization}</th>
                  <th className="px-2 py-3 font-semibold">Code</th>
                  <th className="px-2 py-3 font-semibold">Type</th>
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
                    <td className="px-2 py-3">{typeName(configuration, org.type)}</td>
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
