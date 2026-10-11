import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AdminPageHeader } from '../../../components/admin/organization/AdminPageHeader'
import { EntityStatusBadge } from '../../../components/admin/organization/EntityStatusBadge'
import {
  CardContainer,
  PageSeo,
  PrimaryButton,
  StatusMessage,
} from '../../../components/common'
import { ADMIN_ROUTES } from '../../../constants/admin'
import { useNodeLabels } from '../../../features/organization/NodeLabelsContext'
import { useOrganizationDefaults } from '../../../features/organization/useOrganizationDefaults'
import {
  getOrganizationMember,
  listOrganizationUnits,
  updateOrganizationMember,
} from '../../../integrations/backend/organization/organizationApi'
import type {
  OrganizationMember,
  OrganizationMemberStatus,
  OrganizationUnit,
} from '../../../integrations/backend/organization/organization.types'
import { BackendApiError } from '../../../integrations/backend'
import { formatDateTime } from '../../../utils/formatDate'
import { friendlyApiError, labelEnum } from '../../../utils/organizationLabels'

export function MemberDetailPage() {
  const { memberId } = useParams()
  const navigate = useNavigate()
  const ctx = useOrganizationDefaults()
  const labels = useNodeLabels()
  const [member, setMember] = useState<OrganizationMember | null>(null)
  const [units, setUnits] = useState<OrganizationUnit[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!memberId) return
    setLoading(true)
    void getOrganizationMember(memberId)
      .then(async (m) => {
        setMember(m)
        try {
          const page = await listOrganizationUnits({
            organizationId: m.organizationId,
            page: 0,
            size: 200,
          })
          setUnits(page.items)
        } catch {
          setUnits([])
        }
      })
      .catch((err) => {
        setError(
          err instanceof BackendApiError
            ? friendlyApiError(err.message, err.status)
            : 'Unable to load member.',
        )
      })
      .finally(() => setLoading(false))
  }, [memberId])

  const setStatus = async (status: OrganizationMemberStatus) => {
    if (!member) return
    if (
      !window.confirm(
        status === 'SUSPENDED'
          ? 'Suspend this member?'
          : status === 'INACTIVE'
            ? 'Deactivate this member? Existing data will remain available.'
            : `Set status to ${status}?`,
      )
    ) {
      return
    }
    try {
      const updated = await updateOrganizationMember(member.id, {
        organizationUnitId: member.organizationUnitId,
        memberType: member.memberType,
        status,
      })
      setMember(updated)
      setMessage(`Member status updated to ${status}.`)
    } catch (err) {
      setMessage(
        err instanceof BackendApiError
          ? friendlyApiError(err.message, err.status)
          : 'Unable to update status.',
      )
    }
  }

  const orgName =
    ctx.organizations.find((o) => o.id === member?.organizationId)?.displayName ||
    ctx.organizations.find((o) => o.id === member?.organizationId)?.name ||
    '—'
  const unitName = member?.organizationUnitId
    ? units.find((u) => u.id === member.organizationUnitId)?.name ?? '—'
    : '—'

  return (
    <>
      <PageSeo page="adminMemberDetail" />
      <AdminPageHeader
        title="Member"
        description="Membership details for this user."
        breadcrumbs={[
          { label: 'Admin', to: ADMIN_ROUTES.ROOT },
          { label: labels.area, to: ADMIN_ROUTES.ORGANIZATION },
          { label: 'Members', to: ADMIN_ROUTES.MEMBERS },
          { label: 'Details' },
        ]}
        actions={
          member ? (
            <>
              <PrimaryButton
                label="Edit Membership"
                onClick={() => navigate(ADMIN_ROUTES.memberEdit(member.id))}
              />
              {member.status === 'ACTIVE' ? (
                <>
                  <PrimaryButton
                    label="Deactivate"
                    variant="secondary"
                    onClick={() => void setStatus('INACTIVE')}
                  />
                  <PrimaryButton
                    label="Suspend"
                    variant="secondary"
                    onClick={() => void setStatus('SUSPENDED')}
                  />
                </>
              ) : (
                <PrimaryButton
                  label="Activate"
                  variant="secondary"
                  onClick={() => void setStatus('ACTIVE')}
                />
              )}
            </>
          ) : undefined
        }
      />

      {error && <StatusMessage message={error} type="error" />}
      {message && <StatusMessage message={message} type="success" />}
      {loading && (
        <CardContainer>
          <p className="text-sm text-text-secondary">Loading…</p>
        </CardContainer>
      )}

      {!loading && member && (
        <>
          <CardContainer className="mb-6">
            <h2 className="mb-3 text-lg font-semibold">User</h2>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-text-secondary">User ID</dt>
                <dd className="font-mono text-xs font-medium">{member.userId}</dd>
              </div>
              <div>
                <dt className="text-text-secondary">Display name / email</dt>
                <dd className="font-medium text-text-secondary">
                  Not available yet (user lookup pending)
                </dd>
              </div>
            </dl>
          </CardContainer>

          <CardContainer className="mb-6">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">Membership</h2>
              <EntityStatusBadge status={member.status} />
            </div>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-text-secondary">Member type</dt>
                <dd className="font-medium">{labelEnum(member.memberType)}</dd>
              </div>
              <div>
                <dt className="text-text-secondary">{labels.organization}</dt>
                <dd className="font-medium">{orgName}</dd>
              </div>
              <div>
                <dt className="text-text-secondary">{labels.unit}</dt>
                <dd className="font-medium">{unitName}</dd>
              </div>
              <div>
                <dt className="text-text-secondary">Joined</dt>
                <dd className="font-medium">{formatDateTime(member.joinedAt)}</dd>
              </div>
            </dl>
          </CardContainer>

          <CardContainer>
            <h2 className="mb-3 text-lg font-semibold">Audit</h2>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-text-secondary">Created</dt>
                <dd className="font-medium">{formatDateTime(member.createdDate)}</dd>
              </div>
              <div>
                <dt className="text-text-secondary">Updated</dt>
                <dd className="font-medium">{formatDateTime(member.updatedDate)}</dd>
              </div>
            </dl>
          </CardContainer>
        </>
      )}
    </>
  )
}
