import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { PageLoader } from '../../common/PageLoader'
import { AdminLayout } from './AdminLayout'

export function AdminAppLayout() {
  return (
    <AdminLayout>
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
    </AdminLayout>
  )
}
