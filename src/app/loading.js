export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8" aria-label="Loading">
      <div className="h-10 w-64 animate-pulse rounded-lg bg-slate-200 dark:bg-white/10" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-teal-950/10 dark:border-white/10 bg-white dark:bg-[#0C2E29]">
            <div className="h-44 animate-pulse bg-slate-200 dark:bg-white/10" />
            <div className="space-y-3 p-5">
              <div className="h-5 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-white/10" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-white/10" />
              <div className="h-9 w-28 animate-pulse rounded bg-slate-200 dark:bg-white/10" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
