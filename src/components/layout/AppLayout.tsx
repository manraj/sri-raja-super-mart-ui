import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { PageLoader } from '../common/PageLoader'
import { MainLayout } from './MainLayout'

export function AppLayout() {
  return (
    <MainLayout>
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
    </MainLayout>
  )
}
