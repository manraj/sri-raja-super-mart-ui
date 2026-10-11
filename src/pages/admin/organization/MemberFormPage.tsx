import { useEffect, useMemo, useState } from 'react'
import { useBlocker, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AdminPageHeader } from '../../../components/admin/organization/AdminPageHeader'
import {
  CardContainer,
  FormField,
  PageSeo,
  PrimaryButton,
  StatusMessage,
} from '../../../components/common'
import { ADMIN_ROUTES } from '../../../constants/admin'
import { useNodeLabels } from '../../../features/organization/NodeLabelsContext'
import { useOrganizationDefaults } from '../../../features/organization/useOrganizationDefaults'
import {
  createOrganizationMember,
  getOrganizationMember,
  listOrganizationUnits,
  updateOrganizationMember,
} from '../../../integrations/backend/organization/organizationApi'
import type {
  OrganizationMemberStatus,
  OrganizationMemberType,
  OrganizationUnit,
} from '../../../integrations/backend/organization/organization.types'
import { BackendApiError } from '../../../integrations/backend'
import { friendlyApiError, labelEnum, MEMBER_TYPES } from '../../../utils/organizationLabels'

type FormState = {
  tenantId: string
  organizationId: string
  organizationUnitId: string
  userId: string
  memberType: OrganizationMemberType
  status: OrganizationMemberStatus
}

const emptyForm: FormState = {
  tenantId: '',
  organizationId: '',
  organizationUnitId: '',
  userId: '',
  memberType: 'STAFF',
  status: 'ACTIVE',
}

/**
 * User selector is encapsulated here so a future user-service lookup
 * can replace the text field without changing the form architecture.
 */
function UserIdField({
  value,
  onChange,
  error,
  disabled,
}: {
  value: string
  onChange: (value: string) => void
  error?: string
  disabled?: boolean
}) {
  return (
    <div className="mb-4">
      <FormField
        id="userId"
        label="User ID"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        error={error}
        disabled={disabled}
        required
        placeholder="Paste the user's account ID"
      />
      <p className="-mt-3 mb-4 text-xs text-text-secondary">
        Select User lookup will replace this field when user search is available. Use the
        authenticated user&apos;s ID from Auth/User administration for now.
      </p>
    </div>
  )
}

export function MemberFormPage() {
  const { memberId } = useParams()
  const [searchParams] = useSearchParams()
  const isEdit = Boolean(memberId)
  const navigate = useNavigate()
  const ctx = useOrganizationDefaults()
  const labels = useNodeLabels()
  const [form, setForm] = useState<FormState>(emptyForm)
  const [initial, setInitial] = useState<FormState>(emptyForm)
  const [units, setUnits] = useState<OrganizationUnit[]>([])
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState, string>>>({})

  const isDirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(initial), [form, initial])
  useBlocker(({ currentLocation, nextLocation }) => {
    if (!isDirty || currentLocation.pathname === nextLocation.pathname) return false
    return !window.confirm('You have unsaved changes. Leave this page?')
  })

  useEffect(() => {
    if (isEdit) return
    const orgFromQuery = searchParams.get('organizationId')
    setForm((prev) => {
      if (prev.organizationId) return prev
      const next = {
        ...prev,
        tenantId: ctx.tenant?.id ?? prev.tenantId,
        organizationId: orgFromQuery || ctx.organization?.id || prev.organizationId,
      }
      setInitial(next)
      return next
    })
  }, [ctx.tenant, ctx.organization, isEdit, searchParams])

  useEffect(() => {
    if (!form.organizationId) {
      setUnits([])
      return
    }
    void listOrganizationUnits({ organizationId: form.organizationId, page: 0, size: 200 })
      .then((page) => setUnits(page.items))
      .catch(() => setUnits([]))
  }, [form.organizationId])

  useEffect(() => {
    if (!memberId) return
    setLoading(true)
    void getOrganizationMember(memberId)
      .then((member) => {
        const next: FormState = {
          tenantId: member.tenantId,
          organizationId: member.organizationId,
          organizationUnitId: member.organizationUnitId ?? '',
          userId: member.userId,
          memberType: member.memberType,
          status: member.status,
        }
        setForm(next)
        setInitial(next)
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

  const validate = () => {
    const next: Partial<Record<keyof FormState, string>> = {}
    if (!form.tenantId) next.tenantId = 'Tenant is required.'
    if (!form.organizationId) next.organizationId = `${labels.organization} is required.`
    if (!isEdit && !form.userId.trim()) next.userId = 'User ID is required.'
    if (!form.memberType) next.memberType = 'Member type is required.'
    setFieldErrors(next)
    return Object.keys(next).length === 0
  }

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!validate() || saving) return
    setSaving(true)
    setError('')
    try {
      if (isEdit && memberId) {
        await updateOrganizationMember(memberId, {
          organizationUnitId: form.organizationUnitId || null,
          memberType: form.memberType,
          status: form.status,
        })
        setInitial(form)
        navigate(ADMIN_ROUTES.memberDetail(memberId))
      } else {
        const created = await createOrganizationMember({
          tenantId: form.tenantId,
          organizationId: form.organizationId,
          organizationUnitId: form.organizationUnitId || undefined,
          userId: form.userId.trim(),
          memberType: form.memberType,
          status: form.status,
        })
        setInitial(form)
        navigate(ADMIN_ROUTES.memberDetail(created.id))
      }
    } catch (err) {
      setError(
        err instanceof BackendApiError
          ? friendlyApiError(err.message, err.status)
          : 'Unable to save member.',
      )
    } finally {
      setSaving(false)
    }
  }

  const set = (key: keyof FormState) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  return (
    <>
      <PageSeo page={isEdit ? 'adminMemberEdit' : 'adminMemberNew'} />
      <AdminPageHeader
        title={isEdit ? 'Edit Membership' : 'Add Member'}
        description={`Associate a user with a ${labels.organization.toLowerCase()} and an optional ${labels.unit.toLowerCase()}.`}
        breadcrumbs={[
          { label: 'Admin', to: ADMIN_ROUTES.ROOT },
          { label: labels.area, to: ADMIN_ROUTES.ORGANIZATION },
          { label: 'Members', to: ADMIN_ROUTES.MEMBERS },
          { label: isEdit ? 'Edit' : 'New' },
        ]}
      />

      {loading ? (
        <CardContainer>
          <p className="text-sm text-text-secondary">Loading…</p>
        </CardContainer>
      ) : (
        <form onSubmit={(e) => void onSubmit(e)}>
          {error && <StatusMessage message={error} type="error" />}
          <CardContainer className="mb-6">
            <h2 className="mb-4 text-lg font-semibold">User</h2>
            <UserIdField
              value={form.userId}
              onChange={set('userId')}
              error={fieldErrors.userId}
              disabled={isEdit}
            />
          </CardContainer>

          <CardContainer className="mb-6">
            <h2 className="mb-4 text-lg font-semibold">Membership</h2>
            {!isEdit && (
              <div className="mb-4">
                <label htmlFor="organizationId" className="mb-1.5 block text-sm font-medium">
                  {labels.organization}
                </label>
                <select
                  id="organizationId"
                  value={form.organizationId}
                  onChange={(e) => {
                    const org = ctx.organizations.find((o) => o.id === e.target.value)
                    setForm((prev) => ({
                      ...prev,
                      organizationId: e.target.value,
                      tenantId: org?.tenantId || prev.tenantId,
                      organizationUnitId: '',
                    }))
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                >
                  <option value="">Select {labels.organization.toLowerCase()}</option>
                  {ctx.organizations.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.displayName || o.name}
                    </option>
                  ))}
                </select>
                {fieldErrors.organizationId && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.organizationId}</p>
                )}
              </div>
            )}
            <div className="mb-4">
              <label htmlFor="organizationUnitId" className="mb-1.5 block text-sm font-medium">
                {labels.unit}
              </label>
              <select
                id="organizationUnitId"
                value={form.organizationUnitId}
                onChange={(e) => set('organizationUnitId')(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              >
                <option value="">None</option>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="mb-4">
              <label htmlFor="memberType" className="mb-1.5 block text-sm font-medium">
                Member Type
              </label>
              <select
                id="memberType"
                value={form.memberType}
                onChange={(e) => set('memberType')(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              >
                {MEMBER_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {labelEnum(t)}
                  </option>
                ))}
              </select>
            </div>
            <div className="mb-4">
              <label htmlFor="status" className="mb-1.5 block text-sm font-medium">
                Status
              </label>
              <select
                id="status"
                value={form.status}
                onChange={(e) => set('status')(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              >
                {['ACTIVE', 'INACTIVE', 'INVITED', 'SUSPENDED'].map((s) => (
                  <option key={s} value={s}>
                    {labelEnum(s)}
                  </option>
                ))}
              </select>
            </div>
          </CardContainer>

          <div className="flex flex-wrap gap-3">
            <PrimaryButton label={saving ? 'Saving…' : 'Save'} type="submit" disabled={saving} />
            <PrimaryButton label="Cancel" variant="secondary" onClick={() => navigate(ADMIN_ROUTES.MEMBERS)} />
          </div>
        </form>
      )}
    </>
  )
}
