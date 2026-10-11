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
import { useOrganizationDefaults } from '../../../features/organization/useOrganizationDefaults'
import { typeName, useTenantConfiguration } from '../../../features/organization/useTenantConfiguration'
import { getOrganizationUnit } from '../../../integrations/backend/organization/organizationApi'
import type { OrganizationUnit } from '../../../integrations/backend/organization/organization.types'
import { BackendApiError } from '../../../integrations/backend'
import { formatDateTime } from '../../../utils/formatDate'
import { friendlyApiError } from '../../../utils/organizationLabels'

export function UnitDetailPage() {
  const { unitId } = useParams()
  const navigate = useNavigate()
  const ctx = useOrganizationDefaults()
  const labels = useNodeLabels()
  const [unit, setUnit] = useState<OrganizationUnit | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { configuration } = useTenantConfiguration(unit?.tenantId)
  const unitWord = labels.unit.toLowerCase()

  useEffect(() => {
    if (!unitId) return
    setLoading(true)
    void getOrganizationUnit(unitId)
      .then(setUnit)
      .catch((err) => {
        setError(
          err instanceof BackendApiError
            ? friendlyApiError(err.message, err.status)
            : `Unable to load ${unitWord}.`,
        )
      })
      .finally(() => setLoading(false))
  }, [unitId, unitWord])

  const orgName =
    ctx.organizations.find((o) => o.id === unit?.organizationId)?.displayName ||
    ctx.organizations.find((o) => o.id === unit?.organizationId)?.name ||
    '—'

  return (
    <>
      <PageSeo page="adminUnitDetail" />
      <AdminPageHeader
        title={unit?.name ?? labels.unit}
        description={`${labels.unit} details within the ${labels.organization.toLowerCase()} hierarchy.`}
        breadcrumbs={[
          { label: 'Admin', to: ADMIN_ROUTES.ROOT },
          { label: labels.area, to: ADMIN_ROUTES.ORGANIZATION },
          { label: labels.units, to: ADMIN_ROUTES.UNITS },
          { label: unit?.name ?? 'Details' },
        ]}
        actions={
          unit ? (
            <>
              <PrimaryButton
                label="Edit"
                onClick={() => navigate(ADMIN_ROUTES.unitEdit(unit.id))}
              />
              <PrimaryButton
                label={`Add Child ${labels.unit}`}
                variant="secondary"
                onClick={() =>
                  navigate(
                    `${ADMIN_ROUTES.UNIT_NEW}?organizationId=${unit.organizationId}&parentUnitId=${unit.id}`,
                  )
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

      {!loading && unit && (
        <CardContainer>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">{unit.name}</h2>
              <p className="mt-1 text-sm text-text-secondary">Code: {unit.unitCode}</p>
            </div>
            <EntityStatusBadge status={unit.status} />
          </div>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-text-secondary">Type</dt>
              <dd className="font-medium">{typeName(configuration, unit.type)}</dd>
            </div>
            <div>
              <dt className="text-text-secondary">{labels.organization}</dt>
              <dd className="font-medium">
                <Link className="text-primary" to={ADMIN_ROUTES.organizationDetail(unit.organizationId)}>
                  {orgName}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="text-text-secondary">Created</dt>
              <dd className="font-medium">{formatDateTime(unit.createdDate)}</dd>
            </div>
            <div>
              <dt className="text-text-secondary">Updated</dt>
              <dd className="font-medium">{formatDateTime(unit.updatedDate)}</dd>
            </div>
          </dl>
        </CardContainer>
      )}
    </>
  )
}
