import { ShoppingCart } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '../components/button'
import { EmptyState } from '../components/empty_state'
import { ProductImage } from '../components/product_image'
import { useCart } from '../hooks/use_cart'
import { createOrder } from '../services/order_service'
import { getErrorMessage } from '../utils/api_error'
import { getButtonClasses } from '../utils/button_styles'
import { formatCurrency } from '../utils/format'
import { saveLastOrder } from '../utils/last_order_storage'

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { items, totalItems, totalPrice, clearCart, syncWithServer } = useCart()
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    syncWithServer().then((notices) => {
      notices.forEach((notice) => toast.error(notice))
    })
  }, [syncWithServer])

  async function handlePlaceOrder() {
    if (isSubmitting || items.length === 0) {
      return
    }
    setIsSubmitting(true)

    try {
      // Backend menghitung ulang harga dari database, jadi hanya id dan quantity yang dikirim
      const order = await createOrder(
        items.map((item) => ({ product_id: item.productId, quantity: item.quantity })),
      )
      saveLastOrder(order)
      navigate('/order-success', { replace: true })
      clearCart()
    } catch (error) {
      toast.error(getErrorMessage(error))
      // Stock atau produk mungkin berubah, perbarui cart supaya user bisa mencoba lagi
      const notices = await syncWithServer()
      notices.forEach((notice) => toast.error(notice))
    } finally {
      setIsSubmitting(false)
    }
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingCart}
        title="Belum ada barang untuk dibayar"
        description="Keranjang Anda masih kosong. Pilih produk terlebih dahulu."
        action={
          <Link to="/" className={getButtonClasses('primary')}>
            Lihat produk
          </Link>
        }
      />
    )
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold tracking-tight text-secondary sm:text-3xl">Pembayaran</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-line bg-white shadow-sm lg:col-span-2">
          <h2 className="border-b border-line p-4 font-semibold text-secondary">
            Your items
          </h2>
          <ul className="divide-y divide-line">
            {items.map((item) => (
              <li key={item.productId} className="flex items-center gap-4 p-4">
                <ProductImage
                  src={item.image}
                  alt={item.name}
                  className="size-16 rounded-lg"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 font-medium text-secondary">{item.name}</p>
                  <p className="mt-1 text-sm text-muted">
                    {item.quantity} x {formatCurrency(item.price)}
                  </p>
                </div>
                <p className="font-semibold text-secondary">
                  {formatCurrency(item.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <aside className="h-fit space-y-4 rounded-2xl border border-line bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-secondary">Ringkasan pembayaran</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Jumlah barang</dt>
              <dd className="font-medium">{totalItems}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base">
              <dt className="font-semibold text-secondary">Total</dt>
              <dd className="font-semibold text-secondary">
                {formatCurrency(totalPrice)}
              </dd>
            </div>
          </dl>
          <Button className="w-full" onClick={handlePlaceOrder} isLoading={isSubmitting}>
            Buat pesanan
          </Button>
          <p className="text-xs text-muted">
            Harga dan stok akan diperiksa kembali saat pesanan dibuat.
          </p>
          <Link to="/cart" className={getButtonClasses('ghost', 'w-full')}>
            Kembali ke keranjang
          </Link>
        </aside>
      </div>
    </div>
  )
}
