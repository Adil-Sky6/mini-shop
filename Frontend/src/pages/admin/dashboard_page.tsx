import { Package, Receipt, ShoppingBasket } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../../components/empty_state'
import { ErrorState } from '../../components/error_state'
import { useRequest } from '../../hooks/use_request'
import { fetchDashboard } from '../../services/admin_service'
import { TABLE_CELL, TABLE_HEAD_CELL } from '../../utils/table_styles'
import { formatCurrency, formatDate } from '../../utils/format'

interface StatCardProps {
  label: string
  value: number
  icon: LucideIcon
}

function StatCard({ label, value, icon: Icon }: StatCardProps) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-sm">
      <div className="flex size-11 items-center justify-center rounded-lg bg-blue-50 text-primary">
        <Icon className="size-5" aria-hidden="true" />
      </div>
      <div>
        <p className="text-sm text-muted">{label}</p>
        <p className="text-2xl font-bold tracking-tight text-secondary sm:text-3xl">
          {value.toLocaleString('id-ID')}
        </p>
      </div>
    </div>
  )
}

export default function AdminDashboardPage() {
  const [reloadKey, setReloadKey] = useState(0)
  const state = useRequest(`dashboard|${reloadKey}`, (signal) => fetchDashboard(signal))

  return (
    <div className="space-y-7">
      <h1 className="text-2xl font-bold tracking-tight text-secondary sm:text-3xl">Ringkasan</h1>

      {state.status === 'loading' && (
        <div className="grid animate-pulse gap-4 sm:grid-cols-3" aria-hidden="true">
          {[0, 1, 2].map((index) => (
            <div key={index} className="h-24 rounded-xl bg-slate-100" />
          ))}
        </div>
      )}

      {state.status === 'error' && (
        <ErrorState
          message={state.message}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      )}

      {state.status === 'success' && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Jumlah produk"
              value={state.data.total_products}
              icon={Package}
            />
            <StatCard
              label="Jumlah pesanan"
              value={state.data.total_orders}
              icon={Receipt}
            />
            <StatCard
              label="Barang terjual"
              value={state.data.total_items_sold}
              icon={ShoppingBasket}
            />
          </div>

          <section className="rounded-2xl border border-line bg-white shadow-sm shadow-slate-900/[0.03]">
            <div className="flex items-center justify-between border-b border-line p-4">
              <h2 className="font-semibold text-secondary">Pesanan terbaru</h2>
              <Link
                to="/admin/orders"
                className="text-sm font-medium text-primary hover:underline"
              >
                Lihat semua
              </Link>
            </div>

            {state.data.recent_orders.length === 0 ? (
              <div className="p-4">
                <EmptyState
                  icon={Receipt}
                  title="Belum ada pesanan"
                  description="Pesanan pelanggan akan tampil di sini."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-line">
                      <th className={TABLE_HEAD_CELL}>Nomor pesanan</th>
                      <th className={TABLE_HEAD_CELL}>Tanggal</th>
                      <th className={TABLE_HEAD_CELL}>Jumlah barang</th>
                      <th className={`${TABLE_HEAD_CELL} text-right`}>Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {state.data.recent_orders.map((order) => (
                      <tr key={order.id}>
                        <td className={TABLE_CELL}>
                          <Link
                            to={`/admin/orders/${order.id}`}
                            className="font-medium text-primary hover:underline"
                          >
                            {order.order_number}
                          </Link>
                        </td>
                        <td className={TABLE_CELL}>{formatDate(order.created_at)}</td>
                        <td className={TABLE_CELL}>{order.total_items}</td>
                        <td className={`${TABLE_CELL} text-right font-medium`}>
                          {formatCurrency(order.total_price)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
