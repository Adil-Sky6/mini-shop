import { PackageSearch, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { ConfirmDialog } from '../../components/confirm_dialog'
import { EmptyState } from '../../components/empty_state'
import { ErrorState } from '../../components/error_state'
import { Pagination } from '../../components/pagination'
import { ProductImage } from '../../components/product_image'
import { useDebounce } from '../../hooks/use_debounce'
import { useRequest } from '../../hooks/use_request'
import { deleteProduct, fetchAdminProducts } from '../../services/admin_service'
import { fetchCategories } from '../../services/category_service'
import type { Product } from '../../types'
import { getErrorMessage } from '../../utils/api_error'
import { getButtonClasses, INPUT_CLASSES } from '../../utils/button_styles'
import { formatCurrency } from '../../utils/format'
import { TABLE_CELL, TABLE_HEAD_CELL } from '../../utils/table_styles'

const PRODUCTS_PER_PAGE = 10
const SEARCH_DELAY_MS = 400

export default function AdminProductPage() {
  const [searchInput, setSearchInput] = useState('')
  const search = useDebounce(searchInput.trim(), SEARCH_DELAY_MS)
  const [category, setCategory] = useState('')
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)

  const [productToDelete, setProductToDelete] = useState<Product | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const categories = useRequest('admin-categories', (signal) => fetchCategories(signal))
  const state = useRequest(`${search}|${category}|${page}|${reloadKey}`, (signal) =>
    fetchAdminProducts({ search, category, page, perPage: PRODUCTS_PER_PAGE }, signal),
  )

  const hasFilters = Boolean(search || category)

  async function handleConfirmDelete() {
    if (!productToDelete) {
      return
    }
    setIsDeleting(true)

    try {
      await deleteProduct(productToDelete.id)
      toast.success(`${productToDelete.name} berhasil dihapus`)

      // Kalau yang dihapus item terakhir di halaman ini, mundur satu halaman
      const isLastItemOnPage = state.status === 'success' && state.data.data.length === 1
      if (isLastItemOnPage && page > 1) {
        setPage(page - 1)
      } else {
        setReloadKey((key) => key + 1)
      }
      setProductToDelete(null)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-secondary sm:text-3xl">Produk</h1>
        <Link to="/admin/products/new" className={getButtonClasses('primary')}>
          <Plus className="size-4" aria-hidden="true" />
          Tambah produk
        </Link>
      </div>

      <div className="grid gap-3 rounded-2xl border border-line bg-white p-3 shadow-sm sm:grid-cols-[1fr_13rem] sm:p-4">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => {
              setSearchInput(event.target.value)
              setPage(1)
            }}
            placeholder="Cari produk berdasarkan nama"
            aria-label="Search produk"
            className={`${INPUT_CLASSES} pl-9`}
          />
        </div>
        <select
          value={category}
          onChange={(event) => {
            setCategory(event.target.value)
            setPage(1)
          }}
          aria-label="Pilih kategori"
          className={`${INPUT_CLASSES} sm:w-52`}
        >
          <option value="">Semua kategori</option>
          {categories.status === 'success' &&
            categories.data.map((item) => (
              <option key={item.id} value={item.slug}>
                {item.name}
              </option>
            ))}
        </select>
      </div>

      {state.status === 'loading' && (
        <div
          className="animate-pulse space-y-2 rounded-2xl border border-line bg-white shadow-sm p-4"
          aria-hidden="true"
        >
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="h-14 rounded bg-slate-100" />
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
          icon={PackageSearch}
          title="Produk tidak ditemukan"
          description={
            hasFilters
              ? 'Coba pencarian atau kategori lain.'
              : 'Tambahkan produk pertama Anda untuk memulai.'
          }
        />
      )}

      {state.status === 'success' && state.data.data.length > 0 && (
        <>
          <p className="text-sm text-muted">
            Menampilkan {state.data.meta.from} to {state.data.meta.to} of{' '}
            {state.data.meta.total} produk
          </p>
          <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-sm">
            <table className="w-full">
              <thead>
                <tr className="border-b border-line">
                  <th className={TABLE_HEAD_CELL}>Produk</th>
                  <th className={TABLE_HEAD_CELL}>Kategori</th>
                  <th className={`${TABLE_HEAD_CELL} text-right`}>Harga</th>
                  <th className={`${TABLE_HEAD_CELL} text-right`}>Stok</th>
                  <th className={`${TABLE_HEAD_CELL} text-right`}>Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {state.data.data.map((product) => (
                  <tr key={product.id}>
                    <td className={TABLE_CELL}>
                      <div className="flex items-center gap-3">
                        <ProductImage
                          src={product.image}
                          alt={product.name}
                          className="size-12 shrink-0 rounded-lg"
                        />
                        <span className="min-w-40 font-medium text-secondary">
                          {product.name}
                        </span>
                      </div>
                    </td>
                    <td className={TABLE_CELL}>{product.category?.name ?? '-'}</td>
                    <td className={`${TABLE_CELL} text-right`}>
                      {formatCurrency(product.price)}
                    </td>
                    <td
                      className={`${TABLE_CELL} text-right ${product.stock === 0 ? 'font-medium text-danger' : ''}`}
                    >
                      {product.stock}
                    </td>
                    <td className={TABLE_CELL}>
                      <div className="flex justify-end gap-1">
                        <Link
                          to={`/admin/products/${product.id}/edit`}
                          className={getButtonClasses('ghost', 'px-2.5')}
                          aria-label={`Edit ${product.name}`}
                        >
                          <Pencil className="size-4" aria-hidden="true" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setProductToDelete(product)}
                          className={getButtonClasses(
                            'ghost',
                            'px-2.5 hover:text-danger',
                          )}
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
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
            mode="simple"
            showWhenSinglePage
          />
        </>
      )}

      <ConfirmDialog
        open={productToDelete !== null}
        title="Hapus produk ini?"
        description={`${productToDelete?.name ?? 'Product ini'} akan dihapus dari toko. Riwayat pesanan tetap tersimpan.`}
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setProductToDelete(null)}
        isLoading={isDeleting}
      />
    </div>
  )
}
