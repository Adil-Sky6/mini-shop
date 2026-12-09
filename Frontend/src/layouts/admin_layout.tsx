import { LayoutDashboard, LogOut, Package, Receipt, Store } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ScrollToTop } from '../components/scroll_to_top'
import { useAuth } from '../hooks/use_auth'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { to: '/admin', label: 'Ringkasan', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Produk', icon: Package },
  { to: '/admin/orders', label: 'Pesanan', icon: Receipt },
  { to: '/', label: 'Kembali ke toko', icon: Store, end: true },
]

export function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    // Pindah ke halaman login lebih dulu supaya route guard tidak menyimpan halaman ini sebagai tujuan
    navigate('/admin/login', { replace: true })
    toast.success('Anda berhasil keluar.')
    void logout()
  }

  return (
    <div className="flex min-h-screen flex-col bg-background md:flex-row">
      <ScrollToTop />

      <aside className="flex flex-col bg-secondary text-white md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0">
        <div className="border-b border-white/10 px-5 py-5 text-lg font-bold tracking-tight md:py-7">Area admin MiniShop</div>
        <nav className="flex gap-2 overflow-x-auto px-3 py-3 md:flex-1 md:flex-col md:gap-1 md:py-5">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex min-h-11 shrink-0 cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${
                  isActive && to !== '/'
                    ? 'bg-white/10 text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon className="size-5" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4">
          {user && (
            <div className="mb-2 px-3">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-slate-300">{user.email}</p>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
          >
            <LogOut className="size-5" aria-hidden="true" />
            Keluar
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-9">
        <Outlet />
      </main>
    </div>
  )
}
