import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { PageLoader } from '../common/PageLoader'
import { ROUTES } from '../../constants'
import { useAuth } from '../../features/auth/AuthContext'

export function AdminRoute() {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <PageLoader />
  }

  if (!user) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}
