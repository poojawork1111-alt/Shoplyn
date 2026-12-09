import { Star } from 'lucide-react';

export default function RatingStars({ rating = 0, numReviews, size = 14, showCount = true }) {
  const numericRating = Math.max(0, Math.min(5, Number(rating || 0)));

  return (
    <div className="inline-flex min-w-0 items-center gap-1 sm:gap-1.5">
      <div
        className="flex shrink-0 items-center gap-0.5"
        aria-label={`Rated ${numericRating.toFixed(1)} out of 5`}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const fillPercent = Math.max(
            0,
            Math.min(100, (numericRating - (star - 1)) * 100)
          );

          return (
            <span
              key={star}
              className="relative inline-block shrink-0"
              style={{ width: size, height: size }}
            >
              <Star
                size={size}
                className="fill-[#E8E5E2] text-[#E8E5E2]"
              />
              {fillPercent > 0 && (
                <span
                  className="absolute inset-y-0 left-0 overflow-hidden"
                  style={{ width: `${fillPercent}%` }}
                >
                  <Star
                    size={size}
                    className="fill-[#F45B18] text-[#F45B18]"
                  />
                </span>
              )}
            </span>
          );
        })}
      </div>
      {showCount && (
        <span className="whitespace-nowrap text-[11px] font-medium text-[#777777] sm:text-xs">
          {numericRating.toFixed(1)}
          {typeof numReviews === 'number' && ` (${numReviews})`}
        </span>
      )}
    </div>
  );
}
