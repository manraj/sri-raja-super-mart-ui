import { useEffect, useState } from 'react'
import { BackendApiError } from '../../integrations/backend'
import { listBusinessDomains, listNodeTypes } from '../../integrations/backend/organization/organizationApi'
import type { BusinessDomain, NodeType } from '../../integrations/backend/organization/organization.types'
import { friendlyApiError } from '../../utils/organizationLabels'

/** Platform catalog: business domains (type templates) and every node type a tenant can allow. */
export function useNodeTypeCatalog() {
  const [domains, setDomains] = useState<BusinessDomain[]>([])
  const [nodeTypes, setNodeTypes] = useState<NodeType[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    void Promise.all([listBusinessDomains(), listNodeTypes()])
      .then(([domainList, typeList]) => {
        if (cancelled) return
        setDomains(domainList)
        setNodeTypes(typeList)
      })
      .catch((err) => {
        if (cancelled) return
        setError(
          err instanceof BackendApiError
            ? friendlyApiError(err.message, err.status)
            : 'Unable to load business domains.',
        )
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  return { domains, nodeTypes, loading, error }
}
