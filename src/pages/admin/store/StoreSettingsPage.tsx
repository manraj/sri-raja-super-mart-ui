import { useState } from 'react'
import { AdminPageHeader } from '../../../components/admin/organization/AdminPageHeader'
import { EnableOnlineStoreForm } from '../../../components/admin/store/EnableOnlineStoreForm'
import { StorePicker } from '../../../components/admin/store/StorePicker'
import { StoreSettingsForm } from '../../../components/admin/store/StoreSettingsForm'
import { StoreStatusCard } from '../../../components/admin/store/StoreStatusCard'
import { CardContainer, EmptyState, PageSeo, StatusMessage } from '../../../components/common'
import { ADMIN_ROUTES } from '../../../constants/admin'
import { useAuth } from '../../../features/auth/AuthContext'
import { PLATFORM_ROLES, canAccess } from '../../../features/auth/accessControl'
import { useAdminStoreContext } from '../../../features/store/AdminStoreContext'
import type { OnlineStore } from '../../../integrations/backend/ecommerce/store.types'

const STORE_MANAGE_PERMISSION = 'ECOMMERCE_STORE_ADMIN_MANAGE'

export function StoreSettingsPage() {
  const { user } = useAuth()
  const { currentStore, activeStoreId, canViewStores, loading, error, refresh, replaceStore } =
    useAdminStoreContext()
  const [notice, setNotice] = useState('')

  const canManage = canAccess(user, {
    roles: [PLATFORM_ROLES.SUPER_ADMIN, PLATFORM_ROLES.TENANT_ADMIN, PLATFORM_ROLES.ORG_ADMIN],
    permissions: [STORE_MANAGE_PERMISSION],
  })

  const onEnabled = async (store: OnlineStore) => {
    await refresh()
    setNotice(`${store.displayName} is enabled and closed. Review the settings, then open it for customers.`)
  }

  const renderBody = () => {
    if (!canViewStores) {
      return (
        <CardContainer>
          <EmptyState title="No access" description="You do not have permission to view online store settings." />
        </CardContainer>
      )
    }
    if (!activeStoreId) {
      return <StorePicker description="Online store settings belong to one store." />
    }
    if (loading) {
      return (
        <CardContainer>
          <p className="text-sm text-text-secondary">Loading…</p>
        </CardContainer>
      )
    }
    if (error) {
      return (
        <CardContainer>
          <StatusMessage message={error} type="error" />
        </CardContainer>
      )
    }
    if (!currentStore) {
      return canManage ? (
        <EnableOnlineStoreForm
          organizationId={activeStoreId}
          defaultName={user?.scope?.organizationName ?? ''}
          onEnabled={(store) => void onEnabled(store)}
        />
      ) : (
        <CardContainer>
          <EmptyState
            title="Online store not enabled"
            description="This store is not selling online yet. Ask your store admin to enable it."
          />
        </CardContainer>
      )
    }
    return (
      <>
        <StoreStatusCard store={currentStore} canManage={canManage} onChanged={replaceStore} />
        <StoreSettingsForm store={currentStore} canManage={canManage} onSaved={replaceStore} />
      </>
    )
  }

  return (
    <>
      <PageSeo page="adminStoreSettings" />
      <AdminPageHeader
        title="Online Store Settings"
        description="Customer-facing name, contact details, delivery charges and payment options for the current store."
        breadcrumbs={[{ label: 'Admin', to: ADMIN_ROUTES.ROOT }, { label: 'Online Store' }]}
      />
      <StatusMessage message={notice} />
      {renderBody()}
    </>
  )
}
