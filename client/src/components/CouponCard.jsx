import { Tag, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate } from '../utils/format';

export default function CouponCard({ coupon, onApply }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(coupon.code);
    setCopied(true);
    toast.success(`Copied ${coupon.code}`);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-dashed border-[#F45B18]/45 bg-[#FFF8F3] p-5 transition hover:border-[#F45B18]">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#FCE8DC] px-2.5 py-1 text-xs font-extrabold tracking-wider text-[#F45B18]">
            <Tag size={12} />
            {coupon.code}
          </span>
          <span className="text-xs font-medium text-[#777777]">
            Expires {formatDate(coupon.expiresAt)}
          </span>
        </div>

        <h3 className="mt-3 text-base font-bold text-[#171717]">{coupon.title}</h3>
        <p className="mt-1 text-sm text-[#777777]">{coupon.description}</p>
        {coupon.minOrderAmount > 0 && (
          <p className="mt-2 text-xs font-medium text-[#303030]">
            Min. order: {formatCurrency(coupon.minOrderAmount)}
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center gap-2 pt-3 border-t border-[#E8E5E2]">
        <button
          type="button"
          onClick={handleCopy}
          className="btn-secondary flex-1 py-2 text-xs"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          <span>{copied ? 'Copied' : 'Copy Code'}</span>
        </button>
        {onApply && (
          <button
            type="button"
            onClick={() => onApply(coupon.code)}
            className="btn-primary flex-1 py-2 text-xs"
          >
            Apply Coupon
          </button>
        )}
      </div>
    </div>
  );
}
