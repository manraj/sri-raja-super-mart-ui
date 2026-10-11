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
  listOrganizationMembers,
  listOrganizationUnits,
  updateOrganizationMember,
} from '../../../integrations/backend/organization/organizationApi'
import type {
  OrganizationMember,
  OrganizationMemberStatus,
  OrganizationUnit,
  PageResult,
} from '../../../integrations/backend/organization/organization.types'
import { BackendApiError } from '../../../integrations/backend'
import { formatDate } from '../../../utils/formatDate'
import { friendlyApiError, labelEnum } from '../../../utils/organizationLabels'

export function MembersListPage() {
  const navigate = useNavigate()
  const ctx = useOrganizationDefaults()
  const labels = useNodeLabels()
  const [page, setPage] = useState(0)
  const [organizationId, setOrganizationId] = useState('')
  const [memberType, setMemberType] = useState('')
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [data, setData] = useState<PageResult<OrganizationMember> | null>(null)
  const [units, setUnits] = useState<OrganizationUnit[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (ctx.isSingleStore && ctx.organization && !organizationId) {
      setOrganizationId(ctx.organization.id)
    }
  }, [ctx.isSingleStore, ctx.organization, organizationId])

  useEffect(() => {
    if (!organizationId) {
      setUnits([])
      return
    }
    void listOrganizationUnits({ organizationId, page: 0, size: 200 })
      .then((result) => setUnits(result.items))
      .catch(() => setUnits([]))
  }, [organizationId])

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await listOrganizationMembers({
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
          : 'Unable to load members.',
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
      if (memberType && item.memberType !== memberType) return false
      if (status && item.status !== status) return false
      if (search.trim()) {
        const q = search.trim().toLowerCase()
        if (!item.userId.toLowerCase().includes(q)) return false
      }
      return true
    })
  }, [data, memberType, search, status])

  const orgName = (id: string) =>
    ctx.organizations.find((o) => o.id === id)?.displayName ||
    ctx.organizations.find((o) => o.id === id)?.name ||
    '—'

  const unitName = (id: string | null) =>
    id ? units.find((u) => u.id === id)?.name ?? '—' : '—'

  const changeStatus = async (member: OrganizationMember, next: OrganizationMemberStatus) => {
    const label = next.toLowerCase()
    if (
      !window.confirm(
        next === 'SUSPENDED'
          ? 'Suspend this member? They will no longer have active membership access.'
          : next === 'INACTIVE'
            ? 'Deactivate this member? Existing data will remain available.'
            : `Set member status to ${label}?`,
      )
    ) {
      return
    }
    try {
      await updateOrganizationMember(member.id, {
        organizationUnitId: member.organizationUnitId,
        memberType: member.memberType,
        status: next,
      })
      setMessage(`Member marked as ${label}.`)
      await load()
    } catch (err) {
      setMessage(
        err instanceof BackendApiError
          ? friendlyApiError(err.message, err.status)
          : 'Unable to update member status.',
      )
    }
  }

  const isEmpty = !loading && data && data.totalElements === 0

  return (
    <>
      <PageSeo page="adminMembers" />
      <AdminPageHeader
        title="Staff & Members"
        description={`People associated with your ${labels.organization.toLowerCase()}.`}
        breadcrumbs={[
          { label: 'Admin', to: ADMIN_ROUTES.ROOT },
          { label: labels.area, to: ADMIN_ROUTES.ORGANIZATION },
          { label: 'Members' },
        ]}
        actions={
          <PrimaryButton label="Add Member" onClick={() => navigate(ADMIN_ROUTES.MEMBER_NEW)} />
        }
      />

      <CardContainer className="mb-6">
        <div className="grid gap-3 md:grid-cols-4">
          <input
            type="search"
            placeholder="Search by user ID"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-lg border border-line px-3 py-2 text-sm"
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
            value={memberType}
            onChange={(e) => setMemberType(e.target.value)}
            className="rounded-lg border border-line px-3 py-2 text-sm"
          >
            <option value="">All member types</option>
            {['OWNER', 'ADMIN', 'EMPLOYEE', 'STAFF', 'CONTRACTOR', 'MEMBER'].map((t) => (
              <option key={t} value={t}>
                {labelEnum(t)}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border border-line px-3 py-2 text-sm"
          >
            <option value="">All statuses</option>
            {['ACTIVE', 'INACTIVE', 'INVITED', 'SUSPENDED'].map((s) => (
              <option key={s} value={s}>
                {labelEnum(s)}
              </option>
            ))}
          </select>
        </div>
      </CardContainer>

      {message && <StatusMessage message={message} type="success" />}
      {error && <StatusMessage message={error} type="error" />}

      <CardContainer>
        {loading && <p className="text-sm text-text-secondary">Loading members…</p>}
        {isEmpty && (
          <div>
            <EmptyState
              title="No members yet"
              description={`Add staff or members to your ${labels.organization.toLowerCase()}.`}
            />
            <div className="mt-4 flex justify-center">
              <PrimaryButton label="Add Member" onClick={() => navigate(ADMIN_ROUTES.MEMBER_NEW)} />
            </div>
          </div>
        )}
        {!loading && items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-text-secondary">
                  <th className="px-2 py-3 font-semibold">Member</th>
                  <th className="px-2 py-3 font-semibold">User ID</th>
                  <th className="px-2 py-3 font-semibold">Member Type</th>
                  <th className="px-2 py-3 font-semibold">{labels.organization}</th>
                  <th className="px-2 py-3 font-semibold">{labels.unit}</th>
                  <th className="px-2 py-3 font-semibold">Status</th>
                  <th className="px-2 py-3 font-semibold">Joined</th>
                  <th className="px-2 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((member) => (
                  <tr key={member.id} className="border-b border-line/70">
                    <td className="px-2 py-3 font-medium">
                      {labelEnum(member.memberType)}
                    </td>
                    <td className="px-2 py-3 font-mono text-xs">{member.userId}</td>
                    <td className="px-2 py-3">{labelEnum(member.memberType)}</td>
                    <td className="px-2 py-3">{orgName(member.organizationId)}</td>
                    <td className="px-2 py-3">{unitName(member.organizationUnitId)}</td>
                    <td className="px-2 py-3">
                      <EntityStatusBadge status={member.status} />
                    </td>
                    <td className="px-2 py-3">{formatDate(member.joinedAt)}</td>
                    <td className="px-2 py-3">
                      <div className="flex flex-wrap gap-2">
                        <Link className="font-semibold text-primary" to={ADMIN_ROUTES.memberDetail(member.id)}>
                          View
                        </Link>
                        <Link className="font-semibold text-primary" to={ADMIN_ROUTES.memberEdit(member.id)}>
                          Edit
                        </Link>
                        {member.status === 'ACTIVE' ? (
                          <>
                            <button
                              type="button"
                              className="font-semibold text-text-secondary hover:text-primary"
                              onClick={() => void changeStatus(member, 'INACTIVE')}
                            >
                              Deactivate
                            </button>
                            <button
                              type="button"
                              className="font-semibold text-text-secondary hover:text-primary"
                              onClick={() => void changeStatus(member, 'SUSPENDED')}
                            >
                              Suspend
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="font-semibold text-text-secondary hover:text-primary"
                            onClick={() => void changeStatus(member, 'ACTIVE')}
                          >
                            Activate
                          </button>
                        )}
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
