import { useCallback, useEffect, useState } from 'react'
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
  changeTenantStatus,
  listTenants,
} from '../../../integrations/backend/organization/organizationApi'
import type { PageResult, Tenant, TenantStatus } from '../../../integrations/backend/organization/organization.types'
import { BackendApiError } from '../../../integrations/backend'
import { formatDate } from '../../../utils/formatDate'
import { friendlyApiError } from '../../../utils/organizationLabels'

export function TenantsListPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<TenantStatus | ''>('')
  const [data, setData] = useState<PageResult<Tenant> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await listTenants({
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
          : 'Unable to load tenants.',
      )
    } finally {
      setLoading(false)
    }
  }, [page, search, status])

  useEffect(() => {
    void load()
  }, [load])

  const toggleStatus = async (tenant: Tenant) => {
    const next: TenantStatus = tenant.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    if (
      !window.confirm(
        next === 'INACTIVE'
          ? 'This tenant will become inactive. Existing data will remain available.'
          : 'Activate this tenant?',
      )
    ) {
      return
    }
    try {
      await changeTenantStatus(tenant.id, next)
      setMessage(`Tenant ${next === 'ACTIVE' ? 'activated' : 'deactivated'}.`)
      await load()
    } catch (err) {
      setMessage(
        err instanceof BackendApiError
          ? friendlyApiError(err.message, err.status)
          : 'Unable to update tenant status.',
      )
    }
  }

  const isEmpty = !loading && data && data.totalElements === 0

  return (
    <>
      <PageSeo page="adminTenants" />
      <AdminPageHeader
        title="Tenants"
        description="Advanced account administration. Most store admins can ignore this page."
        breadcrumbs={[
          { label: 'Admin', to: ADMIN_ROUTES.ROOT },
          { label: 'Organization', to: ADMIN_ROUTES.ORGANIZATION },
          { label: 'Tenants' },
        ]}
        actions={
          <PrimaryButton label="Add Tenant" onClick={() => navigate(ADMIN_ROUTES.TENANT_NEW)} />
        }
      />

      <CardContainer className="mb-6">
        <div className="grid gap-3 md:grid-cols-2">
          <input
            type="search"
            placeholder="Search name or tenant code"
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
              setStatus(e.target.value as TenantStatus | '')
              setPage(0)
            }}
            className="rounded-lg border border-line px-3 py-2 text-sm"
          >
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>
      </CardContainer>

      {message && <StatusMessage message={message} type="success" />}
      {error && <StatusMessage message={error} type="error" />}

      <CardContainer>
        {loading && <p className="text-sm text-text-secondary">Loading tenants…</p>}
        {isEmpty && (
          <div>
            <EmptyState
              title="No tenants yet"
              description="Create the first tenant account for this platform."
            />
            <div className="mt-4 flex justify-center">
              <PrimaryButton label="Add Tenant" onClick={() => navigate(ADMIN_ROUTES.TENANT_NEW)} />
            </div>
          </div>
        )}
        {!loading && data && data.items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-text-secondary">
                  <th className="px-2 py-3 font-semibold">Tenant</th>
                  <th className="px-2 py-3 font-semibold">Tenant Code</th>
                  <th className="px-2 py-3 font-semibold">Status</th>
                  <th className="px-2 py-3 font-semibold">Timezone</th>
                  <th className="px-2 py-3 font-semibold">Locale</th>
                  <th className="px-2 py-3 font-semibold">Updated</th>
                  <th className="px-2 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((tenant) => (
                  <tr key={tenant.id} className="border-b border-line/70">
                    <td className="px-2 py-3 font-medium">{tenant.displayName || tenant.name}</td>
                    <td className="px-2 py-3">{tenant.tenantCode}</td>
                    <td className="px-2 py-3">
                      <EntityStatusBadge status={tenant.status} />
                    </td>
                    <td className="px-2 py-3">{tenant.timezone || '—'}</td>
                    <td className="px-2 py-3">{tenant.defaultLocale || '—'}</td>
                    <td className="px-2 py-3">{formatDate(tenant.updatedDate)}</td>
                    <td className="px-2 py-3">
                      <div className="flex flex-wrap gap-2">
                        <Link className="font-semibold text-primary" to={ADMIN_ROUTES.tenantDetail(tenant.id)}>
                          View
                        </Link>
                        <Link className="font-semibold text-primary" to={ADMIN_ROUTES.tenantEdit(tenant.id)}>
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="font-semibold text-text-secondary hover:text-primary"
                          onClick={() => void toggleStatus(tenant)}
                        >
                          {tenant.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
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
