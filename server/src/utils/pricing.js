import Coupon from '../models/Coupon.js';

export const FREE_DELIVERY_THRESHOLD = 999;
export const STANDARD_DELIVERY_CHARGE = 79;
export const EXPRESS_DELIVERY_CHARGE = 149;

/**
 * Computes consistent order/cart pricing breakdown from items, optional coupon, and delivery method.
 */
export async function computePricing({ items, couponCode = '', deliveryMethod = 'Standard' }) {
  const itemsTotal = items.reduce((sum, item) => {
    const price = item.product?.price ?? item.price ?? 0;
    return sum + price * item.quantity;
  }, 0);

  const originalTotal = items.reduce((sum, item) => {
    const originalPrice = item.product?.originalPrice ?? item.product?.price ?? item.price ?? 0;
    return sum + originalPrice * item.quantity;
  }, 0);

  const productSavings = Math.max(0, originalTotal - itemsTotal);

  let discountAmount = 0;
  let appliedCoupon = null;
  let couponError = '';

  if (couponCode && itemsTotal > 0) {
    const coupon = await Coupon.findOne({
      code: couponCode.trim().toUpperCase(),
      isActive: true,
    });

    if (!coupon) {
      couponError = 'Invalid coupon code';
    } else if (coupon.expiresAt < new Date()) {
      couponError = 'Coupon has expired';
    } else if (coupon.usedCount >= coupon.usageLimit) {
      couponError = 'Coupon usage limit reached';
    } else if (itemsTotal < coupon.minOrderAmount) {
      couponError = `Minimum order amount of ₹${coupon.minOrderAmount} required`;
    } else {
      if (coupon.discountType === 'percentage') {
        discountAmount = Math.round((itemsTotal * coupon.discountValue) / 100);
        if (coupon.maxDiscount > 0) {
          discountAmount = Math.min(discountAmount, coupon.maxDiscount);
        }
      } else {
        discountAmount = Math.min(itemsTotal, coupon.discountValue);
      }
      appliedCoupon = {
        code: coupon.code,
        title: coupon.title,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
      };
    }
  }

  let deliveryCharge = 0;
  if (itemsTotal > 0) {
    if (deliveryMethod === 'Express') {
      deliveryCharge = EXPRESS_DELIVERY_CHARGE;
    } else {
      deliveryCharge = itemsTotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_CHARGE;
    }
  }

  const subtotalAfterDiscount = Math.max(0, itemsTotal - discountAmount);
  const taxAmount = Math.round(subtotalAfterDiscount * 0.05);
  const totalAmount = subtotalAfterDiscount + deliveryCharge;

  return {
    itemsTotal,
    originalTotal,
    productSavings,
    discountAmount,
    deliveryCharge,
    taxAmount,
    totalAmount,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    appliedCoupon,
    couponError,
  };
}
