import { useCallback, useEffect, useState } from 'react'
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
import { useOrganizationDefaults } from '../../../features/organization/useOrganizationDefaults'
import {
  changeTenantApplicationStatus,
  createTenantApplication,
  listApplicationsByTenant,
} from '../../../integrations/backend/organization/organizationApi'
import type {
  ApplicationCode,
  TenantApplication,
} from '../../../integrations/backend/organization/organization.types'
import { BackendApiError } from '../../../integrations/backend'
import { formatDate } from '../../../utils/formatDate'
import { APPLICATION_META, friendlyApiError } from '../../../utils/organizationLabels'

const ALL_CODES: ApplicationCode[] = ['ECOMMERCE', 'EDUCATION', 'RECRUITMENT']

export function ApplicationsPage() {
  const ctx = useOrganizationDefaults()
  const [apps, setApps] = useState<TenantApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busyCode, setBusyCode] = useState<ApplicationCode | null>(null)

  const load = useCallback(async () => {
    if (!ctx.tenant) {
      setLoading(false)
      setApps([])
      return
    }
    setLoading(true)
    setError('')
    try {
      const list = await listApplicationsByTenant(ctx.tenant.id)
      setApps(list)
    } catch (err) {
      setError(
        err instanceof BackendApiError
          ? friendlyApiError(err.message, err.status)
          : 'Unable to load applications.',
      )
    } finally {
      setLoading(false)
    }
  }, [ctx.tenant])

  useEffect(() => {
    void load()
  }, [load])

  const findApp = (code: ApplicationCode) => apps.find((a) => a.applicationCode === code)

  const enable = async (code: ApplicationCode) => {
    if (!ctx.tenant) return
    setBusyCode(code)
    setMessage('')
    try {
      const existing = findApp(code)
      if (existing) {
        await changeTenantApplicationStatus(existing.id, 'ENABLED')
      } else {
        await createTenantApplication({
          tenantId: ctx.tenant.id,
          applicationCode: code,
          status: 'ENABLED',
        })
      }
      setMessage(`${APPLICATION_META[code].name} enabled.`)
      await load()
    } catch (err) {
      setMessage(
        err instanceof BackendApiError
          ? friendlyApiError(err.message, err.status)
          : 'Unable to enable application.',
      )
    } finally {
      setBusyCode(null)
    }
  }

  const disable = async (code: ApplicationCode) => {
    const existing = findApp(code)
    if (!existing) return
    if (
      !window.confirm(
        `Disable ${APPLICATION_META[code].name}? Disabling does not necessarily delete application data.`,
      )
    ) {
      return
    }
    setBusyCode(code)
    setMessage('')
    try {
      await changeTenantApplicationStatus(existing.id, 'DISABLED')
      setMessage(`${APPLICATION_META[code].name} disabled.`)
      await load()
    } catch (err) {
      setMessage(
        err instanceof BackendApiError
          ? friendlyApiError(err.message, err.status)
          : 'Unable to disable application.',
      )
    } finally {
      setBusyCode(null)
    }
  }

  return (
    <>
      <PageSeo page="adminApplications" />
      <AdminPageHeader
        title="Applications"
        description="Enable or disable applications for the current store account."
        breadcrumbs={[
          { label: 'Admin', to: ADMIN_ROUTES.ROOT },
          { label: 'Organization', to: ADMIN_ROUTES.ORGANIZATION },
          { label: 'Applications' },
        ]}
      />

      {ctx.tenantChoiceNeeded && (
        <ChooseScopePrompt
          title="Choose a tenant"
          description="Applications are enabled per tenant. Switch to the tenant you want to manage."
        />
      )}

      {!ctx.tenant && !ctx.loading && !ctx.tenantChoiceNeeded && (
        <CardContainer>
          <EmptyState
            title="No tenant configured"
            description="Create a tenant first, then manage applications."
          />
        </CardContainer>
      )}

      {error && <StatusMessage message={error} type="error" />}
      {message && <StatusMessage message={message} type="success" />}

      {loading && (
        <CardContainer>
          <p className="text-sm text-text-secondary">Loading applications…</p>
        </CardContainer>
      )}

      {!loading && ctx.tenant && (
        <div className="grid gap-4 md:grid-cols-3">
          {ALL_CODES.map((code) => {
            const app = findApp(code)
            const enabled = app?.status === 'ENABLED'
            const meta = APPLICATION_META[code]
            return (
              <CardContainer key={code}>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-lg font-semibold text-text-primary">{meta.name}</h2>
                  <EntityStatusBadge status={enabled ? 'ENABLED' : 'DISABLED'} />
                </div>
                <p className="mt-2 text-sm text-text-secondary">{meta.description}</p>
                {enabled && app?.enabledAt && (
                  <p className="mt-3 text-xs text-text-secondary">
                    Enabled {formatDate(app.enabledAt)}
                  </p>
                )}
                <div className="mt-4">
                  {enabled ? (
                    <PrimaryButton
                      label={busyCode === code ? 'Working…' : 'Disable'}
                      variant="secondary"
                      disabled={busyCode === code}
                      onClick={() => void disable(code)}
                    />
                  ) : (
                    <PrimaryButton
                      label={busyCode === code ? 'Working…' : 'Enable'}
                      disabled={busyCode === code}
                      onClick={() => void enable(code)}
                    />
                  )}
                </div>
              </CardContainer>
            )
          })}
        </div>
      )}
    </>
  )
}
