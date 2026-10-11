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
import { useNodeTypeCatalog } from '../../../features/organization/useNodeTypeCatalog'
import {
  createTenant,
  getTenant,
  updateTenant,
} from '../../../integrations/backend/organization/organizationApi'
import type { TenantStatus } from '../../../integrations/backend/organization/organization.types'
import { BackendApiError } from '../../../integrations/backend'
import { friendlyApiError } from '../../../utils/organizationLabels'

type FormState = {
  tenantCode: string
  name: string
  displayName: string
  status: TenantStatus
  /** Empty until chosen; the first business domain is used by default. */
  businessDomainCode: string
  timezone: string
  defaultLocale: string
}

const emptyForm: FormState = {
  tenantCode: '',
  name: '',
  displayName: '',
  status: 'ACTIVE',
  businessDomainCode: '',
  timezone: 'Asia/Kolkata',
  defaultLocale: 'en-IN',
}

export function TenantFormPage() {
  const { tenantId } = useParams()
  const isEdit = Boolean(tenantId)
  const navigate = useNavigate()
  const [form, setForm] = useState<FormState>(emptyForm)
  const [initial, setInitial] = useState<FormState>(emptyForm)
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const catalog = useNodeTypeCatalog()
  const effectiveDomain = form.businessDomainCode || catalog.domains[0]?.code || ''

  const isDirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(initial), [form, initial])
  useBlocker(({ currentLocation, nextLocation }) => {
    if (!isDirty || currentLocation.pathname === nextLocation.pathname) return false
    return !window.confirm('You have unsaved changes. Leave this page?')
  })

  useEffect(() => {
    if (!tenantId) return
    setLoading(true)
    void getTenant(tenantId)
      .then((tenant) => {
        const next: FormState = {
          tenantCode: tenant.tenantCode,
          name: tenant.name,
          displayName: tenant.displayName ?? '',
          status: tenant.status,
          businessDomainCode: tenant.businessDomainCode ?? '',
          timezone: tenant.timezone ?? '',
          defaultLocale: tenant.defaultLocale ?? '',
        }
        setForm(next)
        setInitial(next)
      })
      .catch((err) => {
        setError(
          err instanceof BackendApiError
            ? friendlyApiError(err.message, err.status)
            : 'Unable to load tenant.',
        )
      })
      .finally(() => setLoading(false))
  }, [tenantId])

  const validate = () => {
    const next: Partial<Record<keyof FormState, string>> = {}
    if (!isEdit && !form.tenantCode.trim()) next.tenantCode = 'Tenant code is required.'
    if (!form.name.trim()) next.name = 'Name is required.'
    setFieldErrors(next)
    return Object.keys(next).length === 0
  }

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!validate() || saving) return
    setSaving(true)
    setError('')
    try {
      if (isEdit && tenantId) {
        await updateTenant(tenantId, {
          name: form.name.trim(),
          displayName: form.displayName.trim() || undefined,
          timezone: form.timezone.trim() || undefined,
          defaultLocale: form.defaultLocale.trim() || undefined,
        })
        setInitial(form)
        navigate(ADMIN_ROUTES.tenantDetail(tenantId))
      } else {
        const created = await createTenant({
          tenantCode: form.tenantCode.trim(),
          name: form.name.trim(),
          displayName: form.displayName.trim() || undefined,
          status: form.status,
          businessDomainCode: effectiveDomain || undefined,
          timezone: form.timezone.trim() || undefined,
          defaultLocale: form.defaultLocale.trim() || undefined,
        })
        setInitial(form)
        navigate(ADMIN_ROUTES.tenantDetail(created.id))
      }
    } catch (err) {
      setError(
        err instanceof BackendApiError
          ? friendlyApiError(err.message, err.status)
          : 'Unable to save tenant.',
      )
    } finally {
      setSaving(false)
    }
  }

  const set = (key: keyof FormState) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  return (
    <>
      <PageSeo page={isEdit ? 'adminTenantEdit' : 'adminTenantNew'} />
      <AdminPageHeader
        title={isEdit ? 'Edit Tenant' : 'Add Tenant'}
        description="Configure the account that owns organizations and applications."
        breadcrumbs={[
          { label: 'Admin', to: ADMIN_ROUTES.ROOT },
          { label: 'Organization', to: ADMIN_ROUTES.ORGANIZATION },
          { label: 'Tenants', to: ADMIN_ROUTES.TENANTS },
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
            <h2 className="mb-4 text-lg font-semibold">Identity</h2>
            {!isEdit && (
              <FormField
                id="tenantCode"
                label="Tenant Code"
                value={form.tenantCode}
                onChange={(e) => set('tenantCode')(e.target.value)}
                error={fieldErrors.tenantCode}
                required
              />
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
            <h2 className="mb-4 text-lg font-semibold">Regional Settings</h2>
            <FormField
              id="timezone"
              label="Timezone"
              value={form.timezone}
              onChange={(e) => set('timezone')(e.target.value)}
              placeholder="Asia/Kolkata"
            />
            <FormField
              id="defaultLocale"
              label="Default Locale"
              value={form.defaultLocale}
              onChange={(e) => set('defaultLocale')(e.target.value)}
              placeholder="en-IN"
            />
          </CardContainer>

          {!isEdit && (
            <CardContainer className="mb-6">
              <h2 className="mb-4 text-lg font-semibold">Business Domain</h2>
              {catalog.error && <StatusMessage message={catalog.error} type="error" />}
              <select
                id="businessDomainCode"
                aria-label="Business domain"
                value={effectiveDomain}
                onChange={(e) => set('businessDomainCode')(e.target.value)}
                disabled={catalog.loading || catalog.domains.length === 0}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              >
                {!effectiveDomain && (
                  <option value="">{catalog.loading ? 'Loading domains…' : 'Platform default'}</option>
                )}
                {catalog.domains.map((domain) => (
                  <option key={domain.code} value={domain.code}>
                    {domain.name}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-text-secondary">
                {catalog.domains.find((d) => d.code === effectiveDomain)?.description ??
                  'Sets the starting types (for example Store and Section). You can change them on the tenant page.'}
              </p>
            </CardContainer>
          )}

          {!isEdit && (
            <CardContainer className="mb-6">
              <h2 className="mb-4 text-lg font-semibold">Status</h2>
              <select
                value={form.status}
                onChange={(e) => set('status')(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="SUSPENDED">Suspended</option>
              </select>
            </CardContainer>
          )}

          <div className="flex flex-wrap gap-3">
            <PrimaryButton label={saving ? 'Saving…' : 'Save'} type="submit" disabled={saving} />
            <PrimaryButton label="Cancel" variant="secondary" onClick={() => navigate(ADMIN_ROUTES.TENANTS)} />
          </div>
        </form>
      )}
    </>
  )
}
