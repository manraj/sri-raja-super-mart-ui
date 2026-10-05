import { useEffect, useMemo, useState } from 'react'
import { useBlocker, useNavigate, useParams } from 'react-router-dom'
import { AdminPageHeader } from '../../../components/admin/organization/AdminPageHeader'
import {
  CardContainer,
  FormField,
  PageSeo,
  PrimaryButton,
  StatusMessage,
} from '../../../components/common'
import { ADMIN_ROUTES } from '../../../constants/admin'
import { useOrganizationDefaults } from '../../../features/organization/useOrganizationDefaults'
import {
  createOrganization,
  getOrganization,
  updateOrganization,
} from '../../../integrations/backend/organization/organizationApi'
import type {
  OrganizationStatus,
  OrganizationType,
} from '../../../integrations/backend/organization/organization.types'
import { BackendApiError } from '../../../integrations/backend'
import { friendlyApiError, labelEnum, ORGANIZATION_TYPES } from '../../../utils/organizationLabels'

type FormState = {
  tenantId: string
  organizationCode: string
  name: string
  displayName: string
  type: OrganizationType
  status: OrganizationStatus
  parentOrganizationId: string
}

const emptyForm: FormState = {
  tenantId: '',
  organizationCode: '',
  name: '',
  displayName: '',
  type: 'BUSINESS',
  status: 'ACTIVE',
  parentOrganizationId: '',
}

export function OrganizationFormPage() {
  const { organizationId } = useParams()
  const isEdit = Boolean(organizationId)
  const navigate = useNavigate()
  const ctx = useOrganizationDefaults()
  const [form, setForm] = useState<FormState>(emptyForm)
  const [initial, setInitial] = useState<FormState>(emptyForm)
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
    if (isEdit || !ctx.tenant) return
    setForm((prev) => {
      if (prev.tenantId) return prev
      const next = { ...prev, tenantId: ctx.tenant!.id }
      setInitial(next)
      return next
    })
  }, [ctx.tenant, isEdit])

  useEffect(() => {
    if (!organizationId) return
    setLoading(true)
    void getOrganization(organizationId)
      .then((org) => {
        const next: FormState = {
          tenantId: org.tenantId,
          organizationCode: org.organizationCode,
          name: org.name,
          displayName: org.displayName ?? '',
          type: org.type,
          status: org.status,
          parentOrganizationId: org.parentOrganizationId ?? '',
        }
        setForm(next)
        setInitial(next)
      })
      .catch((err) => {
        setError(
          err instanceof BackendApiError
            ? friendlyApiError(err.message, err.status)
            : 'Unable to load organization.',
        )
      })
      .finally(() => setLoading(false))
  }, [organizationId])

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {}
    if (!form.tenantId) next.tenantId = 'Tenant is required.'
    if (!isEdit && !form.organizationCode.trim()) next.organizationCode = 'Organization code is required.'
    if (!form.name.trim()) next.name = 'Name is required.'
    if (!form.type) next.type = 'Type is required.'
    setFieldErrors(next)
    return Object.keys(next).length === 0
  }

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!validate() || saving) return
    setSaving(true)
    setError('')
    try {
      if (isEdit && organizationId) {
        await updateOrganization(organizationId, {
          name: form.name.trim(),
          displayName: form.displayName.trim() || undefined,
          type: form.type,
          parentOrganizationId: form.parentOrganizationId || null,
        })
        setInitial(form)
        navigate(ADMIN_ROUTES.organizationDetail(organizationId))
      } else {
        const created = await createOrganization({
          tenantId: form.tenantId,
          organizationCode: form.organizationCode.trim(),
          name: form.name.trim(),
          displayName: form.displayName.trim() || undefined,
          type: form.type,
          status: form.status,
          parentOrganizationId: form.parentOrganizationId || undefined,
        })
        setInitial(form)
        navigate(ADMIN_ROUTES.organizationDetail(created.id))
      }
    } catch (err) {
      setError(
        err instanceof BackendApiError
          ? friendlyApiError(err.message, err.status)
          : 'Unable to save organization.',
      )
    } finally {
      setSaving(false)
    }
  }

  const set =
    (key: keyof FormState) =>
    (value: string) =>
      setForm((prev) => ({ ...prev, [key]: value }))

  return (
    <>
      <PageSeo page={isEdit ? 'adminOrganizationEdit' : 'adminOrganizationNew'} />
      <AdminPageHeader
        title={isEdit ? 'Edit Organization' : 'Add Organization'}
        description="Define the store organization and its place in the hierarchy."
        breadcrumbs={[
          { label: 'Admin', to: ADMIN_ROUTES.ROOT },
          { label: 'Organization', to: ADMIN_ROUTES.ORGANIZATION },
          { label: 'Organizations', to: ADMIN_ROUTES.ORGANIZATIONS },
          { label: isEdit ? 'Edit' : 'New' },
        ]}
      />

      {loading && (
        <CardContainer>
          <p className="text-sm text-text-secondary">Loading…</p>
        </CardContainer>
      )}

      {!loading && (
        <form onSubmit={(e) => void onSubmit(e)}>
          {error && <StatusMessage message={error} type="error" />}

          <CardContainer className="mb-6">
            <h2 className="mb-4 text-lg font-semibold text-text-primary">Basic Information</h2>
            {!isEdit && (
              <>
                <div className="mb-4">
                  <label htmlFor="tenantId" className="mb-1.5 block text-sm font-medium">
                    Tenant
                  </label>
                  <select
                    id="tenantId"
                    value={form.tenantId}
                    onChange={(e) => set('tenantId')(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                  >
                    <option value="">Select tenant</option>
                    {ctx.tenants.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.displayName || t.name}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.tenantId && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.tenantId}</p>
                  )}
                </div>
                <FormField
                  id="organizationCode"
                  label="Organization Code"
                  value={form.organizationCode}
                  onChange={(e) => set('organizationCode')(e.target.value)}
                  error={fieldErrors.organizationCode}
                  required
                />
                <p className="-mt-3 mb-4 text-xs text-text-secondary">
                  Human-readable identifier used in reports and integrations (e.g. ARIVOLI_STORE).
                </p>
              </>
            )}
            <FormField
              id="name"
              label="Name"
              value={form.name}
              onChange={(e) => set('name')(e.target.value)}
              error={fieldErrors.name}
              required
            />
            <FormField
              id="displayName"
              label="Display Name"
              value={form.displayName}
              onChange={(e) => set('displayName')(e.target.value)}
            />
          </CardContainer>

          <CardContainer className="mb-6">
            <h2 className="mb-4 text-lg font-semibold text-text-primary">Structure</h2>
            <div className="mb-4">
              <label htmlFor="type" className="mb-1.5 block text-sm font-medium">
                Organization Type
              </label>
              <select
                id="type"
                value={form.type}
                onChange={(e) => set('type')(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              >
                {ORGANIZATION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {labelEnum(t)}
                  </option>
                ))}
              </select>
            </div>
            <div className="mb-4">
              <label htmlFor="parentOrganizationId" className="mb-1.5 block text-sm font-medium">
                Parent Organization
              </label>
              <select
                id="parentOrganizationId"
                value={form.parentOrganizationId}
                onChange={(e) => set('parentOrganizationId')(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              >
                <option value="">None</option>
                {ctx.organizations
                  .filter((o) => o.id !== organizationId)
                  .map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.displayName || o.name}
                    </option>
                  ))}
              </select>
            </div>
          </CardContainer>

          {!isEdit && (
            <CardContainer className="mb-6">
              <h2 className="mb-4 text-lg font-semibold text-text-primary">Status</h2>
              <select
                value={form.status}
                onChange={(e) => set('status')(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </CardContainer>
          )}

          <div className="flex flex-wrap gap-3">
            <PrimaryButton
              label={saving ? 'Saving…' : 'Save'}
              type="submit"
              disabled={saving}
            />
            <button
              type="button"
              className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-text-secondary"
              onClick={() => navigate(ADMIN_ROUTES.ORGANIZATIONS)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </>
  )
}
