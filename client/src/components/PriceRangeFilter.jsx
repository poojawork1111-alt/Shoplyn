export default function PriceRangeFilter({
  minPrice,
  maxPrice,
  onChange,
  presets = [
    { label: 'Under ₹2,000', min: '', max: '2000' },
    { label: '₹2,000 – ₹5,000', min: '2000', max: '5000' },
    { label: '₹5,000 – ₹15,000', min: '5000', max: '15000' },
    { label: '₹15,000+', min: '15000', max: '' },
  ],
}) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <input
          type="number"
          min={0}
          placeholder="Min ₹"
          value={minPrice}
          onChange={(e) => onChange({ minPrice: e.target.value, maxPrice })}
          className="input-field py-2 text-xs"
        />
        <input
          type="number"
          min={0}
          placeholder="Max ₹"
          value={maxPrice}
          onChange={(e) => onChange({ minPrice, maxPrice: e.target.value })}
          className="input-field py-2 text-xs"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {presets.map((p) => {
          const active = String(minPrice) === p.min && String(maxPrice) === p.max;
          return (
            <button
              key={p.label}
              type="button"
              onClick={() => onChange({ minPrice: p.min, maxPrice: p.max })}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                active
                  ? 'bg-[#F45B18] text-white'
                  : 'bg-[#FFF8F3] text-[#303030] hover:bg-[#FCE8DC] hover:text-[#F45B18]'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
