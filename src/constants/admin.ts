export const ADMIN_ROUTES = {
  ROOT: '/admin',
  PRODUCTS: '/admin/products',
  PRODUCT_NEW: '/admin/products/new',
  productEdit: (id: string) => `/admin/products/${id}/edit`,
  productPreview: (id: string) => `/admin/products/${id}/preview`,
} as const

export const ADMIN_API = {
  products: '/admin/ecommerce/v1/products',
  categories: '/admin/ecommerce/v1/categories',
} as const

export const STOREFRONT_API = {
  products: '/ecommerce/v1/products',
} as const
