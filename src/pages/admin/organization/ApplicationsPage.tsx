import { useState } from 'react'
import { AdminPageHeader } from '../../../components/admin/organization/AdminPageHeader'
import { TenantApplicationsPanel } from '../../../components/admin/organization/TenantApplicationsPanel'
import { CardContainer, EmptyState, PageSeo, StatusMessage } from '../../../components/common'
import { ADMIN_ROUTES } from '../../../constants/admin'
import { useAuth } from '../../../features/auth/AuthContext'
import { canManageApplications } from '../../../features/organization/applicationAccess'
import { useOrganizationDefaults } from '../../../features/organization/useOrganizationDefaults'

export function ApplicationsPage() {
  const { user } = useAuth()
  const ctx = useOrganizationDefaults()
  const [pickedTenantId, setPickedTenantId] = useState('')
  const canManage = canManageApplications(user)

  const showTenantPicker = !user?.tenantId && ctx.tenants.length > 1
  const tenant = showTenantPicker
    ? (ctx.tenants.find((t) => t.id === pickedTenantId) ?? ctx.tenant)
    : ctx.tenant

  return (
    <>
      <PageSeo page="adminApplications" />
      <AdminPageHeader
        title="Applications"
        description={
          canManage
            ? 'Enable or disable applications for a tenant.'
            : 'Applications enabled for your tenant.'
        }
        breadcrumbs={[
          { label: 'Admin', to: ADMIN_ROUTES.ROOT },
          { label: 'Organization', to: ADMIN_ROUTES.ORGANIZATION },
          { label: 'Applications' },
        ]}
      />

      {ctx.error && <StatusMessage message={ctx.error} type="error" />}

      {showTenantPicker && (
        <CardContainer className="mb-6">
          <label htmlFor="applicationsTenant" className="block text-sm font-medium text-text-primary">
            Tenant
          </label>
          <select
            id="applicationsTenant"
            value={tenant?.id ?? ''}
            onChange={(e) => setPickedTenantId(e.target.value)}
            className="mt-1.5 w-full max-w-md rounded-lg border border-line px-3 py-2 text-sm"
          >
            <option value="">Choose a tenant…</option>
            {ctx.tenants.map((t) => (
              <option key={t.id} value={t.id}>
                {t.displayName || t.name}
              </option>
            ))}
          </select>
        </CardContainer>
      )}

      {ctx.loading && (
        <CardContainer>
          <p className="text-sm text-text-secondary">Loading…</p>
        </CardContainer>
      )}

      {!ctx.loading && !tenant && !showTenantPicker && (
        <CardContainer>
          <EmptyState
            title="No tenant configured"
            description="Create a tenant first, then manage applications."
          />
        </CardContainer>
      )}

      {!ctx.loading && tenant && <TenantApplicationsPanel tenantId={tenant.id} canManage={canManage} />}
    </>
  )
}
