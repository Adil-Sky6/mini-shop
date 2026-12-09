import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PaginationProps {
  currentPage: number
  lastPage: number
  onPageChange: (page: number) => void
}

const WINDOW_SIZE = 5

// Tampilkan maksimal WINDOW_SIZE nomor halaman di sekitar halaman aktif
function getPageNumbers(currentPage: number, lastPage: number): number[] {
  const half = Math.floor(WINDOW_SIZE / 2)
  const end = Math.min(lastPage, Math.max(1, currentPage - half) + WINDOW_SIZE - 1)
  const start = Math.max(1, end - WINDOW_SIZE + 1)
  return Array.from({ length: end - start + 1 }, (_, index) => start + index)
}

export function Pagination({ currentPage, lastPage, onPageChange }: PaginationProps) {
  if (lastPage <= 1) {
    return null
  }

  const baseClasses =
    'flex size-9 items-center justify-center rounded-lg border text-sm transition-colors focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50'

  return (
    <nav className="flex items-center justify-center gap-1" aria-label="Pagination">
      <button
        type="button"
        className={`${baseClasses} border-line bg-surface hover:bg-slate-50`}
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label="Previous page"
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
        aria-label="Next page"
      >
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
    </nav>
  )
}
