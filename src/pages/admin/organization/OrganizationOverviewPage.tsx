import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AdminPageHeader } from '../../../components/admin/organization/AdminPageHeader'
import { EntityStatusBadge } from '../../../components/admin/organization/EntityStatusBadge'
import { ChooseScopePrompt } from '../../../components/admin/scope/ChooseScopePrompt'
import {
  CardContainer,
  EmptyState,
  PageSeo,
  PrimaryButton,
  StatusMessage,
} from '../../../components/common'
import { ADMIN_ROUTES } from '../../../constants/admin'
import { canOpenAdminSection, type AdminSection } from '../../../features/accessScope/adminSections'
import { useAuth } from '../../../features/auth/AuthContext'
import { canManageApplications } from '../../../features/organization/applicationAccess'
import { useNodeLabels } from '../../../features/organization/NodeLabelsContext'
import { useOrganizationDefaults } from '../../../features/organization/useOrganizationDefaults'
import { typeName, useTenantConfiguration } from '../../../features/organization/useTenantConfiguration'
import {
  listLocations,
  listOrganizationMembers,
  listOrganizationUnits,
  listTenantApplications,
} from '../../../integrations/backend/organization/organizationApi'
import { BackendApiError } from '../../../integrations/backend'
import { friendlyApiError } from '../../../utils/organizationLabels'

export function OrganizationOverviewPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const ctx = useOrganizationDefaults()
  const labels = useNodeLabels()
  const { configuration } = useTenantConfiguration(ctx.tenant?.id)
  const [counts, setCounts] = useState({
    members: 0,
    locations: 0,
    units: 0,
    apps: 0,
  })
  const [countError, setCountError] = useState('')

  const canOpen = (section: AdminSection) => canOpenAdminSection(user, section)
  const showMembers = canOpen('members')
  const showLocations = canOpen('locations')
  const showUnits = canOpen('units')
  const showApplications = canOpen('applications')

  useEffect(() => {
    if (!ctx.tenant) return
    const tenantId = ctx.tenant.id
    const organizationId = ctx.organization?.id
    const totalOf = (load: Promise<{ totalElements: number }> | null) =>
      load ? load.then((page) => page.totalElements) : Promise.resolve(0)
    void Promise.all([
      totalOf(showMembers ? listOrganizationMembers({ tenantId, organizationId, page: 0, size: 1 }) : null),
      totalOf(showLocations ? listLocations({ tenantId, organizationId, page: 0, size: 1 }) : null),
      totalOf(showUnits ? listOrganizationUnits({ tenantId, organizationId, page: 0, size: 1 }) : null),
      showApplications
        ? listTenantApplications({ tenantId, page: 0, size: 50 }).then(
            (apps) => apps.items.filter((a) => a.status === 'ENABLED').length,
          )
        : Promise.resolve(0),
    ])
      .then(([members, locations, units, apps]) => {
        setCounts({ members, locations, units, apps })
      })
      .catch((err) => {
        setCountError(
          err instanceof BackendApiError
            ? friendlyApiError(err.message, err.status)
            : 'Unable to load summary counts.',
        )
      })
  }, [ctx.tenant, ctx.organization, showMembers, showLocations, showUnits, showApplications])

  const needsOnboarding = !ctx.loading && ctx.tenants.length === 0

  return (
    <>
      <PageSeo page="adminOrganizationOverview" />
      <AdminPageHeader
        title={labels.area}
        description="Manage your structure, staff, locations, and applications."
        breadcrumbs={[
          { label: 'Admin', to: ADMIN_ROUTES.ROOT },
          { label: labels.area },
        ]}
        actions={
          !needsOnboarding ? (
            <>
              <PrimaryButton
                label={`${labels.organization} Details`}
                onClick={() => navigate(ADMIN_ROUTES.ORGANIZATION_STORE)}
              />
              {showMembers && (
                <PrimaryButton
                  label="Add Staff Member"
                  onClick={() => navigate(ADMIN_ROUTES.MEMBER_NEW)}
                />
              )}
            </>
          ) : undefined
        }
      />

      {(ctx.error || countError) && (
        <StatusMessage message={ctx.error || countError} type="error" />
      )}

      {ctx.loading && (
        <CardContainer>
          <p className="text-sm text-text-secondary">Loading overview…</p>
        </CardContainer>
      )}

      {needsOnboarding && (
        <CardContainer>
          <EmptyState
            title="Set up your store organization"
            description="Complete these steps to get your store ready for staff and locations."
          />
          <ol className="mx-auto mt-6 max-w-lg space-y-3 text-sm text-text-primary">
            <li className="rounded-lg border border-line bg-surface px-4 py-3">
              <span className="font-semibold">Step 1 — Create Tenant</span>
              <p className="mt-1 text-text-secondary">Create the account that owns this store.</p>
              <Link className="mt-2 inline-block font-semibold text-primary" to={ADMIN_ROUTES.TENANT_NEW}>
                Create Tenant →
              </Link>
            </li>
            <li className="rounded-lg border border-line bg-surface px-4 py-3">
              <span className="font-semibold">Step 2 — Create the Store</span>
              <p className="mt-1 text-text-secondary">Add the store under the tenant (an organization of type Store).</p>
            </li>
            <li className="rounded-lg border border-line bg-surface px-4 py-3">
              <span className="font-semibold">Step 3 — Add Primary Location</span>
              <p className="mt-1 text-text-secondary">Register your store or head office location.</p>
            </li>
            <li className="rounded-lg border border-line bg-surface px-4 py-3">
              <span className="font-semibold">Step 4 — Enable Ecommerce</span>
              <p className="mt-1 text-text-secondary">Turn on the ecommerce application for this tenant.</p>
            </li>
            <li className="rounded-lg border border-line bg-surface px-4 py-3">
              <span className="font-semibold">Step 5 — Add Staff / Members</span>
              <p className="mt-1 text-text-secondary">Invite administrators and staff members.</p>
            </li>
          </ol>
        </CardContainer>
      )}

      {ctx.tenantChoiceNeeded && (
        <ChooseScopePrompt
          className="mb-6"
          title="Choose a tenant"
          description={`The summary below covers one tenant. Switch to a tenant or ${labels.organization.toLowerCase()} to see its numbers.`}
        />
      )}

      {!ctx.loading && !needsOnboarding && (
        <>
          {ctx.organization && (
            <CardContainer className="mb-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                    {labels.organization}
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-text-primary">
                    {ctx.organization.displayName || ctx.organization.name}
                  </h2>
                  <p className="mt-1 text-sm text-text-secondary">
                    Code: {ctx.organization.organizationCode}
                  </p>
                </div>
                <EntityStatusBadge status={ctx.organization.status} />
              </div>
              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-text-secondary">Timezone</dt>
                  <dd className="font-medium text-text-primary">
                    {ctx.tenant?.timezone || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-text-secondary">Type</dt>
                  <dd className="font-medium text-text-primary">
                    {typeName(configuration, ctx.organization.type)}
                  </dd>
                </div>
                <div>
                  <dt className="text-text-secondary">Tenant</dt>
                  <dd className="font-medium text-text-primary">
                    {ctx.tenant?.displayName || ctx.tenant?.name || '—'}
                  </dd>
                </div>
              </dl>
            </CardContainer>
          )}

          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {(
              [
                { label: labels.organizations, value: ctx.organizations.length, to: ADMIN_ROUTES.ORGANIZATIONS, section: 'organizations' },
                { label: 'Active Members', value: counts.members, to: ADMIN_ROUTES.MEMBERS, section: 'members' },
                { label: 'Locations', value: counts.locations, to: ADMIN_ROUTES.LOCATIONS, section: 'locations' },
                { label: labels.units, value: counts.units, to: ADMIN_ROUTES.UNITS, section: 'units' },
                { label: 'Enabled Applications', value: counts.apps, to: ADMIN_ROUTES.APPLICATIONS, section: 'applications' },
              ] satisfies { label: string; value: number; to: string; section: AdminSection }[]
            )
              .filter((card) => canOpen(card.section))
              .map((card) => (
              <Link key={card.label} to={card.to} className="block">
                <CardContainer className="h-full transition hover:border-primary/40">
                  <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                    {card.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-text-primary">{card.value}</p>
                </CardContainer>
              </Link>
            ))}
          </div>

          <CardContainer>
            <h2 className="text-lg font-semibold text-text-primary">Quick actions</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {showLocations && (
                <PrimaryButton
                  label="Add Location"
                  onClick={() => navigate(ADMIN_ROUTES.LOCATION_NEW)}
                />
              )}
              {showUnits && (
                <PrimaryButton
                  label={`Add ${labels.unit}`}
                  onClick={() => navigate(ADMIN_ROUTES.UNIT_NEW)}
                />
              )}
              {canManageApplications(user) && (
                <PrimaryButton
                  label="Manage Applications"
                  onClick={() => navigate(ADMIN_ROUTES.APPLICATIONS)}
                />
              )}
            </div>
          </CardContainer>
        </>
      )}
    </>
  )
}
