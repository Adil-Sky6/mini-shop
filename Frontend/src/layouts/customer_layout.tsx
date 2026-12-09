import { ShoppingBag, ShoppingCart } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { ScrollToTop } from '../components/scroll_to_top'
import { useCart } from '../hooks/use_cart'

export function CustomerLayout() {
  const { totalItems } = useCart()

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />

      <header className="sticky top-0 z-20 border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            to="/"
            className="flex items-center gap-2 text-lg font-semibold text-secondary"
          >
            <ShoppingBag className="size-6 text-primary" aria-hidden="true" />
            MiniShop
          </Link>

          <nav className="flex items-center gap-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'text-primary' : 'text-muted hover:text-ink'
                }`
              }
            >
              Shop
            </NavLink>
            <NavLink
              to="/admin"
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-ink"
            >
              Admin
            </NavLink>
            <Link
              to="/cart"
              className="relative rounded-lg p-2 text-ink transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-primary"
              aria-label={`Cart, ${totalItems} ${totalItems === 1 ? 'item' : 'items'}`}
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

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-muted sm:px-6">
          MiniShop, a simple store built as a technical test.
        </div>
      </footer>
    </div>
  )
}
