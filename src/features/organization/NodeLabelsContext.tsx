import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { useAuth } from '../auth/AuthContext'
import { DEFAULT_NODE_LABELS, buildNodeLabels, type NodeLabels } from './nodeLabels'
import { useTenantConfiguration } from './useTenantConfiguration'

const NodeLabelsContext = createContext<NodeLabels | null>(null)

export function NodeLabelsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const { configuration } = useTenantConfiguration(user?.tenantId)
  const insideOrganization = Boolean(user?.organizationId)
  const value = useMemo(
    () => buildNodeLabels(configuration, insideOrganization),
    [configuration, insideOrganization],
  )
  return <NodeLabelsContext.Provider value={value}>{children}</NodeLabelsContext.Provider>
}

/** Generic words ("Organization", "Unit") outside the admin area, where no tenant labels apply. */
export function useNodeLabels(): NodeLabels {
  return useContext(NodeLabelsContext) ?? DEFAULT_NODE_LABELS
}
