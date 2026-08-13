import type { ProductCategory } from './product'

export interface HomeCategoryItem {
  id: ProductCategory
  label: string
  description: string
  image: string
}

export interface HomeServiceBenefit {
  id: string
  title: string
  description: string
}

export interface HomeSectionIntro {
  title: string
  subtitle: string
}
