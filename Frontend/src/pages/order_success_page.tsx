import { CheckCircle2 } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import { getButtonClasses } from '../utils/button_styles'
import { formatCurrency, formatDate } from '../utils/format'
import { loadLastOrder } from '../utils/last_order_storage'

export default function OrderSuccessPage() {
  const order = loadLastOrder()

  // Tanpa data order (misalnya dibuka langsung lewat URL), kembali ke katalog
  if (!order) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-col items-center text-center">
        <CheckCircle2 className="size-14 text-success" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-secondary sm:text-3xl">Pesanan berhasil dibuat</h1>
        <p className="mt-1 text-sm text-muted">
          Terima kasih, pesanan Anda sudah tercatat.
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-line bg-white shadow-sm shadow-slate-900/[0.03] p-5 text-sm">
        <div>
          <dt className="text-muted">Nomor pesanan</dt>
          <dd className="mt-1 font-semibold text-secondary">{order.order_number}</dd>
        </div>
        <div>
          <dt className="text-muted">Tanggal pesanan</dt>
          <dd className="mt-1 font-semibold text-secondary">
            {formatDate(order.created_at)}
          </dd>
        </div>
      </dl>

      <section className="rounded-2xl border border-line bg-white shadow-sm shadow-slate-900/[0.03]">
        <h2 className="border-b border-line p-4 font-semibold text-secondary">Barang pesanan</h2>
        <ul className="divide-y divide-line">
          {(order.items ?? []).map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-4 p-4">
              <div className="min-w-0">
                <p className="font-medium text-secondary">{item.product_name}</p>
                <p className="mt-1 text-sm text-muted">
                  {item.quantity} x {formatCurrency(item.price)}
                </p>
              </div>
              <p className="font-semibold text-secondary">
                {formatCurrency(item.subtotal)}
              </p>
            </li>
          ))}
        </ul>
        <div className="flex justify-between border-t border-line p-4 text-base">
          <span className="font-semibold text-secondary">Total</span>
          <span className="font-semibold text-secondary">
            {formatCurrency(order.total_price)}
          </span>
        </div>
      </section>

      <div className="flex justify-center">
        <Link to="/" className={getButtonClasses('primary')}>
          Kembali ke toko
        </Link>
      </div>
    </div>
  )
}
