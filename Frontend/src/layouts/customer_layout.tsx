import { ShoppingBag, ShoppingCart } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { ScrollToTop } from '../components/scroll_to_top'
import { useCart } from '../hooks/use_cart'

export function CustomerLayout() {
  const { totalItems } = useCart()

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />

      <header className="sticky top-0 z-20 border-b border-line/80 bg-white/90 shadow-sm shadow-slate-900/[0.02] backdrop-blur">
        <div className="mx-auto flex min-h-[4.5rem] max-w-7xl flex-wrap items-center justify-between gap-x-2 gap-y-1 px-3 py-2 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-lg font-bold tracking-tight text-secondary"
          >
            <ShoppingBag className="size-6 rounded-lg bg-blue-50 p-1 text-primary" aria-hidden="true" />
            MiniShop
          </Link>

          <nav className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-2">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `min-h-11 whitespace-nowrap rounded-xl px-1.5 py-2 text-xs font-semibold transition-colors sm:px-3.5 sm:text-sm ${
                  isActive ? 'bg-blue-50 text-primary' : 'text-muted hover:bg-slate-50 hover:text-ink'
                }`
              }
            >
              Belanja
            </NavLink>
            <NavLink
              to="/admin"
              className="flex min-h-11 items-center whitespace-nowrap rounded-xl px-1.5 py-2 text-xs font-semibold text-muted transition-colors hover:bg-slate-50 hover:text-ink sm:px-3.5 sm:text-sm"
            >
              Admin
            </NavLink>
            <Link
              to="/cart"
              className="relative flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-line bg-white p-2 text-ink transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-primary"
              aria-label={`Keranjang, ${totalItems} ${totalItems === 1 ? 'barang' : 'barang'}`}
            >
              <ShoppingCart className="size-5" aria-hidden="true" />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold text-white">
                  {totalItems}
                </span>
              )}
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>

      <footer className="mt-12 border-t border-line/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-7 text-sm text-muted sm:px-6 lg:px-8">
          MiniShop · Temukan produk untuk kebutuhan Anda.
        </div>
      </footer>
    </div>
  )
}
