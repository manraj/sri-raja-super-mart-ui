import { lazy } from 'react'
import { Navigate, type RouteObject } from 'react-router-dom'
import { AdminRoute } from '../components/admin/AdminRoute'
import { AdminAppLayout } from '../components/admin/layout/AdminAppLayout'

const AdminProductsPage = lazy(() =>
  import('../pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage })),
)
const AdminProductFormPage = lazy(() =>
  import('../pages/admin/AdminProductFormPage').then((m) => ({ default: m.AdminProductFormPage })),
)
const AdminProductPreviewPage = lazy(() =>
  import('../pages/admin/AdminProductPreviewPage').then((m) => ({ default: m.AdminProductPreviewPage })),
)

export const adminRoutes: RouteObject[] = [
  {
    path: '/admin',
    element: <AdminRoute />,
    children: [
      {
        element: <AdminAppLayout />,
        children: [
          { index: true, element: <Navigate to="/admin/products" replace /> },
          { path: 'products', element: <AdminProductsPage /> },
          { path: 'products/new', element: <AdminProductFormPage /> },
          { path: 'products/:productId/edit', element: <AdminProductFormPage /> },
          { path: 'products/:productId/preview', element: <AdminProductPreviewPage /> },
        ],
      },
    ],
  },
]
