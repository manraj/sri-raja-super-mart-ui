import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AdminPageHeader } from '../../../components/admin/organization/AdminPageHeader'
import { EntityStatusBadge } from '../../../components/admin/organization/EntityStatusBadge'
import { StorePicker } from '../../../components/admin/store/StorePicker'
import {
  CardContainer,
  EmptyState,
  PageSeo,
  PrimaryButton,
  StatusMessage,
} from '../../../components/common'
import { ADMIN_ROUTES } from '../../../constants/admin'
import { useAuth } from '../../../features/auth/AuthContext'
import { useNodeLabels } from '../../../features/organization/NodeLabelsContext'
import { canCreateOrganization } from '../../../features/organization/organizationAccess'
import { useOrganizationDefaults } from '../../../features/organization/useOrganizationDefaults'
import {
  listApplicationsByTenant,
  listLocationsByOrganization,
  listMembersByOrganization,
  listUnitsByOrganization,
} from '../../../integrations/backend/organization/organizationApi'
import type {
  Location,
  TenantApplication,
} from '../../../integrations/backend/organization/organization.types'
import { BackendApiError } from '../../../integrations/backend'
import { APPLICATION_META, friendlyApiError, labelEnum } from '../../../utils/organizationLabels'

export function StoreDetailsPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const ctx = useOrganizationDefaults()
  const labels = useNodeLabels()
  const detailsTitle = `${labels.organization} Details`
  const breadcrumbs = [
    { label: 'Admin', to: ADMIN_ROUTES.ROOT },
    { label: labels.area, to: ADMIN_ROUTES.ORGANIZATION },
    { label: 'Details' },
  ]
  const [primaryLocation, setPrimaryLocation] = useState<Location | null>(null)
  const [counts, setCounts] = useState({ units: 0, members: 0, locations: 0 })
  const [apps, setApps] = useState<TenantApplication[]>([])
  const [error, setError] = useState('')
  const [loadingExtras, setLoadingExtras] = useState(false)

  useEffect(() => {
    if (!ctx.organization || !ctx.tenant) return
    setLoadingExtras(true)
    void Promise.all([
      listLocationsByOrganization(ctx.organization.id),
      listUnitsByOrganization(ctx.organization.id),
      listMembersByOrganization(ctx.organization.id),
      listApplicationsByTenant(ctx.tenant.id),
    ])
      .then(([locations, units, members, applications]) => {
        const preferred =
          locations.find((l) => l.type === 'STORE' && l.status === 'ACTIVE') ||
          locations.find((l) => l.type === 'HEAD_OFFICE') ||
          locations[0] ||
          null
        setPrimaryLocation(preferred)
        setCounts({
          units: units.length,
          members: members.length,
          locations: locations.length,
        })
        setApps(applications)
      })
      .catch((err) => {
        setError(
          err instanceof BackendApiError
            ? friendlyApiError(err.message, err.status)
            : 'Unable to load details.',
        )
      })
      .finally(() => setLoadingExtras(false))
  }, [ctx.organization, ctx.tenant])

  if (ctx.loading) {
    return (
      <>
        <PageSeo page="adminStore" />
        <CardContainer>
          <p className="text-sm text-text-secondary">Loading details…</p>
        </CardContainer>
      </>
    )
  }

  if (!ctx.organization) {
    return (
      <>
        <PageSeo page="adminStore" />
        <AdminPageHeader
          title={detailsTitle}
          description={`Simplified view of the ${labels.organization.toLowerCase()} you work in.`}
          breadcrumbs={breadcrumbs}
        />
        {ctx.organizationChoiceNeeded ? (
          <StorePicker description={`Details belong to one ${labels.organization.toLowerCase()}.`} />
        ) : (
          <CardContainer>
            <EmptyState
              title={`No ${labels.organization.toLowerCase()} yet`}
              description={`Create a tenant and a ${labels.organization.toLowerCase()} first, then return here for day-to-day administration.`}
            />
            <div className="mt-4 flex justify-center gap-3">
              <PrimaryButton label="Create Tenant" onClick={() => navigate(ADMIN_ROUTES.TENANT_NEW)} />
              {canCreateOrganization(user) && (
                <PrimaryButton
                  label={`Add ${labels.organization}`}
                  variant="secondary"
                  onClick={() => navigate(ADMIN_ROUTES.ORGANIZATION_NEW)}
                />
              )}
            </div>
          </CardContainer>
        )}
      </>
    )
  }

  const org = ctx.organization

  return (
    <>
      <PageSeo page="adminStore" />
      <AdminPageHeader
        title={detailsTitle}
        description={`Day-to-day administration for your ${labels.organization.toLowerCase()}.`}
        breadcrumbs={breadcrumbs}
        actions={
          <>
            <PrimaryButton
              label={`Edit ${labels.organization}`}
              onClick={() => navigate(ADMIN_ROUTES.organizationEdit(org.id))}
            />
            <PrimaryButton
              label="Manage Locations"
              variant="secondary"
              onClick={() => navigate(ADMIN_ROUTES.LOCATIONS)}
            />
            <PrimaryButton
              label="Manage Staff"
              variant="secondary"
              onClick={() => navigate(ADMIN_ROUTES.MEMBERS)}
            />
            <PrimaryButton
              label="Manage Structure"
              variant="secondary"
              onClick={() => navigate(ADMIN_ROUTES.UNITS)}
            />
          </>
        }
      />

      {error && <StatusMessage message={error} type="error" />}

      <CardContainer className="mb-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
              {labels.organization} Information
            </p>
            <h2 className="mt-1 text-xl font-bold text-text-primary">
              {org.displayName || org.name}
            </h2>
            <p className="mt-1 text-sm text-text-secondary">Code: {org.organizationCode}</p>
          </div>
          <EntityStatusBadge status={org.status} />
        </div>
      </CardContainer>

      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <CardContainer>
          <h3 className="text-lg font-semibold">Primary Location</h3>
          {loadingExtras && <p className="mt-2 text-sm text-text-secondary">Loading…</p>}
          {!loadingExtras && !primaryLocation && (
            <p className="mt-2 text-sm text-text-secondary">No location configured yet.</p>
          )}
          {primaryLocation && (
            <div className="mt-3 text-sm">
              <p className="font-medium">{primaryLocation.name}</p>
              <p className="text-text-secondary">
                {labelEnum(primaryLocation.type)}
                {primaryLocation.city ? ` · ${primaryLocation.city}` : ''}
              </p>
              <p className="mt-1 text-text-secondary">
                Timezone: {primaryLocation.timezone || ctx.tenant?.timezone || '—'}
              </p>
            </div>
          )}
        </CardContainer>

        <CardContainer>
          <h3 className="text-lg font-semibold">Structure</h3>
          <p className="mt-2 text-3xl font-bold">{counts.units}</p>
          <p className="text-sm text-text-secondary">{labels.units.toLowerCase()}</p>
        </CardContainer>

        <CardContainer>
          <h3 className="text-lg font-semibold">Staff Summary</h3>
          <p className="mt-2 text-3xl font-bold">{counts.members}</p>
          <p className="text-sm text-text-secondary">members</p>
          <p className="mt-2 text-sm text-text-secondary">{counts.locations} locations</p>
        </CardContainer>

        <CardContainer>
          <h3 className="text-lg font-semibold">Applications</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {(['ECOMMERCE', 'EDUCATION', 'RECRUITMENT'] as const).map((code) => {
              const app = apps.find((a) => a.applicationCode === code)
              return (
                <li key={code} className="flex items-center justify-between gap-2">
                  <span>{APPLICATION_META[code].name}</span>
                  <EntityStatusBadge status={app?.status === 'ENABLED' ? 'ENABLED' : 'DISABLED'} />
                </li>
              )
            })}
          </ul>
        </CardContainer>
      </div>
    </>
  )
}
