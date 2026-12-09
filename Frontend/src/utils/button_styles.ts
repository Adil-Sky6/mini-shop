export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'

const BASE_CLASSES =
  'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50'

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
  'w-full rounded-xl border border-line bg-white px-3.5 py-3 text-sm text-ink shadow-sm shadow-slate-900/[0.02] placeholder:text-muted focus:border-primary focus-visible:outline-2 focus-visible:outline-primary'
