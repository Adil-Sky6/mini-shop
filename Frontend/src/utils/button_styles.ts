export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50'

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-white hover:bg-blue-700',
  secondary: 'border border-line bg-surface text-ink hover:bg-slate-50',
  danger: 'bg-danger text-white hover:bg-red-700',
  ghost: 'text-muted hover:bg-slate-100 hover:text-ink',
}

// Dipakai juga oleh Link yang tampilannya seperti tombol
export function getButtonClasses(variant: ButtonVariant = 'primary', extra = ''): string {
  return `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${extra}`.trim()
}

export const INPUT_CLASSES =
  'w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-primary'
