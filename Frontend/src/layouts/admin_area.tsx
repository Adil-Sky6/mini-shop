import { Outlet } from 'react-router-dom'
import { AuthProvider } from '../contexts/auth_provider'

// Pembungkus semua route /admin supaya status login hanya diperiksa di area admin
export function AdminArea() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  )
}
