import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { AccessScopeSwitcherProvider } from '../../../features/accessScope/AccessScopeSwitcherContext'
import { AdminStoreProvider } from '../../../features/store/AdminStoreContext'
import { PageLoader } from '../../common/PageLoader'
import { AdminLayout } from './AdminLayout'

export function AdminAppLayout() {
  return (
    <AccessScopeSwitcherProvider>
      <AdminStoreProvider>
        <AdminLayout>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </AdminLayout>
      </AdminStoreProvider>
    </AccessScopeSwitcherProvider>
  )
}
