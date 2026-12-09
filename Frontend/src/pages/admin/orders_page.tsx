import { Receipt } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../../components/empty_state'
import { ErrorState } from '../../components/error_state'
import { Pagination } from '../../components/pagination'
import { useRequest } from '../../hooks/use_request'
import { fetchAdminOrders } from '../../services/admin_service'
import { getButtonClasses } from '../../utils/button_styles'
import { formatCurrency, formatDate } from '../../utils/format'
import { TABLE_CELL, TABLE_HEAD_CELL } from '../../utils/table_styles'

const ORDERS_PER_PAGE = 10

export default function AdminOrdersPage() {
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const state = useRequest(`orders|${page}|${reloadKey}`, (signal) =>
    fetchAdminOrders(page, ORDERS_PER_PAGE, signal),
  )

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-secondary sm:text-3xl">Pesanan</h1>

      {state.status === 'loading' && (
        <div
          className="animate-pulse space-y-2 rounded-2xl border border-line bg-white shadow-sm shadow-slate-900/[0.03] p-4"
          aria-hidden="true"
        >
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="h-12 rounded bg-slate-100" />
          ))}
        </div>
      )}

      {state.status === 'error' && (
        <ErrorState
          message={state.message}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      )}

      {state.status === 'success' && state.data.data.length === 0 && (
        <EmptyState
          icon={Receipt}
          title="Belum ada pesanan"
          description="Pesanan pelanggan akan tampil di sini."
        />
      )}

      {state.status === 'success' && state.data.data.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-sm shadow-slate-900/[0.03]">
            <table className="w-full">
              <thead>
                <tr className="border-b border-line">
                  <th className={TABLE_HEAD_CELL}>Nomor pesanan</th>
                  <th className={TABLE_HEAD_CELL}>Tanggal</th>
                  <th className={`${TABLE_HEAD_CELL} text-right`}>Jumlah barang</th>
                  <th className={`${TABLE_HEAD_CELL} text-right`}>Total</th>
                  <th className={`${TABLE_HEAD_CELL} text-right`}>Rincian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {state.data.data.map((order) => (
                  <tr key={order.id}>
                    <td className={`${TABLE_CELL} font-medium text-secondary`}>
                      {order.order_number}
                    </td>
                    <td className={TABLE_CELL}>{formatDate(order.created_at)}</td>
                    <td className={`${TABLE_CELL} text-right`}>{order.total_items}</td>
                    <td className={`${TABLE_CELL} text-right font-medium`}>
                      {formatCurrency(order.total_price)}
                    </td>
                    <td className={TABLE_CELL}>
                      <div className="flex justify-end">
                        <Link
                          to={`/admin/orders/${order.id}`}
                          className={getButtonClasses('secondary', 'px-3 py-1.5')}
                        >
                          View
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={state.data.meta.current_page}
            lastPage={state.data.meta.last_page}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  )
}
