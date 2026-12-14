export function AdminTableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="divide-y divide-white/5 animate-pulse">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex items-center justify-between gap-4 px-5 py-4">
          <div className="flex-1 grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {Array.from({ length: cols }).map((__, c) => (
              <div
                key={c}
                className={`h-4 rounded-md bg-slate-800/80 ${c === 0 ? "w-3/4" : "w-1/2"}`}
              />
            ))}
          </div>
          <div className="flex gap-2 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-slate-800/80" />
            <div className="w-8 h-8 rounded-lg bg-slate-800/80" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function AdminPageSkeleton() {
  return (
    <div className="w-full p-4 sm:p-6 lg:p-8 animate-pulse space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-3 w-24 rounded bg-slate-800" />
          <div className="h-7 w-44 rounded bg-slate-800" />
          <div className="h-3 w-28 rounded bg-slate-800/70" />
        </div>
        <div className="h-10 w-32 rounded-xl bg-slate-800" />
      </div>
      <div className="bg-slate-900/60 border border-white/5 rounded-2xl overflow-hidden">
        <div className="h-10 bg-slate-900/80 border-b border-white/5" />
        <AdminTableSkeleton rows={6} cols={3} />
      </div>
    </div>
  );
}
