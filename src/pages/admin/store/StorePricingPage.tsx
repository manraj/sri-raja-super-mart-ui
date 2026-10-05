import { Link } from 'react-router-dom'
import { AdminPageHeader } from '../../../components/admin/organization/AdminPageHeader'
import { ChooseScopePrompt } from '../../../components/admin/scope/ChooseScopePrompt'
import { StorePricingPanel } from '../../../components/admin/store/StorePricingPanel'
import { CardContainer, EmptyState, PageSeo, StatusMessage } from '../../../components/common'
import { ADMIN_ROUTES } from '../../../constants/admin'
import { useAuth } from '../../../features/auth/AuthContext'
import { PLATFORM_ROLES, canAccess } from '../../../features/auth/accessControl'
import { useAdminStoreContext } from '../../../features/store/AdminStoreContext'

const PRICING_VIEW_PERMISSION = 'ECOMMERCE_PRICING_ADMIN_VIEW'
const PRICING_UPDATE_PERMISSION = 'ECOMMERCE_PRICING_ADMIN_UPDATE'

export function StorePricingPage() {
  const { user } = useAuth()
  const { currentStore, activeStoreId, canViewStores, loading, error } = useAdminStoreContext()

  const canView = canViewStores && canAccess(user, { permissions: [PRICING_VIEW_PERMISSION] })
  const canEdit = canAccess(user, {
    roles: [
      PLATFORM_ROLES.SUPER_ADMIN,
      PLATFORM_ROLES.TENANT_ADMIN,
      PLATFORM_ROLES.ORG_ADMIN,
      PLATFORM_ROLES.ORG_UNIT_ADMIN,
      PLATFORM_ROLES.ECOM_ADMIN,
      PLATFORM_ROLES.ECOM_MANAGER,
    ],
    permissions: [PRICING_UPDATE_PERMISSION],
  })

  const renderBody = () => {
    if (!canView) {
      return (
        <CardContainer>
          <EmptyState title="No access" description="You do not have permission to view store prices." />
        </CardContainer>
      )
    }
    if (!activeStoreId) {
      return (
        <ChooseScopePrompt
          title="Choose a store"
          description="Prices are set per store. Switch to the store whose prices you want to edit."
        />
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
      return (
        <CardContainer>
          <EmptyState
            title="Online store not enabled"
            description="Enable the online store before setting prices."
          />
          <p className="mt-4 text-center text-sm">
            <Link to={ADMIN_ROUTES.STORE_SETTINGS} className="text-primary hover:underline">
              Go to Online Store settings
            </Link>
          </p>
        </CardContainer>
      )
    }
    return <StorePricingPanel key={currentStore.storeId} storeId={currentStore.storeId} canEdit={canEdit} />
  }

  return (
    <>
      <PageSeo page="adminStorePricing" />
      <AdminPageHeader
        title="Store Pricing"
        description={
          currentStore
            ? `MRP, selling price and listing for ${currentStore.displayName}. Prices are in INR and include tax.`
            : 'MRP, selling price and listing for the current store.'
        }
        breadcrumbs={[{ label: 'Admin', to: ADMIN_ROUTES.ROOT }, { label: 'Pricing' }]}
      />
      {renderBody()}
    </>
  )
}
