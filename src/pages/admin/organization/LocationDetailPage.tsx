import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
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
import {
  getLocation,
  updateLocation,
} from '../../../integrations/backend/organization/organizationApi'
import type { Location } from '../../../integrations/backend/organization/organization.types'
import { BackendApiError } from '../../../integrations/backend'
import { formatDateTime } from '../../../utils/formatDate'
import { friendlyApiError, labelEnum } from '../../../utils/organizationLabels'

function formatAddress(loc: Location): string {
  return [
    loc.addressLine1,
    loc.addressLine2,
    [loc.city, loc.state, loc.postalCode].filter(Boolean).join(', '),
    loc.countryCode,
  ]
    .filter(Boolean)
    .join('\n')
}

export function LocationDetailPage() {
  const { locationId } = useParams()
  const navigate = useNavigate()
  const ctx = useOrganizationDefaults()
  const labels = useNodeLabels()
  const [location, setLocation] = useState<Location | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!locationId) return
    setLoading(true)
    void getLocation(locationId)
      .then(setLocation)
      .catch((err) => {
        setError(
          err instanceof BackendApiError
            ? friendlyApiError(err.message, err.status)
            : 'Unable to load location.',
        )
      })
      .finally(() => setLoading(false))
  }, [locationId])

  const toggleStatus = async () => {
    if (!location) return
    const next = location.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    if (
      !window.confirm(
        next === 'INACTIVE'
          ? 'This location will become inactive. Existing data will remain available.'
          : 'Activate this location?',
      )
    ) {
      return
    }
    try {
      const updated = await updateLocation(location.id, {
        name: location.name,
        type: location.type,
        addressLine1: location.addressLine1 ?? undefined,
        addressLine2: location.addressLine2 ?? undefined,
        city: location.city ?? undefined,
        state: location.state ?? undefined,
        postalCode: location.postalCode ?? undefined,
        countryCode: location.countryCode ?? undefined,
        timezone: location.timezone ?? undefined,
        status: next,
      })
      setLocation(updated)
      setMessage(`Location ${next === 'ACTIVE' ? 'activated' : 'deactivated'}.`)
    } catch (err) {
      setMessage(
        err instanceof BackendApiError
          ? friendlyApiError(err.message, err.status)
          : 'Unable to update status.',
      )
    }
  }

  const orgName =
    ctx.organizations.find((o) => o.id === location?.organizationId)?.displayName ||
    ctx.organizations.find((o) => o.id === location?.organizationId)?.name ||
    '—'

  return (
    <>
      <PageSeo page="adminLocationDetail" />
      <AdminPageHeader
        title={location?.name ?? 'Location'}
        description="Location details and regional settings."
        breadcrumbs={[
          { label: 'Admin', to: ADMIN_ROUTES.ROOT },
          { label: labels.area, to: ADMIN_ROUTES.ORGANIZATION },
          { label: 'Locations', to: ADMIN_ROUTES.LOCATIONS },
          { label: location?.name ?? 'Details' },
        ]}
        actions={
          location ? (
            <>
              <PrimaryButton
                label="Edit Location"
                onClick={() => navigate(ADMIN_ROUTES.locationEdit(location.id))}
              />
              <PrimaryButton
                label={location.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                variant="secondary"
                onClick={() => void toggleStatus()}
              />
            </>
          ) : undefined
        }
      />

      {error && <StatusMessage message={error} type="error" />}
      {message && <StatusMessage message={message} type="success" />}
      {loading && (
        <CardContainer>
          <p className="text-sm text-text-secondary">Loading…</p>
        </CardContainer>
      )}

      {!loading && location && (
        <>
          <CardContainer className="mb-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">{location.name}</h2>
                <p className="mt-1 text-sm text-text-secondary">Code: {location.locationCode}</p>
              </div>
              <EntityStatusBadge status={location.status} />
            </div>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-text-secondary">Type</dt>
                <dd className="font-medium">{labelEnum(location.type)}</dd>
              </div>
              <div>
                <dt className="text-text-secondary">{labels.organization}</dt>
                <dd className="font-medium">{orgName}</dd>
              </div>
              <div>
                <dt className="text-text-secondary">Created</dt>
                <dd className="font-medium">{formatDateTime(location.createdDate)}</dd>
              </div>
              <div>
                <dt className="text-text-secondary">Updated</dt>
                <dd className="font-medium">{formatDateTime(location.updatedDate)}</dd>
              </div>
            </dl>
          </CardContainer>

          <CardContainer className="mb-6">
            <h2 className="mb-3 text-lg font-semibold">Address</h2>
            <pre className="whitespace-pre-wrap font-sans text-sm text-text-primary">
              {formatAddress(location) || '—'}
            </pre>
          </CardContainer>

          <CardContainer className="mb-6">
            <h2 className="mb-3 text-lg font-semibold">Regional Settings</h2>
            <p className="text-sm">
              <span className="text-text-secondary">Timezone: </span>
              <span className="font-medium">{location.timezone || '—'}</span>
            </p>
          </CardContainer>

          {/* Reserved for future Inventory section linked to this location */}
        </>
      )}
    </>
  )
}
