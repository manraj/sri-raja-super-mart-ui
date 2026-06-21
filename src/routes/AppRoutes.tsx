import { lazy } from 'react'
import { createBrowserRouter, type RouteObject } from 'react-router-dom'
import { AppLayout } from '../components/layout'
import { ROUTES } from '../constants'

const HomePage = lazy(() =>
  import('../pages/HomePage').then((m) => ({ default: m.HomePage })),
)
const AboutPage = lazy(() =>
  import('../pages/AboutPage').then((m) => ({ default: m.AboutPage })),
)
const LoginPage = lazy(() =>
  import('../pages/LoginPage').then((m) => ({ default: m.LoginPage })),
)
const ProductsPage = lazy(() =>
  import('../pages/ProductsPage').then((m) => ({ default: m.ProductsPage })),
)
const CartPage = lazy(() =>
  import('../pages/CartPage').then((m) => ({ default: m.CartPage })),
)
const PaymentPage = lazy(() =>
  import('../pages/PaymentPage').then((m) => ({ default: m.PaymentPage })),
)
const ShippingPage = lazy(() =>
  import('../pages/ShippingPage').then((m) => ({ default: m.ShippingPage })),
)
const NotFoundPage = lazy(() =>
  import('../pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
)

export const appRoutes: RouteObject[] = [
  {
    path: ROUTES.HOME,
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: ROUTES.ABOUT.slice(1), element: <AboutPage /> },
      { path: ROUTES.LOGIN.slice(1), element: <LoginPage /> },
      { path: ROUTES.PRODUCTS.slice(1), element: <ProductsPage /> },
      { path: ROUTES.CART.slice(1), element: <CartPage /> },
      { path: ROUTES.PAYMENT.slice(1), element: <PaymentPage /> },
      { path: ROUTES.SHIPPING.slice(1), element: <ShippingPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

export const router = createBrowserRouter(appRoutes)
