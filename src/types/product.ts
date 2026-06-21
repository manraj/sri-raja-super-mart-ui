export type ProductCategory =
  | 'vegetables'
  | 'fruits'
  | 'grocery'
  | 'snacks'
  | 'dairy'

export interface Product {
  id: string
  name: string
  category: ProductCategory
  image: string
  price: number
}
