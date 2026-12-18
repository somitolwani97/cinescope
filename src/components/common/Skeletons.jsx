export function MovieCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-cinema border border-white/[0.06] bg-cinema-card">
      <div className="aspect-[2/3] w-full skeleton-shimmer" />
      <div className="space-y-2.5 p-3.5">
        <div className="h-4 w-4/5 rounded-md skeleton-shimmer" />
        <div className="flex items-center justify-between">
          <div className="h-3 w-12 rounded-md skeleton-shimmer" />
          <div className="h-3 w-16 rounded-md skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}

export function MovieRowSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {Array.from({ length: count }).map((_, index) => (
        <MovieCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="relative min-h-[460px] w-full overflow-hidden rounded-3xl border border-white/[0.08] bg-cinema-surface sm:min-h-[520px] lg:aspect-[16/9] lg:max-h-[680px] lg:min-h-[560px]">
      <div className="absolute inset-0 skeleton-shimmer opacity-60" />
      <div className="relative flex h-full min-h-[460px] flex-col justify-end p-6 sm:min-h-[520px] sm:p-10 lg:min-h-[560px] lg:max-w-2xl lg:p-14">
        <div className="mb-4 h-6 w-36 rounded-full skeleton-shimmer" />
        <div className="mb-3 h-10 w-4/5 rounded-lg skeleton-shimmer sm:h-14" />
        <div className="mb-2 h-4 w-full rounded skeleton-shimmer" />
        <div className="mb-6 h-4 w-2/3 rounded skeleton-shimmer" />
        <div className="flex flex-wrap gap-3">
          <div className="h-11 w-36 rounded-xl skeleton-shimmer" />
          <div className="h-11 w-40 rounded-xl skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}

export function MovieDetailsSkeleton() {
  return (
    <div className="space-y-10">
      <div className="relative min-h-[380px] overflow-hidden rounded-3xl border border-white/[0.08] bg-cinema-surface sm:min-h-[440px]">
        <div className="absolute inset-0 skeleton-shimmer opacity-50" />
        <div className="relative flex flex-col gap-6 p-6 sm:p-10 md:flex-row md:items-end lg:gap-10 lg:p-12">
          <div className="aspect-[2/3] w-44 shrink-0 rounded-2xl border border-white/[0.1] skeleton-shimmer sm:w-52 lg:w-64" />
          <div className="flex-1 space-y-4">
            <div className="h-5 w-28 rounded-full skeleton-shimmer" />
            <div className="h-10 w-3/4 rounded-lg skeleton-shimmer" />
            <div className="h-4 w-1/2 rounded skeleton-shimmer" />
            <div className="flex flex-wrap gap-2">
              <div className="h-6 w-20 rounded-full skeleton-shimmer" />
              <div className="h-6 w-24 rounded-full skeleton-shimmer" />
              <div className="h-6 w-16 rounded-full skeleton-shimmer" />
            </div>
            <div className="space-y-2 pt-2">
              <div className="h-4 w-full rounded skeleton-shimmer" />
              <div className="h-4 w-5/6 rounded skeleton-shimmer" />
              <div className="h-4 w-2/3 rounded skeleton-shimmer" />
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <div className="h-11 w-40 rounded-xl skeleton-shimmer" />
              <div className="h-11 w-40 rounded-xl skeleton-shimmer" />
            </div>
          </div>
        </div>
      </div>

      <div>
        <div className="mb-4 h-7 w-40 rounded-lg skeleton-shimmer" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-white/[0.06] bg-cinema-card"
            >
              <div className="aspect-[2/3] w-full skeleton-shimmer" />
              <div className="space-y-2 p-3">
                <div className="h-3.5 w-3/4 rounded skeleton-shimmer" />
                <div className="h-3 w-1/2 rounded skeleton-shimmer" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
