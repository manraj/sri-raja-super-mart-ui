import { useState } from 'react'
import { CardContainer, PrimaryButton, StatusMessage } from '../../common'
import { EntityStatusBadge } from '../organization/EntityStatusBadge'
import { closeOnlineStore, openOnlineStore } from '../../../integrations/backend/ecommerce/storeApi'
import type { OnlineStore } from '../../../integrations/backend/ecommerce/store.types'
import { storeApiErrorMessage } from '../../../features/store/storeProfileForm'

type StoreStatusCardProps = {
  store: OnlineStore
  canManage: boolean
  onChanged: (store: OnlineStore) => void
}

export function StoreStatusCard({ store, canManage, onChanged }: StoreStatusCardProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const isOpen = store.status === 'OPEN'

  const toggle = async () => {
    const action = isOpen ? 'close' : 'open'
    if (!window.confirm(`Are you sure you want to ${action} ${store.displayName} for online orders?`)) return
    setBusy(true)
    setError('')
    try {
      onChanged(isOpen ? await closeOnlineStore(store.storeId) : await openOnlineStore(store.storeId))
    } catch (err) {
      setError(storeApiErrorMessage(err, `Unable to ${action} the store.`))
    } finally {
      setBusy(false)
    }
  }

  return (
    <CardContainer className="mb-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <h2 className="truncate text-lg font-semibold">{store.displayName}</h2>
            <EntityStatusBadge status={store.status} />
          </div>
          <p className="mt-1 text-sm text-text-secondary">
            {isOpen
              ? 'Customers can browse and place orders.'
              : 'Closed stores are hidden from customers and cannot take orders.'}
          </p>
        </div>
        {canManage && (
          <PrimaryButton
            label={busy ? 'Updating…' : isOpen ? 'Close Store' : 'Open Store'}
            variant={isOpen ? 'secondary' : 'primary'}
            onClick={() => void toggle()}
            disabled={busy}
          />
        )}
      </div>
      <StatusMessage message={error} type="error" />
    </CardContainer>
  )
}
