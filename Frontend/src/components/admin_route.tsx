import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/use_auth'
import { FullPageLoader } from './full_page_loader'

// Halaman admin baru tampil setelah status login terverifikasi oleh backend
export function AdminRoute() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'checking') {
    return <FullPageLoader label="Checking your session" />
  }

  if (status === 'unauthenticated') {
    return <Navigate to="/admin/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
