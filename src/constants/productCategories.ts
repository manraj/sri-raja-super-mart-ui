import type { ProductCategory } from '../types/product'

export const PRODUCT_CATEGORIES: {
  id: ProductCategory
  label: string
}[] = [
  { id: 'vegetables', label: 'Vegetables' },
  { id: 'fruits', label: 'Fruits' },
  { id: 'grocery', label: 'Grocery' },
  { id: 'snacks', label: 'Snacks' },
  { id: 'dairy', label: 'Dairy' },
]
