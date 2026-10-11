import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useAuth } from '../auth/AuthContext'
import { canAccess, isStoreScopedUser } from '../auth/accessControl'
import { hasApplication } from '../organization/applicationAccess'
import { BackendApiError } from '../../integrations/backend'
import { getCurrentOnlineStore, listOnlineStores } from '../../integrations/backend/ecommerce/storeApi'
import type { OnlineStore } from '../../integrations/backend/ecommerce/store.types'

const STORE_LIST_SIZE = 200

type AdminStoreContextValue = {
  /** Online stores the user can see (store names in catalog and pricing views). */
  stores: OnlineStore[]
  /** Online store of the store the session works in; null above store level or when not enabled yet. */
  currentStore: OnlineStore | null
  /** Store (organization, D-10) of the active access level, null above store level. */
  activeStoreId: string | null
  canViewStores: boolean
  loading: boolean
  error: string
  replaceStore: (store: OnlineStore) => void
  refresh: () => Promise<void>
}

const AdminStoreContext = createContext<AdminStoreContextValue | null>(null)

async function loadCurrentStore(activeStoreId: string | null): Promise<OnlineStore | null> {
  if (!activeStoreId) return null
  try {
    return await getCurrentOnlineStore()
  } catch (err) {
    // 404 means this store does not sell online yet; pages show that state.
    if (err instanceof BackendApiError && err.status === 404) return null
    throw err
  }
}

export function AdminStoreProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const userId = user?.userId ?? null
  const activeStoreId = user?.organizationId ?? null
  const isLocked = isStoreScopedUser(user)
  const canViewStores =
    hasApplication(user, 'ECOMMERCE') && canAccess(user, { permissions: ['ECOMMERCE_STORE_ADMIN_VIEW'] })
  const [stores, setStores] = useState<OnlineStore[]>([])
  const [currentStore, setCurrentStore] = useState<OnlineStore | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    if (!userId || !canViewStores) {
      setStores([])
      setCurrentStore(null)
      setLoading(false)
      return
    }
    setLoading(true)
    setError('')
    try {
      const [current, listed] = await Promise.all([
        loadCurrentStore(activeStoreId),
        isLocked ? Promise.resolve(null) : listOnlineStores({ size: STORE_LIST_SIZE }).then((page) => page.items),
      ])
      setCurrentStore(current)
      setStores(listed ?? (current ? [current] : []))
    } catch (err) {
      setStores([])
      setCurrentStore(null)
      setError(err instanceof Error ? err.message : 'Unable to load online stores.')
    } finally {
      setLoading(false)
    }
  }, [userId, canViewStores, activeStoreId, isLocked])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const replaceStore = useCallback((store: OnlineStore) => {
    setCurrentStore((prev) => (prev?.storeId === store.storeId ? store : prev))
    setStores((prev) => prev.map((existing) => (existing.storeId === store.storeId ? store : existing)))
  }, [])

  const value = useMemo<AdminStoreContextValue>(
    () => ({ stores, currentStore, activeStoreId, canViewStores, loading, error, replaceStore, refresh }),
    [stores, currentStore, activeStoreId, canViewStores, loading, error, replaceStore, refresh],
  )

  return <AdminStoreContext.Provider value={value}>{children}</AdminStoreContext.Provider>
}

export function useAdminStoreContext(): AdminStoreContextValue {
  const context = useContext(AdminStoreContext)
  if (!context) {
    throw new Error('useAdminStoreContext must be used within AdminStoreProvider')
  }
  return context
}
