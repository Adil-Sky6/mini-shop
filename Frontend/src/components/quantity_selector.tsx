import { Minus, Plus } from 'lucide-react'

interface QuantitySelectorProps {
  value: number
  max: number
  onChange: (value: number) => void
  min?: number
  label?: string
}

export function QuantitySelector({
  value,
  max,
  onChange,
  min = 1,
  label = 'Jumlah',
}: QuantitySelectorProps) {
  const buttonClasses =
    'flex size-11 cursor-pointer items-center justify-center text-ink transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:text-muted disabled:hover:bg-transparent'

  return (
    <div
      className="inline-flex items-center overflow-hidden rounded-lg border border-line bg-surface"
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        className={buttonClasses}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label="Decrease quantity"
      >
        <Minus className="size-4" aria-hidden="true" />
      </button>
      <span
        className="w-10 text-center text-sm font-medium tabular-nums"
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        className={buttonClasses}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  )
}
