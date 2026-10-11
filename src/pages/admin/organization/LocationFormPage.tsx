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
  createLocation,
  getLocation,
  updateLocation,
} from '../../../integrations/backend/organization/organizationApi'
import type {
  LocationStatus,
  LocationType,
} from '../../../integrations/backend/organization/organization.types'
import { BackendApiError } from '../../../integrations/backend'
import { friendlyApiError, labelEnum, LOCATION_TYPES } from '../../../utils/organizationLabels'

type FormState = {
  tenantId: string
  organizationId: string
  locationCode: string
  name: string
  type: LocationType
  status: LocationStatus
  addressLine1: string
  addressLine2: string
  city: string
  state: string
  postalCode: string
  countryCode: string
  timezone: string
}

const emptyForm: FormState = {
  tenantId: '',
  organizationId: '',
  locationCode: '',
  name: '',
  type: 'STORE',
  status: 'ACTIVE',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  postalCode: '',
  countryCode: 'IN',
  timezone: 'Asia/Kolkata',
}

export function LocationFormPage() {
  const { locationId } = useParams()
  const [searchParams] = useSearchParams()
  const isEdit = Boolean(locationId)
  const navigate = useNavigate()
  const ctx = useOrganizationDefaults()
  const labels = useNodeLabels()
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
    if (isEdit) return
    const orgFromQuery = searchParams.get('organizationId')
    setForm((prev) => {
      if (prev.tenantId && prev.organizationId) return prev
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
    if (!locationId) return
    setLoading(true)
    void getLocation(locationId)
      .then((loc) => {
        const next: FormState = {
          tenantId: loc.tenantId,
          organizationId: loc.organizationId,
          locationCode: loc.locationCode,
          name: loc.name,
          type: loc.type,
          status: loc.status,
          addressLine1: loc.addressLine1 ?? '',
          addressLine2: loc.addressLine2 ?? '',
          city: loc.city ?? '',
          state: loc.state ?? '',
          postalCode: loc.postalCode ?? '',
          countryCode: loc.countryCode ?? '',
          timezone: loc.timezone ?? '',
        }
        setForm(next)
        setInitial(next)
      })
      .catch((err) => {
        setError(
          err instanceof BackendApiError
            ? friendlyApiError(err.message, err.status)
            : 'Unable to load location.',
        )
      })
      .finally(() => setLoading(false))
  }, [locationId])

  const validate = () => {
    const next: Partial<Record<keyof FormState, string>> = {}
    if (!form.tenantId) next.tenantId = 'Tenant is required.'
    if (!form.organizationId) next.organizationId = `${labels.organization} is required.`
    if (!isEdit && !form.locationCode.trim()) next.locationCode = 'Location code is required.'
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
      if (isEdit && locationId) {
        await updateLocation(locationId, {
          name: form.name.trim(),
          type: form.type,
          addressLine1: form.addressLine1.trim() || undefined,
          addressLine2: form.addressLine2.trim() || undefined,
          city: form.city.trim() || undefined,
          state: form.state.trim() || undefined,
          postalCode: form.postalCode.trim() || undefined,
          countryCode: form.countryCode.trim() || undefined,
          timezone: form.timezone.trim() || undefined,
          status: form.status,
        })
        setInitial(form)
        navigate(ADMIN_ROUTES.locationDetail(locationId))
      } else {
        const created = await createLocation({
          tenantId: form.tenantId,
          organizationId: form.organizationId,
          locationCode: form.locationCode.trim(),
          name: form.name.trim(),
          type: form.type,
          status: form.status,
          addressLine1: form.addressLine1.trim() || undefined,
          addressLine2: form.addressLine2.trim() || undefined,
          city: form.city.trim() || undefined,
          state: form.state.trim() || undefined,
          postalCode: form.postalCode.trim() || undefined,
          countryCode: form.countryCode.trim() || undefined,
          timezone: form.timezone.trim() || undefined,
        })
        setInitial(form)
        navigate(ADMIN_ROUTES.locationDetail(created.id))
      }
    } catch (err) {
      setError(
        err instanceof BackendApiError
          ? friendlyApiError(err.message, err.status)
          : 'Unable to save location.',
      )
    } finally {
      setSaving(false)
    }
  }

  const set = (key: keyof FormState) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  return (
    <>
      <PageSeo page={isEdit ? 'adminLocationEdit' : 'adminLocationNew'} />
      <AdminPageHeader
        title={isEdit ? 'Edit Location' : 'Add Location'}
        description="Register a store, warehouse, branch, or office location."
        breadcrumbs={[
          { label: 'Admin', to: ADMIN_ROUTES.ROOT },
          { label: labels.area, to: ADMIN_ROUTES.ORGANIZATION },
          { label: 'Locations', to: ADMIN_ROUTES.LOCATIONS },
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
            <h2 className="mb-4 text-lg font-semibold">Basic Information</h2>
            {!isEdit && (
              <>
                {!ctx.isSingleStore && (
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
                )}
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
                <FormField
                  id="locationCode"
                  label="Location Code"
                  value={form.locationCode}
                  onChange={(e) => set('locationCode')(e.target.value)}
                  error={fieldErrors.locationCode}
                  required
                />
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
            <div className="mb-4">
              <label htmlFor="type" className="mb-1.5 block text-sm font-medium">
                Type
              </label>
              <select
                id="type"
                value={form.type}
                onChange={(e) => set('type')(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              >
                {LOCATION_TYPES.map((t) => (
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
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
          </CardContainer>

          <CardContainer className="mb-6">
            <h2 className="mb-4 text-lg font-semibold">Address</h2>
            <FormField id="addressLine1" label="Address Line 1" value={form.addressLine1} onChange={(e) => set('addressLine1')(e.target.value)} />
            <FormField id="addressLine2" label="Address Line 2" value={form.addressLine2} onChange={(e) => set('addressLine2')(e.target.value)} />
            <FormField id="city" label="City" value={form.city} onChange={(e) => set('city')(e.target.value)} />
            <FormField id="state" label="State" value={form.state} onChange={(e) => set('state')(e.target.value)} />
            <FormField id="postalCode" label="Postal Code" value={form.postalCode} onChange={(e) => set('postalCode')(e.target.value)} />
            <FormField id="countryCode" label="Country Code" value={form.countryCode} onChange={(e) => set('countryCode')(e.target.value)} placeholder="IN" />
          </CardContainer>

          <CardContainer className="mb-6">
            <h2 className="mb-4 text-lg font-semibold">Regional Settings</h2>
            <FormField id="timezone" label="Timezone" value={form.timezone} onChange={(e) => set('timezone')(e.target.value)} placeholder="Asia/Kolkata" />
          </CardContainer>

          <div className="flex flex-wrap gap-3">
            <PrimaryButton label={saving ? 'Saving…' : 'Save'} type="submit" disabled={saving} />
            <PrimaryButton label="Cancel" variant="secondary" onClick={() => navigate(ADMIN_ROUTES.LOCATIONS)} />
          </div>
        </form>
      )}
    </>
  )
}
