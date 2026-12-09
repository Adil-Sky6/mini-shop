const LOW_STOCK_THRESHOLD = 5

export function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) {
    return <span className="text-sm font-medium text-danger">Stok habis</span>
  }
  if (stock <= LOW_STOCK_THRESHOLD) {
    return <span className="text-sm font-medium text-amber-600">Tersisa {stock} barang</span>
  }
  return <span className="text-sm font-medium text-success">Stok tersedia: {stock}</span>
}
