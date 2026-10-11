import { CardContainer, PrimaryButton, StatusMessage } from '../../common'
import {
  ALL_APPLICATION_CODES,
  useTenantApplications,
} from '../../../features/organization/useTenantApplications'
import { formatDate } from '../../../utils/formatDate'
import { APPLICATION_META } from '../../../utils/organizationLabels'
import { EntityStatusBadge } from './EntityStatusBadge'

interface TenantApplicationsPanelProps {
  tenantId: string
  /** Only the platform owner enables or disables applications; everyone else sees them read-only. */
  canManage: boolean
}

export function TenantApplicationsPanel({ tenantId, canManage }: TenantApplicationsPanelProps) {
  const { loading, error, message, busyCode, findApp, enable, disable } =
    useTenantApplications(tenantId)

  return (
    <div>
      {!canManage && (
        <p className="mb-4 rounded-lg bg-soft-green px-3 py-2.5 text-sm text-text-primary">
          Applications are managed by the platform owner. Contact them to enable or disable one.
        </p>
      )}
      {error && <StatusMessage message={error} type="error" />}
      {message && <StatusMessage message={message} type="success" />}

      {loading ? (
        <CardContainer>
          <p className="text-sm text-text-secondary">Loading applications…</p>
        </CardContainer>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {ALL_APPLICATION_CODES.map((code) => {
            const app = findApp(code)
            const enabled = app?.status === 'ENABLED'
            const meta = APPLICATION_META[code]
            const busy = busyCode === code
            return (
              <CardContainer key={code}>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-semibold text-text-primary">{meta.name}</h3>
                  <EntityStatusBadge status={enabled ? 'ENABLED' : 'DISABLED'} />
                </div>
                <p className="mt-2 text-sm text-text-secondary">{meta.description}</p>
                {enabled && app?.enabledAt && (
                  <p className="mt-3 text-xs text-text-secondary">
                    Enabled {formatDate(app.enabledAt)}
                  </p>
                )}
                {canManage && (
                  <div className="mt-4">
                    {enabled ? (
                      <PrimaryButton
                        label={busy ? 'Working…' : 'Disable'}
                        variant="secondary"
                        disabled={busy}
                        onClick={() => void disable(code)}
                      />
                    ) : (
                      <PrimaryButton
                        label={busy ? 'Working…' : 'Enable'}
                        disabled={busy}
                        onClick={() => void enable(code)}
                      />
                    )}
                  </div>
                )}
              </CardContainer>
            )
          })}
        </div>
      )}
    </div>
  )
}
