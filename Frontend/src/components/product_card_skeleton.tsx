export function ProductCardSkeleton() {
  return (
    <div
      className="animate-pulse overflow-hidden rounded-2xl border border-line bg-white shadow-sm shadow-slate-900/[0.03]"
      aria-hidden="true"
    >
      <div className="aspect-square bg-slate-100" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-1/3 rounded bg-slate-100" />
        <div className="h-4 w-4/5 rounded bg-slate-100" />
        <div className="h-3 w-full rounded bg-slate-100" />
        <div className="h-5 w-1/2 rounded bg-slate-100" />
        <div className="h-10 rounded bg-slate-100" />
      </div>
    </div>
  )
}
