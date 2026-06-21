import { useMemo, useState } from 'react'
import type { Product } from '../../types/product'

export function useProductSearch(catalog: Product[]) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return catalog
    return catalog.filter((product) => product.name.toLowerCase().includes(normalized))
  }, [catalog, query])

  return { query, setQuery, filtered }
}
