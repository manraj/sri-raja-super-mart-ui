import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AdminPageHeader } from '../../../components/admin/organization/AdminPageHeader'
import { EntityStatusBadge } from '../../../components/admin/organization/EntityStatusBadge'
import { TenantApplicationsPanel } from '../../../components/admin/organization/TenantApplicationsPanel'
import { TenantTypesPanel } from '../../../components/admin/organization/TenantTypesPanel'
import {
  CardContainer,
  PageSeo,
  PrimaryButton,
  StatusMessage,
} from '../../../components/common'
import { ADMIN_ROUTES } from '../../../constants/admin'
import { useAuth } from '../../../features/auth/AuthContext'
import { canManageApplications } from '../../../features/organization/applicationAccess'
import { buildNodeLabels } from '../../../features/organization/nodeLabels'
import { canCreateOrganization, canEditTenantTypes } from '../../../features/organization/organizationAccess'
import { useTenantConfiguration } from '../../../features/organization/useTenantConfiguration'
import {
  getTenant,
  listLocations,
  listOrganizationMembers,
  listOrganizationsByTenant,
} from '../../../integrations/backend/organization/organizationApi'
import type { Tenant } from '../../../integrations/backend/organization/organization.types'
import { BackendApiError } from '../../../integrations/backend'
import { formatDateTime } from '../../../utils/formatDate'
import { friendlyApiError } from '../../../utils/organizationLabels'

export function TenantDetailPage() {
  const { tenantId } = useParams()
  const navigate = useNavigate()
  const [tenant, setTenant] = useState<Tenant | null>(null)
  const { user } = useAuth()
  const [counts, setCounts] = useState({
    organizations: 0,
    members: 0,
    locations: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { configuration } = useTenantConfiguration(tenantId)
  const labels = buildNodeLabels(configuration, false)

  useEffect(() => {
    if (!tenantId) return
    setLoading(true)
    void Promise.all([
      getTenant(tenantId),
      listOrganizationsByTenant(tenantId),
      listOrganizationMembers({ tenantId, page: 0, size: 1 }),
      listLocations({ tenantId, page: 0, size: 1 }),
    ])
      .then(([t, orgs, members, locations]) => {
        setTenant(t)
        setCounts({
          organizations: orgs.length,
          members: members.totalElements,
          locations: locations.totalElements,
        })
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

  return (
    <>
      <PageSeo page="adminTenantDetail" />
      <AdminPageHeader
        title={tenant ? tenant.displayName || tenant.name : 'Tenant'}
        description="Tenant account details and related summaries."
        breadcrumbs={[
          { label: 'Admin', to: ADMIN_ROUTES.ROOT },
          { label: 'Organization', to: ADMIN_ROUTES.ORGANIZATION },
          { label: 'Tenants', to: ADMIN_ROUTES.TENANTS },
          { label: tenant ? tenant.displayName || tenant.name : 'Details' },
        ]}
        actions={
          tenant ? (
            <>
              <PrimaryButton
                label="Edit Tenant"
                onClick={() => navigate(ADMIN_ROUTES.tenantEdit(tenant.id))}
              />
              {canCreateOrganization(user) && (
                <PrimaryButton
                  label={`Add ${labels.organization}`}
                  variant="secondary"
                  onClick={() => navigate(ADMIN_ROUTES.ORGANIZATION_NEW)}
                />
              )}
            </>
          ) : undefined
        }
      />

      {error && <StatusMessage message={error} type="error" />}
      {loading && (
        <CardContainer>
          <p className="text-sm text-text-secondary">Loading…</p>
        </CardContainer>
      )}

      {!loading && tenant && (
        <>
          <CardContainer className="mb-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">{tenant.displayName || tenant.name}</h2>
                <p className="mt-1 text-sm text-text-secondary">Code: {tenant.tenantCode}</p>
              </div>
              <EntityStatusBadge status={tenant.status} />
            </div>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <dt className="text-text-secondary">Timezone</dt>
                <dd className="font-medium">{tenant.timezone || '—'}</dd>
              </div>
              <div>
                <dt className="text-text-secondary">Locale</dt>
                <dd className="font-medium">{tenant.defaultLocale || '—'}</dd>
              </div>
              <div>
                <dt className="text-text-secondary">Created</dt>
                <dd className="font-medium">{formatDateTime(tenant.createdDate)}</dd>
              </div>
              <div>
                <dt className="text-text-secondary">Updated</dt>
                <dd className="font-medium">{formatDateTime(tenant.updatedDate)}</dd>
              </div>
            </dl>
          </CardContainer>

          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { label: labels.organizations, value: counts.organizations },
              { label: 'Members', value: counts.members },
              { label: 'Locations', value: counts.locations },
            ].map((card) => (
              <CardContainer key={card.label}>
                <p className="text-xs font-semibold uppercase text-text-secondary">{card.label}</p>
                <p className="mt-2 text-2xl font-bold">{card.value}</p>
              </CardContainer>
            ))}
          </div>

          <section className="mt-8">
            <h2 className="mb-4 text-lg font-semibold text-text-primary">Business Domain &amp; Types</h2>
            <TenantTypesPanel tenantId={tenant.id} canEdit={canEditTenantTypes(user)} />
          </section>

          <section className="mt-8">
            <h2 className="mb-4 text-lg font-semibold text-text-primary">Applications</h2>
            <TenantApplicationsPanel tenantId={tenant.id} canManage={canManageApplications(user)} />
          </section>
        </>
      )}
    </>
  )
}
