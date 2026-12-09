import { SlidersHorizontal, RotateCcw } from 'lucide-react';
import PriceRangeFilter from './PriceRangeFilter';

const COLORS = ['Obsidian Black', 'Terracotta', 'Camel Beige', 'Warm Cream', 'Signal Orange', 'Charcoal'];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'UK 7', 'UK 8', 'UK 9', 'UK 10'];

export default function FilterSidebar({
  filters,
  categories = [],
  brands = [],
  onFilterChange,
  onClearAll,
}) {
  const toggleMulti = (key, value) => {
    const current = filters[key] ? filters[key].split(',').filter(Boolean) : [];
    const exists = current.includes(value);
    const next = exists ? current.filter((v) => v !== value) : [...current, value];
    onFilterChange({ [key]: next.join(',') });
  };

  const isSelected = (key, value) =>
    (filters[key] || '').split(',').filter(Boolean).includes(value);

  return (
    <aside className="rounded-2xl border border-[#E8E5E2] bg-white p-5">
      <div className="flex items-center justify-between border-b border-[#E8E5E2] pb-4">
        <div className="flex items-center gap-2 font-bold text-[#171717]">
          <SlidersHorizontal size={16} className="text-[#F45B18]" />
          <span>Filters</span>
        </div>
        <button
          type="button"
          onClick={onClearAll}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#F45B18] hover:text-[#D9480F]"
        >
          <RotateCcw size={12} />
          Clear all
        </button>
      </div>

      <div className="divide-y divide-[#E8E5E2]">
        {/* Category */}
        <div className="py-4">
          <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#171717]">
            Categories
          </h4>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {categories.map((cat) => (
              <label key={cat._id} className="flex cursor-pointer items-center gap-2.5 text-sm text-[#303030]">
                <input
                  type="checkbox"
                  checked={isSelected('category', cat.slug)}
                  onChange={() => toggleMulti('category', cat.slug)}
                  className="h-4 w-4 rounded border-[#E8E5E2] accent-[#F45B18]"
                />
                <span className="hover:text-[#F45B18]">{cat.name}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Brands */}
        <div className="py-4">
          <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#171717]">
            Brands
          </h4>
          <div className="space-y-2">
            {brands.map((brand) => (
              <label key={brand._id} className="flex cursor-pointer items-center gap-2.5 text-sm text-[#303030]">
                <input
                  type="checkbox"
                  checked={isSelected('brand', brand.slug)}
                  onChange={() => toggleMulti('brand', brand.slug)}
                  className="h-4 w-4 rounded border-[#E8E5E2] accent-[#F45B18]"
                />
                <span className="hover:text-[#F45B18]">{brand.name}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Price */}
        <div className="py-4">
          <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#171717]">
            Price Range
          </h4>
          <PriceRangeFilter
            minPrice={filters.minPrice || ''}
            maxPrice={filters.maxPrice || ''}
            onChange={({ minPrice, maxPrice }) => onFilterChange({ minPrice, maxPrice })}
          />
        </div>

        {/* Rating */}
        <div className="py-4">
          <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#171717]">
            Customer Rating
          </h4>
          <div className="space-y-2">
            {[4, 3].map((r) => (
              <label key={r} className="flex cursor-pointer items-center gap-2.5 text-sm text-[#303030]">
                <input
                  type="radio"
                  name="ratingFilter"
                  checked={String(filters.rating) === String(r)}
                  onChange={() => onFilterChange({ rating: String(r) })}
                  className="h-4 w-4 accent-[#F45B18]"
                />
                <span>{r}★ & above</span>
              </label>
            ))}
            {filters.rating && (
              <button
                type="button"
                onClick={() => onFilterChange({ rating: '' })}
                className="text-xs font-medium text-[#777777] underline hover:text-[#F45B18]"
              >
                Any rating
              </button>
            )}
          </div>
        </div>

        {/* Color */}
        <div className="py-4">
          <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#171717]">
            Color
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {COLORS.map((c) => {
              const active = isSelected('color', c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleMulti('color', c)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                    active
                      ? 'border-[#F45B18] bg-[#FCE8DC] text-[#F45B18]'
                      : 'border-[#E8E5E2] bg-white text-[#303030] hover:border-[#F45B18]'
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>

        {/* Size */}
        <div className="py-4">
          <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#171717]">
            Size
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {SIZES.map((s) => {
              const active = isSelected('size', s);
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleMulti('size', s)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
                    active
                      ? 'border-[#F45B18] bg-[#F45B18] text-white'
                      : 'border-[#E8E5E2] bg-white text-[#303030] hover:border-[#F45B18]'
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>

        {/* Discount */}
        <div className="py-4">
          <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#171717]">
            Discount
          </h4>
          <div className="space-y-2">
            {[15, 25, 30].map((d) => (
              <label key={d} className="flex cursor-pointer items-center gap-2.5 text-sm text-[#303030]">
                <input
                  type="radio"
                  name="discountFilter"
                  checked={String(filters.discount) === String(d)}
                  onChange={() => onFilterChange({ discount: String(d) })}
                  className="h-4 w-4 accent-[#F45B18]"
                />
                <span>{d}% off or more</span>
              </label>
            ))}
          </div>
        </div>

        {/* Availability */}
        <div className="pt-4">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#171717]">
            <input
              type="checkbox"
              checked={filters.inStock === 'true'}
              onChange={(e) => onFilterChange({ inStock: e.target.checked ? 'true' : '' })}
              className="h-4 w-4 rounded border-[#E8E5E2] accent-[#F45B18]"
            />
            <span>In Stock Only</span>
          </label>
        </div>
      </div>
    </aside>
  );
}
