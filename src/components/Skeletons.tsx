export function ProductCardSkeleton() {
  return (
    <div className="bg-white border border-[#C8B99F]/30 overflow-hidden">
      <div className="aspect-[4/5] skeleton-shimmer" />
      <div className="p-5 space-y-3">
        <div className="h-3 w-24 skeleton-shimmer rounded" />
        <div className="h-5 w-3/4 skeleton-shimmer rounded" />
        <div className="h-4 w-1/2 skeleton-shimmer rounded" />
        <div className="h-10 w-full skeleton-shimmer rounded mt-4" />
      </div>
    </div>
  );
}

export function CatalogSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}
