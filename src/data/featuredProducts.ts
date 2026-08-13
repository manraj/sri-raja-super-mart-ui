import { getProductById, products } from './products'
import { homeFeaturedProductIds } from './homeContent'
import type { Product } from '../types/product'

export function getFeaturedProducts(
  ids: readonly string[] = homeFeaturedProductIds,
  catalog: Product[] = products,
): Product[] {
  return ids
    .map((id) => getProductById(id, catalog))
    .filter((product): product is Product => product != null)
}
