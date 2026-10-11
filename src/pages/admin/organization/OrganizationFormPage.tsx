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
import { useAuth } from '../../../features/auth/AuthContext'
import { canCreateOrganization } from '../../../features/organization/organizationAccess'
import { useNodeLabels } from '../../../features/organization/NodeLabelsContext'
import { useOrganizationDefaults } from '../../../features/organization/useOrganizationDefaults'
import {
  typeName,
  typesAtLevel,
  useTenantConfiguration,
} from '../../../features/organization/useTenantConfiguration'
import {
  createOrganization,
  getOrganization,
  updateOrganization,
} from '../../../integrations/backend/organization/organizationApi'
import type { OrganizationStatus } from '../../../integrations/backend/organization/organization.types'
import { BackendApiError } from '../../../integrations/backend'
import { friendlyApiError } from '../../../utils/organizationLabels'

type FormState = {
  tenantId: string
  organizationCode: string
  name: string
  displayName: string
  /** Empty until chosen; the tenant's first organization type is used by default. */
  type: string
  status: OrganizationStatus
}

const emptyForm: FormState = {
  tenantId: '',
  organizationCode: '',
  name: '',
  displayName: '',
  type: '',
  status: 'ACTIVE',
}

export function OrganizationFormPage() {
  const { organizationId } = useParams()
  const isEdit = Boolean(organizationId)
  const navigate = useNavigate()
  const { user } = useAuth()
  const ctx = useOrganizationDefaults()
  const labels = useNodeLabels()
  const organizationWord = labels.organization.toLowerCase()
  const [form, setForm] = useState<FormState>(emptyForm)
  const [initial, setInitial] = useState<FormState>(emptyForm)
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const tenantTypes = useTenantConfiguration(form.tenantId || null)
  const organizationTypes = typesAtLevel(tenantTypes.configuration, 'ORGANIZATION')
  const effectiveType = form.type || organizationTypes[0]?.typeCode || ''
  const typeIsAllowed = organizationTypes.some((t) => t.typeCode === form.type)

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
        }
        setForm(next)
        setInitial(next)
      })
      .catch((err) => {
        setError(
          err instanceof BackendApiError
            ? friendlyApiError(err.message, err.status)
            : `Unable to load ${organizationWord}.`,
        )
      })
      .finally(() => setLoading(false))
  }, [organizationId, organizationWord])

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {}
    if (!form.tenantId) next.tenantId = 'Tenant is required.'
    if (!isEdit && !form.organizationCode.trim()) next.organizationCode = 'Code is required.'
    if (!form.name.trim()) next.name = 'Name is required.'
    if (!effectiveType) next.type = 'Type is required.'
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
          type: effectiveType,
        })
        setInitial(form)
        navigate(ADMIN_ROUTES.organizationDetail(organizationId))
      } else {
        const created = await createOrganization({
          tenantId: form.tenantId,
          organizationCode: form.organizationCode.trim(),
          name: form.name.trim(),
          displayName: form.displayName.trim() || undefined,
          type: effectiveType,
          status: form.status,
        })
        setInitial(form)
        navigate(ADMIN_ROUTES.organizationDetail(created.id))
      }
    } catch (err) {
      setError(
        err instanceof BackendApiError
          ? friendlyApiError(err.message, err.status)
          : `Unable to save ${organizationWord}.`,
      )
    } finally {
      setSaving(false)
    }
  }

  const set =
    (key: keyof FormState) =>
    (value: string) =>
      setForm((prev) => ({ ...prev, [key]: value }))

  const changeTenant = (tenantId: string) => setForm((prev) => ({ ...prev, tenantId, type: '' }))

  if (!isEdit && !canCreateOrganization(user)) {
    return (
      <>
        <PageSeo page="adminOrganizationNew" />
        <StatusMessage
          message={`Only tenant administrators can add ${labels.organizations.toLowerCase()}.`}
          type="error"
        />
      </>
    )
  }

  return (
    <>
      <PageSeo page={isEdit ? 'adminOrganizationEdit' : 'adminOrganizationNew'} />
      <AdminPageHeader
        title={`${isEdit ? 'Edit' : 'Add'} ${labels.organization}`}
        description={`Define the ${organizationWord} and its type for this tenant.`}
        breadcrumbs={[
          { label: 'Admin', to: ADMIN_ROUTES.ROOT },
          { label: labels.area, to: ADMIN_ROUTES.ORGANIZATION },
          { label: labels.organizations, to: ADMIN_ROUTES.ORGANIZATIONS },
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
                    onChange={(e) => changeTenant(e.target.value)}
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
                  label="Code"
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
            <h2 className="mb-4 text-lg font-semibold text-text-primary">Type</h2>
            {tenantTypes.error && <StatusMessage message={tenantTypes.error} type="error" />}
            {tenantTypes.loading && <p className="text-sm text-text-secondary">Loading types…</p>}
            {form.tenantId && !tenantTypes.loading && !tenantTypes.error && organizationTypes.length === 0 && (
              <StatusMessage
                message={`This tenant has no ${organizationWord} types yet. A platform admin sets them from the tenant's business domain.`}
                type="error"
              />
            )}
            {organizationTypes.length > 0 && (
              <div className="mb-4">
                <label htmlFor="type" className="mb-1.5 block text-sm font-medium">
                  Type
                </label>
                <select
                  id="type"
                  value={effectiveType}
                  onChange={(e) => set('type')(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                >
                  {form.type && !typeIsAllowed && (
                    <option value={form.type}>{typeName(tenantTypes.configuration, form.type)}</option>
                  )}
                  {organizationTypes.map((t) => (
                    <option key={t.typeCode} value={t.typeCode}>
                      {t.name}
                    </option>
                  ))}
                </select>
                {fieldErrors.type && <p className="mt-1 text-xs text-red-600">{fieldErrors.type}</p>}
              </div>
            )}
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
