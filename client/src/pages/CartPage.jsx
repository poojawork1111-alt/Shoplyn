import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ShoppingBag, Tag, ArrowRight, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Breadcrumb from '../components/Breadcrumb';
import CartItem from '../components/CartItem';
import PriceSummary from '../components/PriceSummary';
import EmptyState from '../components/EmptyState';
import {
  applyCouponCode,
  moveSavedItemToCart,
  removeFromCart,
  saveItemForLater,
  updateCartQty,
} from '../redux/cartSlice';
import { formatCurrency, handleImageError } from '../utils/format';

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { items, savedForLater, summary, couponCode } = useSelector((s) => s.cart);
  const [couponInput, setCouponInput] = useState(couponCode || '');
  const [applying, setApplying] = useState(false);

  const handleQty = async (itemId, qty) => {
    try {
      await dispatch(updateCartQty({ itemId, quantity: qty })).unwrap();
    } catch (err) {
      toast.error(err || 'Unable to update quantity');
    }
  };

  const handleRemove = async (itemId) => {
    await dispatch(removeFromCart(itemId));
    toast.success('Item removed from bag');
  };

  const handleSaveForLater = async (itemId) => {
    if (!user) {
      toast.error('Please log in to save items for later');
      navigate('/login');
      return;
    }
    try {
      await dispatch(saveItemForLater(itemId)).unwrap();
      toast.success('Saved for later');
    } catch (err) {
      toast.error(err);
    }
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please sign in to apply promo coupons');
      navigate('/login', { state: { from: '/cart' } });
      return;
    }
    setApplying(true);
    try {
      await dispatch(applyCouponCode(couponInput.trim())).unwrap();
      toast.success(`Coupon ${couponInput.trim().toUpperCase()} applied!`);
    } catch (err) {
      toast.error(err || 'Invalid coupon code');
    } finally {
      setApplying(false);
    }
  };

  const handleRemoveCoupon = async () => {
    await dispatch(applyCouponCode(''));
    setCouponInput('');
    toast.success('Coupon removed');
  };

  const handleCheckout = () => {
    if (!user) {
      toast('Sign in to complete your order');
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    navigate('/checkout');
  };

  return (
    <div className="shoplyn-container py-4 sm:py-6">
      <Breadcrumb items={[{ label: 'Shopping Bag' }]} />

      <div className="mb-4 flex flex-wrap items-end justify-between gap-2 sm:mb-5 sm:gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-[#171717]">Shopping Bag</h1>
          <p className="mt-1 text-sm text-[#777777]">
            {items.length} {items.length === 1 ? 'item' : 'items'} in your bag
          </p>
        </div>
        <Link to="/products" className="text-sm font-bold text-[#F45B18] hover:underline">
          Continue Shopping →
        </Link>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your Shopping Bag is Empty"
          description="Looks like you haven't added any curated pieces yet. Explore our latest arrivals and best sellers."
          actionLabel="Start Shopping"
          actionTo="/products"
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            {items.map((item) => (
              <CartItem
                key={item._id}
                item={item}
                onUpdateQty={handleQty}
                onRemove={handleRemove}
                onSaveForLater={handleSaveForLater}
              />
            ))}
          </div>

          <div className="space-y-5 lg:col-span-4">
            {/* Apply Coupon */}
            <div className="rounded-2xl border border-[#E8E5E2] bg-white p-5">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-bold text-[#171717]">
                  <Tag size={15} className="text-[#F45B18]" />
                  Apply Coupon
                </h3>
                <Link to="/offers" className="text-xs font-bold text-[#F45B18] hover:underline">
                  View Offers
                </Link>
              </div>

              {summary.appliedCoupon ? (
                <div className="mt-3 flex items-center justify-between rounded-xl border border-[#F45B18]/40 bg-[#FCE8DC] px-4 py-2.5">
                  <div>
                    <p className="text-xs font-extrabold text-[#F45B18]">
                      {summary.appliedCoupon.code} APPLIED
                    </p>
                    <p className="text-[11px] text-[#303030]">
                      Saving {formatCurrency(summary.discountAmount)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    aria-label="Remove coupon"
                    className="text-[#171717] hover:text-[#F45B18]"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Enter code (e.g. WELCOME15)"
                    className="input-field uppercase"
                  />
                  <button
                    type="submit"
                    disabled={applying || !couponInput.trim()}
                    className="btn-soft shrink-0 px-4"
                  >
                    Apply
                  </button>
                </form>
              )}
            </div>

            <PriceSummary
              summary={summary}
              ctaButton={
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="btn-primary w-full py-3.5"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight size={16} />
                </button>
              }
            />
          </div>
        </div>
      )}

      {/* Saved for later */}
      {savedForLater?.length > 0 && (
        <div className="mt-14">
          <h2 className="mb-5 text-xl font-bold text-[#171717]">
            Saved for Later ({savedForLater.length})
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {savedForLater.map((saved) => (
              <div
                key={saved._id}
                className="flex items-center gap-4 rounded-2xl border border-[#E8E5E2] bg-white p-4"
              >
                <img
                  src={saved.product?.images?.[0]?.url}
                  alt={saved.product?.name}
                  onError={handleImageError}
                  className="h-20 w-20 rounded-xl bg-[#FFF8F3] object-cover"
                />
                <div className="flex-1 min-w-0">
                  <p className="truncate font-bold text-[#171717]">{saved.product?.name}</p>
                  <p className="text-sm font-extrabold text-[#F45B18]">
                    {formatCurrency(saved.product?.price)}
                  </p>
                  <button
                    type="button"
                    onClick={() => dispatch(moveSavedItemToCart(saved._id))}
                    className="mt-2 text-xs font-bold text-[#171717] underline hover:text-[#F45B18]"
                  >
                    Move to Bag
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
