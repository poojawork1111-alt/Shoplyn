export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-[#E8E5E2] bg-white p-3">
      <div className="aspect-[4/4.5] w-full rounded-xl bg-[#F5F5F5]" />
      <div className="mt-3 space-y-2.5 px-1">
        <div className="h-3 w-20 rounded bg-[#F5F5F5]" />
        <div className="h-4 w-4/5 rounded bg-[#F5F5F5]" />
        <div className="h-3 w-28 rounded bg-[#F5F5F5]" />
        <div className="flex items-center justify-between pt-1">
          <div className="h-5 w-24 rounded bg-[#F5F5F5]" />
          <div className="h-9 w-24 rounded-lg bg-[#FCE8DC]" />
        </div>
      </div>
    </div>
  );
}

export default function LoadingSkeleton({ count = 8, type = 'product' }) {
  if (type === 'page') {
    return (
      <div className="shoplyn-container py-5 animate-pulse space-y-4">
        <div className="h-8 w-64 rounded-lg bg-[#F5F5F5]" />
        <div className="h-64 w-full rounded-2xl bg-[#FFF8F3]" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
