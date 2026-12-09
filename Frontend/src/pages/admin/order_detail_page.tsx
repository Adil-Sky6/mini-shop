import { ArrowLeft, Receipt } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EmptyState } from '../../components/empty_state'
import { ErrorState } from '../../components/error_state'
import { useRequest } from '../../hooks/use_request'
import { fetchAdminOrder } from '../../services/admin_service'
import { isNotFoundError } from '../../utils/api_error'
import { getButtonClasses } from '../../utils/button_styles'
import { formatCurrency, formatDate } from '../../utils/format'
import { TABLE_CELL, TABLE_HEAD_CELL } from '../../utils/table_styles'

export default function AdminOrderDetailPage() {
  const { id = '' } = useParams()
  const [reloadKey, setReloadKey] = useState(0)
  const state = useRequest(`order|${id}|${reloadKey}`, (signal) =>
    fetchAdminOrder(id, signal),
  )

  return (
    <div className="space-y-6">
      <Link
        to="/admin/orders"
        className="inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to orders
      </Link>

      {state.status === 'loading' && (
        <div className="animate-pulse space-y-4" aria-hidden="true">
          <div className="h-8 w-1/3 rounded bg-slate-100" />
          <div className="h-48 rounded-xl bg-slate-100" />
        </div>
      )}

      {state.status === 'error' && isNotFoundError(state.error) && (
        <EmptyState
          icon={Receipt}
          title="Order not found"
          action={
            <Link to="/admin/orders" className={getButtonClasses('primary')}>
              Back to orders
            </Link>
          }
        />
      )}

      {state.status === 'error' && !isNotFoundError(state.error) && (
        <ErrorState
          message={state.message}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      )}

      {state.status === 'success' && (
        <>
          <div>
            <h1 className="text-2xl font-semibold text-secondary">
              {state.data.order_number}
            </h1>
            <p className="mt-1 text-sm text-muted">
              Placed on {formatDate(state.data.created_at)}
            </p>
          </div>

          <section className="overflow-x-auto rounded-xl border border-line bg-surface">
            <table className="w-full">
              <thead>
                <tr className="border-b border-line">
                  <th className={TABLE_HEAD_CELL}>Product</th>
                  <th className={`${TABLE_HEAD_CELL} text-right`}>Unit price</th>
                  <th className={`${TABLE_HEAD_CELL} text-right`}>Quantity</th>
                  <th className={`${TABLE_HEAD_CELL} text-right`}>Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {(state.data.items ?? []).map((item) => (
                  <tr key={item.id}>
                    <td className={TABLE_CELL}>
                      <span className="font-medium text-secondary">
                        {item.product_name}
                      </span>
                      {item.product_id === null && (
                        <span className="ml-2 text-xs text-muted">(product removed)</span>
                      )}
                    </td>
                    <td className={`${TABLE_CELL} text-right`}>
                      {formatCurrency(item.price)}
                    </td>
                    <td className={`${TABLE_CELL} text-right`}>{item.quantity}</td>
                    <td className={`${TABLE_CELL} text-right font-medium`}>
                      {formatCurrency(item.subtotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-line">
                  <td
                    colSpan={3}
                    className={`${TABLE_CELL} text-right font-semibold text-secondary`}
                  >
                    Total
                  </td>
                  <td className={`${TABLE_CELL} text-right font-semibold text-secondary`}>
                    {formatCurrency(state.data.total_price)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </section>
        </>
      )}
    </div>
  )
}
