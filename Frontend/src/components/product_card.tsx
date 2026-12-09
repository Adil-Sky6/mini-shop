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
      toast.success(`${product.name} added to cart`)
    } else {
      toast.error(result.message ?? 'Could not add this product.')
    }
  }

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-sm transition-shadow hover:shadow-md">
      <Link to={`/products/${product.id}`} className="block">
        <ProductImage
          src={product.image}
          alt={product.name}
          className="aspect-square w-full"
        />
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex-1">
          {product.category && (
            <p className="text-xs text-muted">{product.category.name}</p>
          )}
          <h2 className="mt-1 line-clamp-2 font-semibold text-secondary">
            <Link to={`/products/${product.id}`} className="hover:text-primary">
              {product.name}
            </Link>
          </h2>
          <p className="mt-1 line-clamp-2 text-sm text-muted">{product.description}</p>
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
            View detail
          </Link>
          <Button
            className="flex-1 px-3"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
          >
            <ShoppingCart className="size-4" aria-hidden="true" />
            Add
          </Button>
        </div>
      </div>
    </article>
  )
}
