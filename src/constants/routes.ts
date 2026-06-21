export const ROUTES = {
  HOME: '/',
  ABOUT: '/about',
  LOGIN: '/login',
  PRODUCTS: '/products',
  CART: '/cart',
  PAYMENT: '/payment',
  SHIPPING: '/shipping',
} as const

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES]
