import { Minus, Plus } from 'lucide-react';

export default function QuantitySelector({
  quantity = 1,
  max = 20,
  min = 1,
  onChange,
  size = 'md',
}) {
  const btnCls =
    size === 'sm'
      ? 'h-8 w-8 text-xs'
      : 'h-10 w-10 text-sm';

  return (
    <div className="inline-flex items-center rounded-lg border border-[#E8E5E2] bg-white">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, quantity - 1))}
        disabled={quantity <= min}
        aria-label="Decrease quantity"
        className={`${btnCls} flex items-center justify-center text-[#171717] transition-colors hover:bg-[#FFF8F3] hover:text-[#F45B18] disabled:opacity-40`}
      >
        <Minus size={14} />
      </button>
      <span className="min-w-[2.25rem] text-center text-sm font-semibold text-[#171717]">
        {quantity}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, quantity + 1))}
        disabled={quantity >= max}
        aria-label="Increase quantity"
        className={`${btnCls} flex items-center justify-center text-[#171717] transition-colors hover:bg-[#FFF8F3] hover:text-[#F45B18] disabled:opacity-40`}
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
