import { useEffect, useMemo, useRef, useState } from 'react'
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
  typeName,
  typesAtLevel,
  useTenantConfiguration,
} from '../../../features/organization/useTenantConfiguration'
import {
  createOrganizationUnit,
  getOrganizationUnit,
  listOrganizationUnits,
  updateOrganizationUnit,
} from '../../../integrations/backend/organization/organizationApi'
import type {
  OrganizationUnit,
  OrganizationUnitStatus,
} from '../../../integrations/backend/organization/organization.types'
import { BackendApiError } from '../../../integrations/backend'
import { friendlyApiError } from '../../../utils/organizationLabels'

type FormState = {
  tenantId: string
  organizationId: string
  parentUnitId: string
  unitCode: string
  name: string
  /** Empty until chosen; the tenant's first unit type is used by default. */
  type: string
  status: OrganizationUnitStatus
}

const emptyForm: FormState = {
  tenantId: '',
  organizationId: '',
  parentUnitId: '',
  unitCode: '',
  name: '',
  type: '',
  status: 'ACTIVE',
}

export function UnitFormPage() {
  const { unitId } = useParams()
  const [searchParams] = useSearchParams()
  const isEdit = Boolean(unitId)
  const navigate = useNavigate()
  const ctx = useOrganizationDefaults()
  const labels = useNodeLabels()
  const organizationWord = labels.organization.toLowerCase()
  const unitWord = labels.unit.toLowerCase()
  const [form, setForm] = useState<FormState>(emptyForm)
  const [initial, setInitial] = useState<FormState>(emptyForm)
  const [units, setUnits] = useState<OrganizationUnit[]>([])
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const allowLeaveRef = useRef(false)
  const tenantTypes = useTenantConfiguration(form.tenantId || null)
  const unitTypes = typesAtLevel(tenantTypes.configuration, 'ORGANIZATION_UNIT')
  const effectiveType = form.type || unitTypes[0]?.typeCode || ''
  const typeIsAllowed = unitTypes.some((t) => t.typeCode === form.type)

  const isDirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(initial), [form, initial])
  useBlocker(({ currentLocation, nextLocation }) => {
    if (allowLeaveRef.current) return false
    if (!isDirty || currentLocation.pathname === nextLocation.pathname) return false
    return !window.confirm('You have unsaved changes. Leave this page?')
  })

  const resolveTenantId = (organizationId: string, fallback = ''): string => {
    const fromOrg =
      ctx.organizations.find((o) => o.id === organizationId)?.tenantId ||
      (ctx.organization?.id === organizationId ? ctx.organization.tenantId : undefined)
    return fromOrg || ctx.tenant?.id || fallback
  }

  useEffect(() => {
    if (isEdit) return
    const orgFromQuery = searchParams.get('organizationId')
    const parentFromQuery = searchParams.get('parentUnitId')

    setForm((prev) => {
      const organizationId =
        prev.organizationId || orgFromQuery || ctx.organization?.id || ''
      const tenantId = prev.tenantId || resolveTenantId(organizationId, ctx.tenant?.id ?? '')
      const parentUnitId = prev.parentUnitId || parentFromQuery || ''

      if (
        organizationId === prev.organizationId &&
        tenantId === prev.tenantId &&
        parentUnitId === prev.parentUnitId
      ) {
        return prev
      }

      const next = {
        ...prev,
        tenantId,
        organizationId,
        parentUnitId,
      }
      setInitial((currentInitial) =>
        JSON.stringify(currentInitial) === JSON.stringify(emptyForm) ? next : currentInitial,
      )
      return next
    })
    // resolveTenantId depends on ctx; include the inputs it reads
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sync defaults when context/query settles
  }, [ctx.tenant, ctx.organization, ctx.organizations, isEdit, searchParams])

  useEffect(() => {
    if (!form.organizationId) {
      setUnits([])
      return
    }
    void listOrganizationUnits({ organizationId: form.organizationId, page: 0, size: 200 })
      .then((page) => setUnits(page.items ?? []))
      .catch(() => setUnits([]))
  }, [form.organizationId])

  useEffect(() => {
    if (!unitId) return
    setLoading(true)
    void getOrganizationUnit(unitId)
      .then((unit) => {
        const next: FormState = {
          tenantId: unit.tenantId,
          organizationId: unit.organizationId,
          parentUnitId: unit.parentUnitId ?? '',
          unitCode: unit.unitCode,
          name: unit.name,
          type: unit.type,
          status: unit.status,
        }
        setForm(next)
        setInitial(next)
      })
      .catch((err) => {
        setError(
          err instanceof BackendApiError
            ? friendlyApiError(err.message, err.status)
            : `Unable to load ${unitWord}.`,
        )
      })
      .finally(() => setLoading(false))
  }, [unitId, unitWord])

  const validate = (state: FormState) => {
    const next: Partial<Record<keyof FormState, string>> = {}
    if (!state.tenantId) next.tenantId = `Tenant is required. Select a ${organizationWord} that belongs to a tenant.`
    if (!state.organizationId) next.organizationId = `${labels.organization} is required.`
    if (!isEdit && !state.unitCode.trim()) next.unitCode = 'Code is required.'
    if (!state.name.trim()) next.name = 'Name is required.'
    if (!effectiveType) next.type = 'Type is required.'
    if (state.parentUnitId && state.parentUnitId === unitId) {
      next.parentUnitId = `A ${unitWord} cannot be its own parent.`
    }
    setFieldErrors(next)
    if (Object.keys(next).length > 0) {
      setError(Object.values(next)[0] ?? 'Please fix the highlighted fields.')
      return false
    }
    return true
  }

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (saving) return

    const tenantId = form.tenantId || resolveTenantId(form.organizationId)
    const payloadForm = tenantId === form.tenantId ? form : { ...form, tenantId }
    if (tenantId !== form.tenantId) {
      setForm(payloadForm)
    }

    if (!validate(payloadForm)) return

    setSaving(true)
    setError('')
    try {
      if (isEdit && unitId) {
        await updateOrganizationUnit(unitId, {
          name: payloadForm.name.trim(),
          type: effectiveType,
          parentUnitId: payloadForm.parentUnitId || null,
        })
        allowLeaveRef.current = true
        setInitial(payloadForm)
        navigate(ADMIN_ROUTES.unitDetail(unitId))
      } else {
        const created = await createOrganizationUnit({
          tenantId: payloadForm.tenantId,
          organizationId: payloadForm.organizationId,
          parentUnitId: payloadForm.parentUnitId || undefined,
          unitCode: payloadForm.unitCode.trim(),
          name: payloadForm.name.trim(),
          type: effectiveType,
          status: payloadForm.status,
        })
        allowLeaveRef.current = true
        setInitial(payloadForm)
        navigate(ADMIN_ROUTES.unitDetail(created.id))
      }
    } catch (err) {
      setError(
        err instanceof BackendApiError
          ? friendlyApiError(err.message, err.status)
          : `Unable to save ${unitWord}.`,
      )
    } finally {
      setSaving(false)
    }
  }

  const set = (key: keyof FormState) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  return (
    <>
      <PageSeo page={isEdit ? 'adminUnitEdit' : 'adminUnitNew'} />
      <AdminPageHeader
        title={`${isEdit ? 'Edit' : 'Add'} ${labels.unit}`}
        description={`Create or update a ${unitWord} inside a ${organizationWord}.`}
        breadcrumbs={[
          { label: 'Admin', to: ADMIN_ROUTES.ROOT },
          { label: labels.area, to: ADMIN_ROUTES.ORGANIZATION },
          { label: labels.units, to: ADMIN_ROUTES.UNITS },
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
            {!isEdit && (
              <>
                <div className="mb-4">
                  <label htmlFor="organizationId" className="mb-1.5 block text-sm font-medium">
                    {labels.organization}
                  </label>
                  <select
                    id="organizationId"
                    value={form.organizationId}
                    onChange={(e) => {
                      const organizationId = e.target.value
                      setForm((prev) => ({
                        ...prev,
                        organizationId,
                        tenantId: resolveTenantId(organizationId, prev.tenantId),
                        parentUnitId: '',
                      }))
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                  >
                    <option value="">Select {organizationWord}</option>
                    {ctx.organizations.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.displayName || o.name}
                      </option>
                    ))}
                  </select>
                  {(fieldErrors.organizationId || fieldErrors.tenantId) && (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldErrors.organizationId || fieldErrors.tenantId}
                    </p>
                  )}
                </div>
                <FormField
                  id="unitCode"
                  label="Code"
                  value={form.unitCode}
                  onChange={(e) => set('unitCode')(e.target.value)}
                  error={fieldErrors.unitCode}
                />
              </>
            )}
            <FormField
              id="name"
              label="Name"
              value={form.name}
              onChange={(e) => set('name')(e.target.value)}
              error={fieldErrors.name}
            />
            <div className="mb-4">
              <label htmlFor="type" className="mb-1.5 block text-sm font-medium">
                Type
              </label>
              <select
                id="type"
                value={effectiveType}
                onChange={(e) => set('type')(e.target.value)}
                disabled={unitTypes.length === 0 && !form.type}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              >
                {!effectiveType && (
                  <option value="">
                    {tenantTypes.loading ? 'Loading types…' : `No ${unitWord} types configured for this tenant`}
                  </option>
                )}
                {form.type && !typeIsAllowed && (
                  <option value={form.type}>{typeName(tenantTypes.configuration, form.type)}</option>
                )}
                {unitTypes.map((t) => (
                  <option key={t.typeCode} value={t.typeCode}>
                    {t.name}
                  </option>
                ))}
              </select>
              {(fieldErrors.type || tenantTypes.error) && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.type || tenantTypes.error}</p>
              )}
            </div>
            <div className="mb-4">
              <label htmlFor="parentUnitId" className="mb-1.5 block text-sm font-medium">
                Parent {labels.unit}
              </label>
              <select
                id="parentUnitId"
                value={form.parentUnitId}
                onChange={(e) => set('parentUnitId')(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              >
                <option value="">None (top level)</option>
                {units
                  .filter((u) => u.id !== unitId)
                  .map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.unitCode})
                    </option>
                  ))}
              </select>
              {fieldErrors.parentUnitId && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.parentUnitId}</p>
              )}
            </div>
            {!isEdit && (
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
            )}
          </CardContainer>
          <div className="relative z-10 mb-16 flex flex-wrap gap-3">
            <PrimaryButton label={saving ? 'Saving…' : 'Save'} type="submit" disabled={saving} />
            <PrimaryButton
              label="Cancel"
              variant="secondary"
              onClick={() => navigate(ADMIN_ROUTES.UNITS)}
            />
          </div>
        </form>
      )}
    </>
  )
}
