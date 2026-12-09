const LOW_STOCK_THRESHOLD = 5

export function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) {
    return <span className="text-sm font-medium text-danger">Out of stock</span>
  }
  if (stock <= LOW_STOCK_THRESHOLD) {
    return <span className="text-sm font-medium text-amber-600">Only {stock} left</span>
  }
  return <span className="text-sm font-medium text-success">{stock} in stock</span>
}
