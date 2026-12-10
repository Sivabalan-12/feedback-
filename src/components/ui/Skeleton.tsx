export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-[#E5EAF2]/70 ${className}`}
    />
  );
}

export function TestimonialCardSkeleton() {
  return (
    <div className="rounded-2xl border border-[#E5EAF2] bg-white p-6 space-y-4">
      <div className="flex gap-1">
        {Array.from({ length: 5 }).map((_, idx) => (
          <Skeleton key={idx} className="h-4 w-4 rounded-sm" />
        ))}
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      <div className="pt-4 border-t border-[#E5EAF2] flex items-center gap-3.5">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div className="h-8 w-px bg-[#E5EAF2]" />
        <div className="space-y-1.5 flex-1">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-3 w-40" />
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3 p-5" aria-busy="true" aria-label="Loading table rows">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center gap-4">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="hidden h-10 w-28 sm:block" />
          <Skeleton className="hidden h-10 w-24 md:block" />
          <Skeleton className="h-10 w-20" />
        </div>
      ))}
    </div>
  );
}
