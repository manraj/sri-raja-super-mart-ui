import { useEffect, useState } from 'react'
import { listGrantableRoles } from '../../integrations/backend/users/adminUserApi'
import type { GrantableRole } from '../../integrations/backend/users/adminUser.types'

/** Roles the signed-in admin may grant at the active level; empty while loading or when they cannot grant. */
export function useGrantableRoles(enabled: boolean) {
  const [roles, setRoles] = useState<GrantableRole[]>([])

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    listGrantableRoles()
      .then((result) => {
        if (!cancelled) setRoles(result)
      })
      .catch(() => {
        if (!cancelled) setRoles([])
      })
    return () => {
      cancelled = true
    }
  }, [enabled])

  return roles
}
