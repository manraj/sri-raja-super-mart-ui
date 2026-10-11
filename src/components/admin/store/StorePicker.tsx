import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CardContainer, EmptyState, PrimaryButton, StatusMessage } from '../../common'
import { ChooseScopePrompt } from '../scope/ChooseScopePrompt'
import { ADMIN_ROUTES } from '../../../constants/admin'
import { useAuth } from '../../../features/auth/AuthContext'
import { canCreateOrganization } from '../../../features/organization/organizationAccess'
import { useTenantStores } from '../../../features/store/useTenantStores'
import type { Organization } from '../../../integrations/backend/organization/organization.types'

type StorePickerProps = {
  /** Why the page needs a store, e.g. "Online store settings belong to one store." */
  description: string
}

function storeName(store: Organization): string {
  return store.displayName || store.name
}

/** Shown above store level: opens one of the tenant's stores (a single store opens in one click). */
export function StorePicker({ description }: StorePickerProps) {
  const navigate = useNavigate()
  const { user, switchScope } = useAuth()
  const tenantId = user?.tenantId ?? null
  const { stores, loading, error } = useTenantStores(tenantId)
  const [openingId, setOpeningId] = useState<string | null>(null)
  const [switchError, setSwitchError] = useState('')

  if (!tenantId) {
    return <ChooseScopePrompt title="Choose a store" description={description} />
  }

  const openStore = async (store: Organization) => {
    setOpeningId(store.id)
    setSwitchError('')
    const failure = await switchScope({ tenantId, organizationId: store.id })
    if (failure) setSwitchError(failure)
    setOpeningId(null)
  }

  const openButton = (store: Organization, label: string) => (
    <PrimaryButton
      label={openingId === store.id ? 'Opening…' : label}
      disabled={openingId !== null}
      onClick={() => void openStore(store)}
    />
  )

  if (loading) {
    return (
      <CardContainer>
        <p className="text-sm text-text-secondary">Loading stores…</p>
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

  if (stores.length === 0) {
    return (
      <CardContainer>
        <EmptyState title="No stores yet" description={`${description} Add a store for this tenant first.`} />
        {canCreateOrganization(user) && (
          <div className="mt-4 flex justify-center">
            <PrimaryButton label="Add Store" onClick={() => navigate(ADMIN_ROUTES.ORGANIZATION_NEW)} />
          </div>
        )}
      </CardContainer>
    )
  }

  if (stores.length === 1) {
    const [store] = stores
    return (
      <CardContainer>
        <EmptyState title={storeName(store)} description={description} />
        <div className="mt-4 flex justify-center">{openButton(store, `Open ${storeName(store)}`)}</div>
        <StatusMessage message={switchError} type="error" />
      </CardContainer>
    )
  }

  return (
    <CardContainer>
      <h2 className="text-lg font-semibold">Choose a store</h2>
      <p className="mb-4 text-sm text-text-secondary">{description}</p>
      <ul className="divide-y divide-line">
        {stores.map((store) => (
          <li key={store.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="font-medium text-text-primary">{storeName(store)}</p>
              <p className="text-xs text-text-secondary">{store.organizationCode}</p>
            </div>
            {openButton(store, 'Open')}
          </li>
        ))}
      </ul>
      <StatusMessage message={switchError} type="error" />
    </CardContainer>
  )
}
