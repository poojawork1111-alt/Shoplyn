import { ShieldCheck, Tag } from 'lucide-react';
import { formatCurrency } from '../utils/format';

export default function PriceSummary({
  summary = {},
  deliveryOverride,
  ctaButton,
}) {
  const deliveryCharge =
    deliveryOverride !== undefined ? deliveryOverride : summary.deliveryCharge || 0;
  const totalAmount = Math.max(
    0,
    (summary.itemsTotal || 0) - (summary.discountAmount || 0) + deliveryCharge
  );

  return (
    <div className="rounded-2xl border border-[#E8E5E2] bg-[#FFF8F3] p-6">
      <h3 className="text-lg font-bold text-[#171717]">Order Summary</h3>

      <div className="mt-5 space-y-3 text-sm">
        <div className="flex items-center justify-between text-[#303030]">
          <span>Bag Subtotal</span>
          <span className="font-semibold text-[#171717]">
            {formatCurrency(summary.itemsTotal || 0)}
          </span>
        </div>

        {summary.productSavings > 0 && (
          <div className="flex items-center justify-between text-[#303030]">
            <span>Catalog Savings</span>
            <span className="font-semibold text-[#F45B18]">
              -{formatCurrency(summary.productSavings)}
            </span>
          </div>
        )}

        {summary.discountAmount > 0 && (
          <div className="flex items-center justify-between text-[#303030]">
            <span className="inline-flex items-center gap-1">
              <Tag size={13} className="text-[#F45B18]" />
              Coupon ({summary.appliedCoupon?.code})
            </span>
            <span className="font-semibold text-[#F45B18]">
              -{formatCurrency(summary.discountAmount)}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between text-[#303030]">
          <span>Delivery Charges</span>
          <span className="font-semibold text-[#171717]">
            {deliveryCharge === 0 ? 'FREE' : formatCurrency(deliveryCharge)}
          </span>
        </div>

        <div className="border-t border-[#E8E5E2] pt-3 flex items-center justify-between">
          <span className="text-base font-bold text-[#171717]">Total Payable</span>
          <span className="text-xl font-extrabold text-[#171717]">
            {formatCurrency(totalAmount)}
          </span>
        </div>
      </div>

      {ctaButton && <div className="mt-6">{ctaButton}</div>}

      <div className="mt-4 flex items-center gap-2 text-xs text-[#777777]">
        <ShieldCheck size={15} className="text-[#F45B18] shrink-0" />
        <span>100% Authentic Products · Encrypted Checkout</span>
      </div>
    </div>
  );
}
