import { ShoppingCart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { useCart } from '../hooks/use_cart'
import type { Product } from '../types'
import { getButtonClasses } from '../utils/button_styles'
import { formatCurrency } from '../utils/format'
import { Button } from './button'
import { ProductImage } from './product_image'
import { StockBadge } from './stock_badge'

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart()
  const isOutOfStock = product.stock <= 0

  function handleAddToCart() {
    const result = addItem(product, 1)
    if (result.success) {
      toast.success(`${product.name} berhasil ditambahkan ke keranjang`)
    } else {
      toast.error(result.message ?? 'Produk belum dapat ditambahkan.')
    }
  }

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-line/80 bg-white shadow-sm shadow-slate-900/[0.03] transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-slate-900/[0.07]">
      <Link to={`/products/${product.id}`} className="group block overflow-hidden bg-slate-50">
        <ProductImage
          src={product.image}
          alt={product.name}
          className="aspect-square w-full bg-slate-50"
        />
      </Link>

      <div className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
        <div className="flex-1">
          {product.category && (
            <p className="text-xs font-medium uppercase tracking-wide text-muted">{product.category.name}</p>
          )}
          <h2 className="mt-2 line-clamp-2 font-semibold leading-snug text-secondary">
            <Link to={`/products/${product.id}`} className="hover:text-primary">
              {product.name}
            </Link>
          </h2>
          <p className="mt-2 line-clamp-2 text-sm leading-5 text-muted">{product.description}</p>
        </div>

        <div className="flex items-center justify-between gap-2">
          <p className="font-semibold text-secondary">{formatCurrency(product.price)}</p>
          <StockBadge stock={product.stock} />
        </div>

        <div className="flex gap-2">
          <Link
            to={`/products/${product.id}`}
            className={getButtonClasses('secondary', 'flex-1 px-3')}
          >
            Lihat detail
          </Link>
          <Button
            className="flex-1 px-3"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
          >
            <ShoppingCart className="size-4" aria-hidden="true" />
            Tambah
          </Button>
        </div>
      </div>
    </article>
  )
}
