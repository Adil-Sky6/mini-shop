import { ArrowLeft, PackageX, ShoppingCart } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '../components/button'
import { EmptyState } from '../components/empty_state'
import { ErrorState } from '../components/error_state'
import { ProductImage } from '../components/product_image'
import { QuantitySelector } from '../components/quantity_selector'
import { StockBadge } from '../components/stock_badge'
import { useCart } from '../hooks/use_cart'
import { useRequest } from '../hooks/use_request'
import { fetchProduct } from '../services/product_service'
import type { Product } from '../types'
import { getButtonClasses } from '../utils/button_styles'
import { isNotFoundError } from '../utils/api_error'
import { formatCurrency } from '../utils/format'

export default function ProductDetailPage() {
  const { id = '' } = useParams()
  const [reloadKey, setReloadKey] = useState(0)
  const state = useRequest(`${id}|${reloadKey}`, (signal) => fetchProduct(id, signal))

  if (state.status === 'loading') {
    return (
      <div className="grid animate-pulse gap-8 md:grid-cols-2" aria-hidden="true">
        <div className="aspect-square rounded-xl bg-slate-100" />
        <div className="space-y-4">
          <div className="h-4 w-1/4 rounded bg-slate-100" />
          <div className="h-8 w-3/4 rounded bg-slate-100" />
          <div className="h-6 w-1/3 rounded bg-slate-100" />
          <div className="h-24 rounded bg-slate-100" />
        </div>
      </div>
    )
  }

  if (state.status === 'error' && isNotFoundError(state.error)) {
    return (
      <EmptyState
        icon={PackageX}
        title="Product tidak ditemukan"
        description="Product ini mungkin sudah dihapus."
        action={
          <Link to="/" className={getButtonClasses('primary')}>
            Kembali ke toko
          </Link>
        }
      />
    )
  }

  if (state.status === 'error') {
    return (
      <ErrorState
        message={state.message}
        onRetry={() => setReloadKey((key) => key + 1)}
      />
    )
  }

  // key memastikan quantity kembali ke 1 saat pindah ke produk lain
  return <ProductDetailView key={state.data.id} product={state.data} />
}

function ProductDetailView({ product }: { product: Product }) {
  const { items, addItem } = useCart()
  const [quantity, setQuantity] = useState(1)
  const isOutOfStock = product.stock <= 0
  const inCart = items.find((item) => item.productId === product.id)?.quantity ?? 0

  function handleAddToCart() {
    const result = addItem(product, quantity)
    if (result.success) {
      toast.success(`${product.name} berhasil ditambahkan ke keranjang`)
    } else {
      toast.error(result.message ?? 'Produk belum dapat ditambahkan.')
    }
  }

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Kembali ke toko
      </Link>

      <div className="grid gap-8 md:grid-cols-2">
        <ProductImage
          src={product.image}
          alt={product.name}
          className="aspect-square w-full rounded-xl border border-line"
        />

        <div className="space-y-5">
          {product.category && (
            <Link
              to={`/?category=${product.category.slug}`}
              className="text-sm text-primary hover:underline"
            >
              {product.category.name}
            </Link>
          )}

          <h1 className="text-3xl font-semibold text-secondary">{product.name}</h1>

          <div className="flex items-center gap-4">
            <p className="text-2xl font-bold tracking-tight text-secondary sm:text-3xl">
              {formatCurrency(product.price)}
            </p>
            <StockBadge stock={product.stock} />
          </div>

          <p className="max-w-prose whitespace-pre-line text-ink">
            {product.description ?? 'Belum ada deskripsi.'}
          </p>

          <div className="space-y-3 border-t border-line pt-5">
            {!isOutOfStock && (
              <div className="flex items-center gap-3">
                <QuantitySelector
                  value={quantity}
                  max={product.stock}
                  onChange={setQuantity}
                />
                {inCart > 0 && (
                  <span className="text-sm text-muted">{inCart} sudah ada di keranjang</span>
                )}
              </div>
            )}

            <Button
              className="w-full sm:w-auto"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
            >
              <ShoppingCart className="size-4" aria-hidden="true" />
              {isOutOfStock ? 'Stok habis' : 'Tambah ke keranjang'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
