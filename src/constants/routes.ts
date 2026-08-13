export const ROUTES = {
  HOME: '/',
  ABOUT: '/about',
  CONTACT: '/contact',
  LOGIN: '/login',
  PRODUCTS: '/products',
  CART: '/cart',
  PAYMENT: '/payment',
  SHIPPING: '/shipping',
  ORDERS: '/orders',
} as const

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES]
