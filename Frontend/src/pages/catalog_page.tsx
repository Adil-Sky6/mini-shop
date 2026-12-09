import { PackageSearch, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { EmptyState } from '../components/empty_state'
import { ErrorState } from '../components/error_state'
import { Pagination } from '../components/pagination'
import { ProductCard } from '../components/product_card'
import { ProductCardSkeleton } from '../components/product_card_skeleton'
import { useDebounce } from '../hooks/use_debounce'
import { useRequest } from '../hooks/use_request'
import { fetchCategories } from '../services/category_service'
import { fetchProducts } from '../services/product_service'
import type { Category, ProductSort } from '../types'
import { INPUT_CLASSES } from '../utils/button_styles'

const PRODUCTS_PER_PAGE = 12
const SEARCH_DELAY_MS = 400
const SKELETON_COUNT = 8

const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: 'latest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
]

function parseSort(value: string | null): ProductSort {
  return SORT_OPTIONS.some((option) => option.value === value)
    ? (value as ProductSort)
    : 'latest'
}

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('q') ?? ''
  const category = searchParams.get('category') ?? ''
  const sort = parseSort(searchParams.get('sort'))
  const page = Math.max(Number(searchParams.get('page')) || 1, 1)

  const [searchInput, setSearchInput] = useState(search)
  const debouncedSearch = useDebounce(searchInput.trim(), SEARCH_DELAY_MS)

  const [categories, setCategories] = useState<Category[]>([])
  const [reloadKey, setReloadKey] = useState(0)

  // Filter disimpan di URL supaya tetap ada saat user kembali dari halaman detail
  function updateParams(changes: Record<string, string | undefined>) {
    const next = new URLSearchParams(searchParams)
    Object.entries(changes).forEach(([key, value]) => {
      if (value) {
        next.set(key, value)
      } else {
        next.delete(key)
      }
    })
    setSearchParams(next, { replace: true })
  }

  useEffect(() => {
    if (debouncedSearch !== search) {
      updateParams({ q: debouncedSearch, page: undefined })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch])

  useEffect(() => {
    const controller = new AbortController()
    fetchCategories(controller.signal)
      .then(setCategories)
      .catch(() => {
        // Filter kategori opsional, katalog tetap bisa dipakai tanpa itu
      })
    return () => controller.abort()
  }, [])

  const state = useRequest(
    `${search}|${category}|${sort}|${page}|${reloadKey}`,
    (signal) =>
      fetchProducts({ search, category, sort, page, perPage: PRODUCTS_PER_PAGE }, signal),
  )

  function handlePageChange(nextPage: number) {
    updateParams({ page: nextPage > 1 ? String(nextPage) : undefined })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const hasFilters = Boolean(search || category)

  function resetFilters() {
    setSearchInput('')
    setSearchParams({}, { replace: true })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-secondary">All products</h1>
        <p className="mt-1 text-sm text-muted">
          Search the catalog, filter by category, and add items to your cart.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search products by name"
            aria-label="Search products"
            className={`${INPUT_CLASSES} pl-9`}
          />
        </div>

        <select
          value={category}
          onChange={(event) =>
            updateParams({ category: event.target.value, page: undefined })
          }
          aria-label="Filter by category"
          className={`${INPUT_CLASSES} sm:w-52`}
        >
          <option value="">All categories</option>
          {categories.map((item) => (
            <option key={item.id} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(event) =>
            updateParams({ sort: event.target.value, page: undefined })
          }
          aria-label="Sort products"
          className={`${INPUT_CLASSES} sm:w-52`}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {state.status === 'loading' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: SKELETON_COUNT }, (_, index) => (
            <ProductCardSkeleton key={index} />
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
          title="No products found"
          description={
            hasFilters
              ? 'Try a different search term or remove the filters.'
              : 'There are no products in the catalog yet.'
          }
          action={
            hasFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="text-sm font-medium text-primary hover:underline"
              >
                Clear filters
              </button>
            ) : undefined
          }
        />
      )}

      {state.status === 'success' && state.data.data.length > 0 && (
        <>
          <p className="text-sm text-muted">
            Showing {state.data.meta.from} to {state.data.meta.to} of{' '}
            {state.data.meta.total} products
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {state.data.data.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <Pagination
            currentPage={state.data.meta.current_page}
            lastPage={state.data.meta.last_page}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  )
}
