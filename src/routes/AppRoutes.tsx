import { lazy } from 'react'
import { createBrowserRouter, type RouteObject } from 'react-router-dom'
import { RouteErrorFallback } from '../components/common'
import { AppLayout } from '../components/layout'
import { ROUTES } from '../constants'
import { adminRoutes } from './adminRoutes'

const HomePage = lazy(() =>
  import('../pages/HomePage').then((m) => ({ default: m.HomePage })),
)
const AboutPage = lazy(() =>
  import('../pages/AboutPage').then((m) => ({ default: m.AboutPage })),
)
const ContactPage = lazy(() =>
  import('../pages/ContactPage').then((m) => ({ default: m.ContactPage })),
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
const OrdersPage = lazy(() =>
  import('../pages/OrdersPage').then((m) => ({ default: m.OrdersPage })),
)
const NotFoundPage = lazy(() =>
  import('../pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
)

export const appRoutes: RouteObject[] = [
  {
    path: ROUTES.HOME,
    element: <AppLayout />,
    errorElement: <RouteErrorFallback />,
    children: [
      { index: true, element: <HomePage /> },
      { path: ROUTES.ABOUT.slice(1), element: <AboutPage /> },
      { path: ROUTES.CONTACT.slice(1), element: <ContactPage /> },
      { path: ROUTES.LOGIN.slice(1), element: <LoginPage /> },
      { path: ROUTES.PRODUCTS.slice(1), element: <ProductsPage /> },
      { path: ROUTES.CART.slice(1), element: <CartPage /> },
      { path: ROUTES.PAYMENT.slice(1), element: <PaymentPage /> },
      { path: ROUTES.SHIPPING.slice(1), element: <ShippingPage /> },
      { path: ROUTES.ORDERS.slice(1), element: <OrdersPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  ...adminRoutes,
]

export const router = createBrowserRouter(appRoutes)
