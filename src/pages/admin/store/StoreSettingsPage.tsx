import { useState } from 'react'
import { AdminPageHeader } from '../../../components/admin/organization/AdminPageHeader'
import { ChooseScopePrompt } from '../../../components/admin/scope/ChooseScopePrompt'
import { EnableOnlineStoreForm } from '../../../components/admin/store/EnableOnlineStoreForm'
import { StoreSettingsForm } from '../../../components/admin/store/StoreSettingsForm'
import { StoreStatusCard } from '../../../components/admin/store/StoreStatusCard'
import { CardContainer, EmptyState, PageSeo, PrimaryButton, StatusMessage } from '../../../components/common'
import { ADMIN_ROUTES } from '../../../constants/admin'
import { useAuth } from '../../../features/auth/AuthContext'
import { PLATFORM_ROLES, canAccess } from '../../../features/auth/accessControl'
import { useAdminStoreContext } from '../../../features/store/AdminStoreContext'
import type { OnlineStore } from '../../../integrations/backend/ecommerce/store.types'

const STORE_MANAGE_PERMISSION = 'ECOMMERCE_STORE_ADMIN_MANAGE'

export function StoreSettingsPage() {
  const { user, switchScope } = useAuth()
  const { stores, currentStore, activeStoreId, canViewStores, loading, error, refresh, replaceStore } =
    useAdminStoreContext()
  const [showEnableForm, setShowEnableForm] = useState(false)
  const [notice, setNotice] = useState('')

  const canEnable = canAccess(user, {
    roles: [PLATFORM_ROLES.SUPER_ADMIN, PLATFORM_ROLES.TENANT_ADMIN, PLATFORM_ROLES.ORG_ADMIN],
    permissions: [STORE_MANAGE_PERMISSION],
  })
  const canManage = canAccess(user, {
    roles: [
      PLATFORM_ROLES.SUPER_ADMIN,
      PLATFORM_ROLES.TENANT_ADMIN,
      PLATFORM_ROLES.ORG_ADMIN,
      PLATFORM_ROLES.ORG_UNIT_ADMIN,
    ],
    permissions: [STORE_MANAGE_PERMISSION],
  })
  const enabledStoreIds = stores.map((store) => store.storeId)

  /** Settings belong to one store, so the session moves into the newly enabled store. */
  const onEnabled = async (store: OnlineStore) => {
    setShowEnableForm(false)
    if (store.storeId === activeStoreId) {
      await refresh()
    } else {
      const switchError = await switchScope({ organizationUnitId: store.storeId })
      if (switchError) {
        await refresh()
        setNotice(`${store.displayName} is enabled. Switch to it to manage its settings.`)
        return
      }
    }
    setNotice(`${store.displayName} is enabled and closed. Review the settings, then open it for customers.`)
  }

  const enableForm = (
    <EnableOnlineStoreForm
      enabledStoreIds={enabledStoreIds}
      initialUnitId={currentStore ? undefined : (activeStoreId ?? undefined)}
      onEnabled={(store) => void onEnabled(store)}
      onCancel={currentStore || !activeStoreId ? () => setShowEnableForm(false) : undefined}
    />
  )

  const renderBody = () => {
    if (!canViewStores) {
      return (
        <CardContainer>
          <EmptyState title="No access" description="You do not have permission to view online store settings." />
        </CardContainer>
      )
    }
    if (!activeStoreId) {
      return (
        <>
          {showEnableForm && enableForm}
          <ChooseScopePrompt
            title="Choose a store"
            description="Online store settings belong to one store. Switch to the store you want to manage."
          />
        </>
      )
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
      return canEnable ? (
        enableForm
      ) : (
        <CardContainer>
          <EmptyState
            title="Online store not enabled"
            description="This store is not selling online yet. Ask your organization admin to enable it."
          />
        </CardContainer>
      )
    }
    return (
      <>
        {showEnableForm && enableForm}
        <StoreStatusCard store={currentStore} canManage={canManage} onChanged={replaceStore} />
        <StoreSettingsForm store={currentStore} canManage={canManage} onSaved={replaceStore} />
      </>
    )
  }

  const showEnableAction = canEnable && canViewStores && !showEnableForm && (Boolean(currentStore) || !activeStoreId)

  return (
    <>
      <PageSeo page="adminStoreSettings" />
      <AdminPageHeader
        title="Online Store Settings"
        description="Customer-facing name, contact details, delivery charges and payment options for the current store."
        breadcrumbs={[{ label: 'Admin', to: ADMIN_ROUTES.ROOT }, { label: 'Online Store' }]}
        actions={
          showEnableAction ? (
            <PrimaryButton
              label={currentStore ? 'Enable Another Store' : 'Enable Online Store'}
              variant="secondary"
              onClick={() => {
                setNotice('')
                setShowEnableForm(true)
              }}
            />
          ) : undefined
        }
      />
      <StatusMessage message={notice} />
      {renderBody()}
    </>
  )
}
