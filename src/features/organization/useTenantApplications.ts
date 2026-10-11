import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { BackendApiError } from '../../integrations/backend'
import {
  changeTenantApplicationStatus,
  createTenantApplication,
  listApplicationsByTenant,
} from '../../integrations/backend/organization/organizationApi'
import type {
  ApplicationCode,
  TenantApplication,
} from '../../integrations/backend/organization/organization.types'
import { APPLICATION_META, friendlyApiError } from '../../utils/organizationLabels'

export const ALL_APPLICATION_CODES: ApplicationCode[] = ['ECOMMERCE', 'EDUCATION', 'RECRUITMENT']

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof BackendApiError ? friendlyApiError(err.message, err.status) : fallback
}

export function useTenantApplications(tenantId: string | null) {
  const { user, refreshSession } = useAuth()
  const [apps, setApps] = useState<TenantApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busyCode, setBusyCode] = useState<ApplicationCode | null>(null)

  const load = useCallback(async () => {
    if (!tenantId) {
      setApps([])
      setLoading(false)
      return
    }
    setLoading(true)
    setError('')
    try {
      setApps(await listApplicationsByTenant(tenantId))
    } catch (err) {
      setError(errorMessage(err, 'Unable to load applications.'))
    } finally {
      setLoading(false)
    }
  }, [tenantId])

  useEffect(() => {
    setMessage('')
    void load()
  }, [load])

  /** The session lists its own tenant's applications, so changing them must refresh it for the nav to follow. */
  const afterChange = async () => {
    await load()
    if (tenantId === user?.tenantId) await refreshSession()
  }

  const findApp = useCallback(
    (code: ApplicationCode) => apps.find((a) => a.applicationCode === code),
    [apps],
  )

  const enable = async (code: ApplicationCode) => {
    if (!tenantId) return
    setBusyCode(code)
    setMessage('')
    setError('')
    try {
      const existing = findApp(code)
      if (existing) {
        await changeTenantApplicationStatus(existing.id, 'ENABLED')
      } else {
        await createTenantApplication({ tenantId, applicationCode: code, status: 'ENABLED' })
      }
      setMessage(`${APPLICATION_META[code].name} enabled.`)
      await afterChange()
    } catch (err) {
      setError(errorMessage(err, 'Unable to enable application.'))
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
    setError('')
    try {
      await changeTenantApplicationStatus(existing.id, 'DISABLED')
      setMessage(`${APPLICATION_META[code].name} disabled.`)
      await afterChange()
    } catch (err) {
      setError(errorMessage(err, 'Unable to disable application.'))
    } finally {
      setBusyCode(null)
    }
  }

  return { apps, loading, error, message, busyCode, findApp, enable, disable }
}
