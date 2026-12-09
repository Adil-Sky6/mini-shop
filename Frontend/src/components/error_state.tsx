import { AlertCircle } from 'lucide-react'
import { Button } from './button'

interface ErrorStateProps {
  message: string
  onRetry?: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div
      className="flex flex-col items-center rounded-2xl border border-line bg-white shadow-sm shadow-slate-900/[0.03] px-6 py-16 text-center"
      role="alert"
    >
      <AlertCircle className="size-10 text-danger" aria-hidden="true" />
      <h2 className="mt-4 text-lg font-semibold text-secondary">
        Data belum dapat ditampilkan
      </h2>
      <p className="mt-1 max-w-sm text-sm text-muted">{message}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-6" onClick={onRetry}>
          Coba lagi
        </Button>
      )}
    </div>
  )
}
