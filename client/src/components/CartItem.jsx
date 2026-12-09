import { Link } from 'react-router-dom';
import { Trash2, Bookmark } from 'lucide-react';
import QuantitySelector from './QuantitySelector';
import { formatCurrency, handleImageError } from '../utils/format';

export default function CartItem({
  item,
  onUpdateQty,
  onRemove,
  onSaveForLater,
}) {
  const product = item.product || {};

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#E8E5E2] bg-white p-3.5 sm:flex-row sm:items-center sm:gap-4 sm:p-4">
      <div className="flex items-start gap-3 sm:contents">
        <Link
          to={`/product/${product.slug}`}
          className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#FFF8F3] sm:h-28 sm:w-28"
        >
          <img
            src={product.images?.[0]?.url}
            alt={product.name}
            onError={handleImageError}
            className="h-full w-full object-cover"
          />
        </Link>

        <div className="flex-1 min-w-0 sm:hidden">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
            {product.brand?.name || 'Shoplyn'}
          </p>
          <Link
            to={`/product/${product.slug}`}
            className="mt-0.5 line-clamp-2 text-sm font-bold text-[#171717] hover:text-[#F45B18]"
          >
            {product.name}
          </Link>
          <div className="mt-1 flex flex-wrap gap-2 text-[11px] text-[#777777]">
            {item.selectedColor && <span>{item.selectedColor}</span>}
            {item.selectedSize && <span>· {item.selectedSize}</span>}
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-sm font-extrabold text-[#171717]">
              {formatCurrency(Number(product.price || 0) * item.quantity)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-[#777777] line-through">
                {formatCurrency(Number(product.originalPrice) * item.quantity)}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3">
        <div className="hidden flex-wrap items-start justify-between gap-2 sm:flex">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
              {product.brand?.name || 'Shoplyn'}
            </p>
            <Link
              to={`/product/${product.slug}`}
              className="mt-0.5 block text-base font-bold text-[#171717] hover:text-[#F45B18]"
            >
              {product.name}
            </Link>
            <div className="mt-1 flex flex-wrap gap-3 text-xs text-[#777777]">
              {item.selectedColor && <span>Color: <strong className="text-[#303030]">{item.selectedColor}</strong></span>}
              {item.selectedSize && <span>Size: <strong className="text-[#303030]">{item.selectedSize}</strong></span>}
            </div>
          </div>

          <div className="text-right">
            <div className="text-base font-extrabold text-[#171717]">
              {formatCurrency(Number(product.price || 0) * item.quantity)}
            </div>
            {product.originalPrice > product.price && (
              <div className="text-xs text-[#777777] line-through">
                {formatCurrency(Number(product.originalPrice) * item.quantity)}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E8E5E2]/60">
          <QuantitySelector
            size="sm"
            quantity={item.quantity}
            max={product.stock || 20}
            onChange={(qty) => onUpdateQty(item._id, qty)}
          />

          <div className="flex items-center gap-4 text-xs font-semibold">
            {onSaveForLater && (
              <button
                type="button"
                onClick={() => onSaveForLater(item._id)}
                className="inline-flex items-center gap-1.5 text-[#303030] hover:text-[#F45B18]"
              >
                <Bookmark size={14} />
                Save for later
              </button>
            )}
            <button
              type="button"
              onClick={() => onRemove(item._id)}
              className="inline-flex items-center gap-1.5 text-[#777777] hover:text-[#F45B18]"
            >
              <Trash2 size={14} />
              Remove
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
