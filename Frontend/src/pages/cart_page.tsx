import { ShoppingCart, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '../components/button'
import { ConfirmDialog } from '../components/confirm_dialog'
import { EmptyState } from '../components/empty_state'
import { ProductImage } from '../components/product_image'
import { QuantitySelector } from '../components/quantity_selector'
import { useCart } from '../hooks/use_cart'
import { getButtonClasses } from '../utils/button_styles'
import { formatCurrency } from '../utils/format'

export default function CartPage() {
  const {
    items,
    totalItems,
    totalPrice,
    updateQuantity,
    removeItem,
    clearCart,
    syncWithServer,
  } = useCart()
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false)

  // Cek stok dan harga terbaru, produk yang dihapus atau habis dikeluarkan dari cart
  useEffect(() => {
    syncWithServer().then((notices) => {
      notices.forEach((notice) => toast.error(notice))
    })
  }, [syncWithServer])

  function handleClearCart() {
    clearCart()
    setIsClearDialogOpen(false)
    toast.success('Keranjang berhasil dikosongkan')
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingCart}
        title="Keranjang Anda masih kosong"
        description="Pilih produk yang Anda suka. Produk akan muncul di sini."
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
      <div className="flex items-end justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight text-secondary sm:text-3xl">Keranjang belanja</h1>
        <Button variant="ghost" onClick={() => setIsClearDialogOpen(true)}>
          <Trash2 className="size-4" aria-hidden="true" />
          Kosongkan keranjang
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <ul className="divide-y divide-line rounded-2xl border border-line bg-white shadow-sm lg:col-span-2">
          {items.map((item) => (
            <li key={item.productId} className="flex gap-4 p-4">
              <Link to={`/products/${item.productId}`} className="shrink-0">
                <ProductImage
                  src={item.image}
                  alt={item.name}
                  className="size-20 rounded-lg sm:size-24"
                />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:justify-between">
                <div className="min-w-0">
                  <Link
                    to={`/products/${item.productId}`}
                    className="line-clamp-2 font-medium text-secondary hover:text-primary"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 text-sm text-muted">
                    {formatCurrency(item.price)} per barang
                  </p>
                  <div className="mt-3">
                    <QuantitySelector
                      value={item.quantity}
                      max={item.stock}
                      onChange={(value) => updateQuantity(item.productId, value)}
                      label={`Quantity for ${item.name}`}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <p className="font-semibold text-secondary">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      removeItem(item.productId)
                      toast.success(`${item.name} dihapus dari keranjang`)
                    }}
                    className="flex min-h-11 cursor-pointer items-center gap-1 text-sm text-muted transition-colors hover:text-danger focus-visible:outline-2 focus-visible:outline-primary"
                    aria-label={`Delete ${item.name} from cart`}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    Hapus
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit space-y-4 rounded-2xl border border-line bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-secondary">Ringkasan belanja</h2>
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
          <Link to="/checkout" className={getButtonClasses('primary', 'w-full')}>
            Lanjut ke pembayaran
          </Link>
          <Link to="/" className={getButtonClasses('ghost', 'w-full')}>
            Lanjut belanja
          </Link>
        </aside>
      </div>

      <ConfirmDialog
        open={isClearDialogOpen}
        title="Kosongkan keranjang?"
        description="Semua produk will be dihapus dari keranjang from your cart."
        confirmLabel="Kosongkan keranjang"
        onConfirm={handleClearCart}
        onCancel={() => setIsClearDialogOpen(false)}
      />
    </div>
  )
}
