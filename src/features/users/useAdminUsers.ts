import { useCallback, useEffect, useState } from 'react'
import { BackendApiError } from '../../integrations/backend'
import type { PageResult } from '../../integrations/backend/http/pagination'
import { listAdminUsers } from '../../integrations/backend/users/adminUserApi'
import type { AdminUser, AdminUserListQuery } from '../../integrations/backend/users/adminUser.types'
import { friendlyApiError } from '../../utils/organizationLabels'

export function useAdminUsers({ search, roleCode, status, page, size }: AdminUserListQuery) {
  const [data, setData] = useState<PageResult<AdminUser> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)
  const reload = useCallback(() => setVersion((current) => current + 1), [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    listAdminUsers({ search, roleCode, status, page, size })
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setError(
          err instanceof BackendApiError ? friendlyApiError(err.message, err.status) : 'Unable to load users.',
        )
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [search, roleCode, status, page, size, version])

  return { data, loading, error, reload }
}
