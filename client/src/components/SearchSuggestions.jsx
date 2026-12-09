import { Link } from 'react-router-dom';
import { Search, ArrowUpRight, Clock } from 'lucide-react';
import { formatCurrency, handleImageError } from '../utils/format';

export default function SearchSuggestions({
  query,
  suggestions,
  recentSearches = [],
  onSelectQuery,
  onClose,
}) {
  const { products = [], categories = [] } = suggestions || {};
  const hasContent =
    products.length > 0 || categories.length > 0 || (!query && recentSearches.length > 0);

  if (!hasContent) return null;

  return (
    <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-2xl border border-[#E8E5E2] bg-white shadow-drawer">
      {!query && recentSearches.length > 0 && (
        <div className="border-b border-[#E8E5E2] p-4">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#777777]">
            Recent Searches
          </p>
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => onSelectQuery(term)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF8F3] px-3 py-1 text-xs font-medium text-[#303030] hover:bg-[#FCE8DC] hover:text-[#F45B18]"
              >
                <Clock size={12} />
                {term}
              </button>
            ))}
          </div>
        </div>
      )}

      {categories.length > 0 && (
        <div className="border-b border-[#E8E5E2] p-4">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#777777]">
            {query ? 'Matching Categories' : 'Popular Categories'}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/category/${cat.slug}`}
                onClick={onClose}
                className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold text-[#171717] hover:bg-[#FFF8F3] hover:text-[#F45B18]"
              >
                <span>{cat.name}</span>
                <ArrowUpRight size={14} />
              </Link>
            ))}
          </div>
        </div>
      )}

      {products.length > 0 && (
        <div className="p-3">
          <p className="mb-2 px-2 text-[11px] font-bold uppercase tracking-wider text-[#777777]">
            Products
          </p>
          <div className="space-y-1">
            {products.map((prod) => (
              <Link
                key={prod._id}
                to={`/product/${prod.slug}`}
                onClick={onClose}
                className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-[#FFF8F3]"
              >
                <img
                  src={prod.images?.[0]?.url}
                  alt={prod.name}
                  onError={handleImageError}
                  className="h-11 w-11 rounded-lg object-cover bg-[#FCE8DC]"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#171717]">
                    {prod.name}
                  </p>
                  <p className="text-xs text-[#777777]">{prod.brand?.name}</p>
                </div>
                <span className="text-sm font-bold text-[#F45B18]">
                  {formatCurrency(prod.price)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {query && (
        <button
          type="button"
          onClick={() => onSelectQuery(query)}
          className="flex w-full items-center justify-center gap-2 border-t border-[#E8E5E2] bg-[#FFF8F3] py-3 text-xs font-bold text-[#F45B18] hover:bg-[#FCE8DC]"
        >
          <Search size={14} />
          View all results for &ldquo;{query}&rdquo;
        </button>
      )}
    </div>
  );
}
