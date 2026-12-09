import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PaginationProps {
  currentPage: number
  lastPage: number
  onPageChange: (page: number) => void
  mode?: 'numbered' | 'simple'
  showWhenSinglePage?: boolean
}

const WINDOW_SIZE = 5

// Tampilkan maksimal WINDOW_SIZE nomor halaman di sekitar halaman aktif
function getPageNumbers(currentPage: number, lastPage: number): number[] {
  const half = Math.floor(WINDOW_SIZE / 2)
  const end = Math.min(lastPage, Math.max(1, currentPage - half) + WINDOW_SIZE - 1)
  const start = Math.max(1, end - WINDOW_SIZE + 1)
  return Array.from({ length: end - start + 1 }, (_, index) => start + index)
}

export function Pagination({
  currentPage,
  lastPage,
  onPageChange,
  mode = 'numbered',
  showWhenSinglePage = false,
}: PaginationProps) {
  if (lastPage <= 1 && !showWhenSinglePage) {
    return null
  }

  if (mode === 'simple') {
    const buttonClasses =
      'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-line bg-surface px-3 text-sm font-medium transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50'

    return (
      <nav className="flex items-center justify-between gap-3" aria-label="Page produk">
        <button
          type="button"
          className={buttonClasses}
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Previous
        </button>

        <p className="text-center text-sm text-muted" aria-live="polite">
          Page {currentPage} dari {lastPage}
        </p>

        <button
          type="button"
          className={buttonClasses}
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= lastPage}
        >
          Next
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </nav>
    )
  }

  const baseClasses =
    'flex size-11 cursor-pointer items-center justify-center rounded-lg border text-sm transition-colors focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50'

  return (
    <nav className="flex items-center justify-center gap-1" aria-label="Pagination">
      <button
        type="button"
        className={`${baseClasses} border-line bg-surface hover:bg-slate-50`}
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label="Page sebelumnya"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
      </button>

      {getPageNumbers(currentPage, lastPage).map((page) => (
        <button
          key={page}
          type="button"
          className={`${baseClasses} ${
            page === currentPage
              ? 'border-primary bg-primary text-white'
              : 'border-line bg-surface hover:bg-slate-50'
          }`}
          onClick={() => onPageChange(page)}
          aria-current={page === currentPage ? 'page' : undefined}
        >
          {page}
        </button>
      ))}

      <button
        type="button"
        className={`${baseClasses} border-line bg-surface hover:bg-slate-50`}
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= lastPage}
        aria-label="Page berikutnya"
      >
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
    </nav>
  )
}