interface SkeletonProps {
  className?: string;
  lines?: number;
}

export function Skeleton({ className = "" }: SkeletonProps) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}

export function SkeletonText({ lines = 2, className = "" }: SkeletonProps) {
  return (
    <div className={`space-y-2 ${className}`} aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={`skeleton h-3 rounded ${i === lines - 1 ? "w-3/4" : "w-full"}`}
        />
      ))}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 md:p-6" aria-hidden="true">
      <div className="flex items-center gap-2 mb-3">
        <Skeleton className="h-5 w-20 rounded-full" />
        <Skeleton className="h-5 w-12 rounded-full ml-auto" />
      </div>
      <SkeletonText lines={2} className="mb-4" />
      <div className="flex items-center gap-2">
        <Skeleton className="h-4 w-12 rounded-full" />
        <Skeleton className="h-4 w-16 rounded-full" />
        <Skeleton className="h-4 w-20 rounded ml-auto" />
      </div>
    </div>
  );
}

export function SkeletonMataKuliahCard() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 md:p-6 flex gap-4" aria-hidden="true">
      <Skeleton className="w-12 h-12 rounded-full shrink-0" />
      <div className="flex-1">
        <Skeleton className="h-5 w-2/3 rounded mb-2" />
        <SkeletonText lines={2} />
        <Skeleton className="h-5 w-16 rounded-full mt-3" />
      </div>
    </div>
  );
}

export function SkeletonDetailSoal() {
  return (
    <div className="space-y-6" aria-hidden="true">
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <Skeleton className="h-6 w-1/3 rounded mb-4" />
        <SkeletonText lines={4} />
        <div className="mt-6 space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-12 w-full rounded-xl" />
          ))}
        </div>
      </div>
      <Skeleton className="h-32 w-full rounded-2xl" />
    </div>
  );
}
