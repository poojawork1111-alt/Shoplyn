import { Link } from 'react-router-dom';
import { formatCurrency, getDiscountPercentage, handleImageError } from '../utils/format';
import RatingStars from './RatingStars';
import WishlistButton from './WishlistButton';
import AddToCartButton from './AddToCartButton';

export default function ProductCard({ product, view = 'grid' }) {
  const mainImage = product.images?.[0]?.url;
  const brandName = product.brand?.name || 'Shoplyn Studio';
  const discountPct = getDiscountPercentage(product);

  if (view === 'list') {
    return (
      <div className="group flex flex-col gap-5 rounded-2xl border border-[#E8E5E2] bg-white p-4 shadow-card transition-all duration-200 hover:border-[#F45B18]/40 hover:shadow-card-hover sm:flex-row">
        <Link
          to={`/product/${product.slug}`}
          className="relative h-56 w-full shrink-0 overflow-hidden rounded-xl bg-[#FFF8F3] sm:w-56"
        >
          <img
            src={mainImage}
            alt={product.name}
            onError={handleImageError}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          {discountPct > 0 && (
            <span className="absolute left-3 top-3 rounded-md bg-[#F45B18] px-2.5 py-1 text-[11px] font-bold text-white">
              {discountPct}% OFF
            </span>
          )}
        </Link>

        <div className="flex flex-1 flex-col justify-between py-1">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
                  {brandName}
                </p>
                <Link
                  to={`/product/${product.slug}`}
                  className="mt-1 block text-lg font-bold text-[#171717] hover:text-[#F45B18]"
                >
                  {product.name}
                </Link>
              </div>
              <WishlistButton product={product} className="h-9 w-9 border border-[#E8E5E2]" />
            </div>

            <div className="mt-2">
              <RatingStars rating={product.rating} numReviews={product.numReviews} />
            </div>
            <p className="mt-2.5 line-clamp-2 text-sm text-[#777777]">
              {product.shortDescription}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#E8E5E2] pt-4">
            <div className="flex items-baseline gap-2.5">
              <span className="text-xl font-extrabold text-[#171717]">
                {formatCurrency(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <span className="text-sm text-[#777777] line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
              )}
            </div>
            <AddToCartButton product={product} className="px-5 py-2.5" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E8E5E2] bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-[#F45B18]/40 hover:shadow-card-hover">
      <Link
        to={`/product/${product.slug}`}
        className="relative aspect-[4/4.3] w-full overflow-hidden bg-[#FFF8F3]"
      >
        <img
          src={mainImage}
          alt={product.name}
          onError={handleImageError}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        <div className="absolute left-2 top-2 flex flex-col gap-1 sm:left-3 sm:top-3 sm:gap-1.5">
          {discountPct > 0 && (
            <span className="rounded-md bg-[#F45B18] px-2 py-0.5 text-[10px] font-bold tracking-wide text-white sm:px-2.5 sm:py-1 sm:text-[11px]">
              -{discountPct}%
            </span>
          )}
          {product.isNewArrival && (
            <span className="rounded-md bg-[#171717] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white sm:px-2.5 sm:py-1 sm:text-[10px]">
              New
            </span>
          )}
        </div>

        <WishlistButton
          product={product}
          iconSize={15}
          className="absolute right-2 top-2 h-8 w-8 shadow-sm sm:right-3 sm:top-3 sm:h-9 sm:w-9"
        />

        {product.stock < 1 && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#171717]/45">
            <span className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#171717]">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-4">
        <div>
          <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-[#777777] sm:text-[11px]">
            {brandName}
          </p>
          <Link
            to={`/product/${product.slug}`}
            className="mt-1 line-clamp-2 min-h-[2.2rem] text-[12.5px] font-bold leading-snug text-[#171717] transition-colors hover:text-[#F45B18] sm:min-h-[2.6rem] sm:text-[15px]"
          >
            {product.name}
          </Link>

          <div className="mt-1.5 flex items-center justify-between gap-1 sm:mt-2 sm:gap-2">
            <RatingStars rating={product.rating} numReviews={product.numReviews} size={11} />
            {product.colors?.length > 1 && (
              <div
                className="flex shrink-0 items-center gap-1"
                title={product.colors.map((c) => c.name).join(', ')}
              >
                {product.colors.slice(0, 3).map((c) => (
                  <span
                    key={c.name}
                    className="h-2.5 w-2.5 rounded-full border border-[#E8E5E2] sm:h-3 sm:w-3"
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-1 border-t border-[#E8E5E2]/70 pt-2 sm:mt-4 sm:gap-2 sm:pt-3">
          <div className="min-w-0">
            <div className="whitespace-nowrap text-[13px] font-extrabold text-[#171717] sm:text-base">
              {formatCurrency(product.price)}
            </div>
            {product.originalPrice > product.price && (
              <div className="whitespace-nowrap text-[10px] text-[#777777] line-through sm:text-xs">
                {formatCurrency(product.originalPrice)}
              </div>
            )}
          </div>

          <AddToCartButton
            product={product}
            label="Add"
            iconSize={13}
            className="shrink-0 gap-1 px-2 py-1.5 text-[11px] sm:gap-2 sm:px-3.5 sm:py-2 sm:text-xs"
          />
        </div>
      </div>
    </div>
  );
}
