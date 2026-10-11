import { useEffect, useSyncExternalStore } from 'react'
import { BackendApiError } from '../../integrations/backend'
import { getTenantConfiguration } from '../../integrations/backend/organization/organizationApi'
import {
  ONLINE_STORE_CAPABILITY,
  type NodeLevel,
  type TenantConfiguration,
  type TenantNodeType,
} from '../../integrations/backend/organization/organization.types'
import { friendlyApiError, labelEnum } from '../../utils/organizationLabels'

type TenantConfigurationState = {
  configuration: TenantConfiguration | null
  loading: boolean
  error: string
}

const IDLE: TenantConfigurationState = { configuration: null, loading: false, error: '' }
const LOADING: TenantConfigurationState = { configuration: null, loading: true, error: '' }

/** Shared across pages and the labels context; a SUPER_ADMIN's edit must reach all of them at once. */
const states = new Map<string, TenantConfigurationState>()
const listeners = new Set<() => void>()

function setState(tenantId: string, state: TenantConfigurationState): void {
  states.set(tenantId, state)
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function ensureLoaded(tenantId: string): void {
  const current = states.get(tenantId)
  if (current && !current.error) return
  setState(tenantId, LOADING)
  getTenantConfiguration(tenantId)
    .then((configuration) => setState(tenantId, { configuration, loading: false, error: '' }))
    .catch((err) => {
      const error =
        err instanceof BackendApiError ? friendlyApiError(err.message, err.status) : 'Unable to load tenant types.'
      setState(tenantId, { configuration: null, loading: false, error })
    })
}

/** Publishes a configuration the caller just saved. */
export function storeTenantConfiguration(configuration: TenantConfiguration): void {
  setState(configuration.tenantId, { configuration, loading: false, error: '' })
}

export function typesAtLevel(configuration: TenantConfiguration | null, level: NodeLevel): TenantNodeType[] {
  return configuration?.types.filter((type) => type.level === level) ?? []
}

/** Display name of a type code; falls back to the code when the tenant no longer allows the type. */
export function typeName(configuration: TenantConfiguration | null, typeCode: string): string {
  return configuration?.types.find((type) => type.typeCode === typeCode)?.name ?? labelEnum(typeCode)
}

export function isStoreType(configuration: TenantConfiguration | null, typeCode: string): boolean {
  return Boolean(
    configuration?.types.some(
      (type) => type.typeCode === typeCode && type.capabilities.includes(ONLINE_STORE_CAPABILITY),
    ),
  )
}

/** Allowed node types of a tenant (labels, capabilities); idle while `tenantId` is null. */
export function useTenantConfiguration(tenantId: string | null | undefined): TenantConfigurationState {
  useEffect(() => {
    if (tenantId) ensureLoaded(tenantId)
  }, [tenantId])

  const state = useSyncExternalStore(subscribe, () => (tenantId ? states.get(tenantId) : undefined))
  if (!tenantId) return IDLE
  return state ?? LOADING
}
