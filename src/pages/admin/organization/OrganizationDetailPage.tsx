import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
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
import { typeName, useTenantConfiguration } from '../../../features/organization/useTenantConfiguration'
import {
  getOrganization,
  listLocationsByOrganization,
  listMembersByOrganization,
  listUnitsByOrganization,
} from '../../../integrations/backend/organization/organizationApi'
import type { Organization } from '../../../integrations/backend/organization/organization.types'
import { BackendApiError } from '../../../integrations/backend'
import { formatDateTime } from '../../../utils/formatDate'
import { friendlyApiError } from '../../../utils/organizationLabels'

export function OrganizationDetailPage() {
  const { organizationId } = useParams()
  const navigate = useNavigate()
  const [org, setOrg] = useState<Organization | null>(null)
  const [counts, setCounts] = useState({ units: 0, members: 0, locations: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const labels = useNodeLabels()
  const organizationWord = labels.organization.toLowerCase()
  const { configuration } = useTenantConfiguration(org?.tenantId)

  useEffect(() => {
    if (!organizationId) return
    setLoading(true)
    void Promise.all([
      getOrganization(organizationId),
      listUnitsByOrganization(organizationId),
      listMembersByOrganization(organizationId),
      listLocationsByOrganization(organizationId),
    ])
      .then(([organization, units, members, locations]) => {
        setOrg(organization)
        setCounts({
          units: units.length,
          members: members.length,
          locations: locations.length,
        })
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

  return (
    <>
      <PageSeo page="adminOrganizationDetail" />
      <AdminPageHeader
        title={org ? org.displayName || org.name : labels.organization}
        description={`${labels.organization} details and related summaries.`}
        breadcrumbs={[
          { label: 'Admin', to: ADMIN_ROUTES.ROOT },
          { label: labels.area, to: ADMIN_ROUTES.ORGANIZATION },
          { label: labels.organizations, to: ADMIN_ROUTES.ORGANIZATIONS },
          { label: org ? org.displayName || org.name : 'Details' },
        ]}
        actions={
          org ? (
            <>
              <PrimaryButton
                label={`Edit ${labels.organization}`}
                onClick={() => navigate(ADMIN_ROUTES.organizationEdit(org.id))}
              />
              <PrimaryButton
                label={`Add ${labels.unit}`}
                onClick={() =>
                  navigate(`${ADMIN_ROUTES.UNIT_NEW}?organizationId=${org.id}`)
                }
              />
              <PrimaryButton
                label="Add Member"
                onClick={() =>
                  navigate(`${ADMIN_ROUTES.MEMBER_NEW}?organizationId=${org.id}`)
                }
              />
              <PrimaryButton
                label="Add Location"
                onClick={() =>
                  navigate(`${ADMIN_ROUTES.LOCATION_NEW}?organizationId=${org.id}`)
                }
              />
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

      {!loading && org && (
        <>
          <CardContainer className="mb-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-text-primary">
                  {org.displayName || org.name}
                </h2>
                <p className="mt-1 text-sm text-text-secondary">Code: {org.organizationCode}</p>
              </div>
              <EntityStatusBadge status={org.status} />
            </div>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <dt className="text-text-secondary">Name</dt>
                <dd className="font-medium">{org.name}</dd>
              </div>
              <div>
                <dt className="text-text-secondary">Type</dt>
                <dd className="font-medium">{typeName(configuration, org.type)}</dd>
              </div>
              <div>
                <dt className="text-text-secondary">Created</dt>
                <dd className="font-medium">{formatDateTime(org.createdDate)}</dd>
              </div>
              <div>
                <dt className="text-text-secondary">Updated</dt>
                <dd className="font-medium">{formatDateTime(org.updatedDate)}</dd>
              </div>
            </dl>
          </CardContainer>

          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            {[
              { label: labels.units, value: counts.units, to: ADMIN_ROUTES.UNITS },
              { label: 'Members', value: counts.members, to: ADMIN_ROUTES.MEMBERS },
              { label: 'Locations', value: counts.locations, to: ADMIN_ROUTES.LOCATIONS },
            ].map((card) => (
              <Link key={card.label} to={card.to}>
                <CardContainer className="transition hover:border-primary/40">
                  <p className="text-xs font-semibold uppercase text-text-secondary">{card.label}</p>
                  <p className="mt-2 text-2xl font-bold">{card.value}</p>
                </CardContainer>
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  )
}
