import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  MapPin,
  Truck,
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  Smartphone,
  Landmark,
  Wallet,
  Banknote,
  Plus,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Breadcrumb from '../components/Breadcrumb';
import AddressCard from '../components/AddressCard';
import PriceSummary from '../components/PriceSummary';
import { clearCartState, fetchCart } from '../redux/cartSlice';
import { formatCurrency, formatDate, handleImageError } from '../utils/format';

const STEPS = [
  { id: 1, label: 'Delivery Address', icon: MapPin },
  { id: 2, label: 'Delivery Options', icon: Truck },
  { id: 3, label: 'Payment Method', icon: CreditCard },
  { id: 4, label: 'Order Review', icon: CheckCircle2 },
];

const PAYMENT_OPTIONS = [
  { id: 'UPI', label: 'UPI (GPay, PhonePe, Paytm)', desc: 'Instant verification via UPI ID', icon: Smartphone },
  { id: 'Card', label: 'Credit / Debit Card', desc: 'Visa, Mastercard, RuPay via Razorpay', icon: CreditCard },
  { id: 'NetBanking', label: 'Net Banking', desc: 'All major Indian banks supported', icon: Landmark },
  { id: 'Wallet', label: 'Digital Wallets', desc: 'Paytm, Amazon Pay, Mobikwik', icon: Wallet },
  { id: 'COD', label: 'Cash on Delivery', desc: 'Pay via cash or UPI at doorstep', icon: Banknote },
];

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, summary, couponCode } = useSelector((s) => s.cart);
  const { user } = useSelector((s) => s.auth);

  const [step, setStep] = useState(1);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [showNewForm, setShowNewForm] = useState(false);

  const [newAddress, setNewAddress] = useState({
    fullName: user?.name || '',
    mobile: user?.mobile || '',
    pinCode: '',
    addressLine: '',
    landmark: '',
    city: '',
    state: '',
    addressType: 'Home',
    isDefault: true,
  });

  const [deliveryMethod, setDeliveryMethod] = useState('Standard');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('pooja@okaxis');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    dispatch(fetchCart());
    (async () => {
      try {
        const { data } = await api.get('/addresses');
        const list = data.addresses || [];
        setAddresses(list);
        if (list.length > 0) {
          setSelectedAddress(list.find((a) => a.isDefault) || list[0]);
        } else {
          setShowNewForm(true);
        }
      } catch {
        setShowNewForm(true);
      }
    })();
  }, [dispatch]);

  const deliveryCharge =
    deliveryMethod === 'Express'
      ? 149
      : (summary.itemsTotal || 0) >= 999
      ? 0
      : 79;

  const estimatedDate = new Date(
    Date.now() + (deliveryMethod === 'Express' ? 2 : 4) * 86400000
  );

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/addresses', newAddress);
      setAddresses((prev) => [data.address, ...prev]);
      setSelectedAddress(data.address);
      setShowNewForm(false);
      toast.success('Address saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Please fill valid address details');
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast.error('Please select or save a delivery address');
      setStep(1);
      return;
    }

    setPlacing(true);
    try {
      let paymentDetails = {};
      if (paymentMethod !== 'COD') {
        const rzpRes = await api.post('/orders/payment/create-order', {
          deliveryMethod,
          couponCode,
        });
        paymentDetails = {
          razorpayOrderId: rzpRes.data.order?.id,
          razorpayPaymentId: `pay_shp_${Date.now()}`,
          transactionId: `TXN${Date.now()}`,
        };
      }

      const { data } = await api.post('/orders', {
        shippingAddress: {
          fullName: selectedAddress.fullName,
          mobile: selectedAddress.mobile,
          pinCode: selectedAddress.pinCode,
          addressLine: selectedAddress.addressLine,
          landmark: selectedAddress.landmark || '',
          city: selectedAddress.city,
          state: selectedAddress.state,
          addressType: selectedAddress.addressType || 'Home',
        },
        deliveryMethod,
        paymentMethod,
        couponCode,
        paymentDetails,
      });

      dispatch(clearCartState());
      toast.success('Order confirmed!');
      navigate(`/order-success/${data.order.orderNumber}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed. Please try again.');
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="shoplyn-container py-10 text-center">
        <h1 className="text-2xl font-extrabold text-[#171717]">Your bag is empty</h1>
        <p className="mt-2 text-sm text-[#777777]">Add items to your bag before checking out.</p>
        <button
          type="button"
          onClick={() => navigate('/products')}
          className="btn-primary mt-6"
        >
          Browse Catalog
        </button>
      </div>
    );
  }

  return (
    <div className="shoplyn-container py-4 sm:py-6">
      <Breadcrumb items={[{ label: 'Bag', to: '/cart' }, { label: 'Checkout' }]} />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:mb-5 sm:gap-3">
        <h1 className="text-2xl font-extrabold text-[#171717] sm:text-3xl">Secure Checkout</h1>
        <span className="inline-flex items-center gap-2 rounded-full bg-[#FCE8DC] px-3.5 py-1.5 text-[11px] font-bold text-[#F45B18] sm:px-4 sm:text-xs">
          <ShieldCheck size={14} /> 256-Bit Encrypted Checkout
        </span>
      </div>

      {/* Stepper */}
      <div className="mb-5 grid grid-cols-2 gap-2 sm:mb-6 sm:grid-cols-4 sm:gap-3">
        {STEPS.map((s) => {
          const Icon = s.icon;
          const active = step === s.id;
          const done = step > s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                if (s.id <= step || selectedAddress) setStep(s.id);
              }}
              className={`flex items-center gap-2 rounded-2xl border p-2.5 text-left transition sm:gap-2.5 sm:p-3 ${
                active
                  ? 'border-[#F45B18] bg-[#FFF8F3]'
                  : done
                  ? 'border-[#171717] bg-[#171717] text-white'
                  : 'border-[#E8E5E2] bg-white text-[#777777]'
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  active
                    ? 'bg-[#F45B18] text-white'
                    : done
                    ? 'bg-[#F45B18] text-white'
                    : 'bg-[#F5F5F5] text-[#777777]'
                }`}
              >
                <Icon size={16} />
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider opacity-75">
                  Step {s.id}
                </span>
                <span className="text-xs font-bold">{s.label}</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {/* STEP 1: ADDRESS */}
          {step === 1 && (
            <div className="rounded-3xl border border-[#E8E5E2] bg-white p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#171717]">1. Select Delivery Address</h2>
                <button
                  type="button"
                  onClick={() => setShowNewForm((p) => !p)}
                  className="btn-soft py-2 px-4 text-xs"
                >
                  <Plus size={14} /> {showNewForm ? 'Saved Addresses' : 'Add New Address'}
                </button>
              </div>

              {!showNewForm && addresses.length > 0 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {addresses.map((addr) => (
                    <AddressCard
                      key={addr._id}
                      address={addr}
                      selected={selectedAddress?._id === addr._id}
                      onSelect={setSelectedAddress}
                    />
                  ))}
                </div>
              )}

              {showNewForm && (
                <form onSubmit={handleSaveAddress} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#303030]">Full Name</label>
                    <input
                      type="text"
                      required
                      value={newAddress.fullName}
                      onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#303030]">Mobile Number</label>
                    <input
                      type="text"
                      required
                      maxLength={10}
                      value={newAddress.mobile}
                      onChange={(e) => setNewAddress({ ...newAddress, mobile: e.target.value })}
                      placeholder="10-digit mobile"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#303030]">PIN Code</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={newAddress.pinCode}
                      onChange={(e) => setNewAddress({ ...newAddress, pinCode: e.target.value })}
                      placeholder="6-digit PIN"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#303030]">Address Type</label>
                    <select
                      value={newAddress.addressType}
                      onChange={(e) => setNewAddress({ ...newAddress, addressType: e.target.value })}
                      className="input-field"
                    >
                      <option value="Home">Home</option>
                      <option value="Office">Office</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-bold text-[#303030]">
                      House / Street Address
                    </label>
                    <input
                      type="text"
                      required
                      value={newAddress.addressLine}
                      onChange={(e) => setNewAddress({ ...newAddress, addressLine: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#303030]">Landmark</label>
                    <input
                      type="text"
                      value={newAddress.landmark}
                      onChange={(e) => setNewAddress({ ...newAddress, landmark: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#303030]">City</label>
                      <input
                        type="text"
                        required
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#303030]">State</label>
                      <input
                        type="text"
                        required
                        value={newAddress.state}
                        onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                        className="input-field"
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2 flex justify-end">
                    <button type="submit" className="btn-primary">
                      Save &amp; Select Address
                    </button>
                  </div>
                </form>
              )}

              <div className="flex justify-end border-t border-[#E8E5E2] pt-5">
                <button
                  type="button"
                  disabled={!selectedAddress}
                  onClick={() => setStep(2)}
                  className="btn-primary px-8"
                >
                  Continue to Delivery Options
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: DELIVERY OPTIONS */}
          {step === 2 && (
            <div className="rounded-3xl border border-[#E8E5E2] bg-white p-6 sm:p-8 space-y-6">
              <h2 className="text-xl font-bold text-[#171717]">2. Choose Delivery Speed</h2>

              <div className="space-y-4">
                {[
                  {
                    id: 'Standard',
                    title: 'Standard Delivery',
                    desc: `Estimated arrival by ${formatDate(Date.now() + 4 * 86400000)}`,
                    charge: (summary.itemsTotal || 0) >= 999 ? 'FREE' : '₹79',
                  },
                  {
                    id: 'Express',
                    title: 'Express Priority Courier',
                    desc: `Guaranteed arrival by ${formatDate(Date.now() + 2 * 86400000)}`,
                    charge: '₹149',
                  },
                ].map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex cursor-pointer items-center justify-between rounded-2xl border p-5 transition ${
                      deliveryMethod === opt.id
                        ? 'border-[#F45B18] bg-[#FFF8F3]'
                        : 'border-[#E8E5E2] hover:border-[#F45B18]/40'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <input
                        type="radio"
                        name="deliveryMethod"
                        checked={deliveryMethod === opt.id}
                        onChange={() => setDeliveryMethod(opt.id)}
                        className="h-4 w-4 accent-[#F45B18]"
                      />
                      <div>
                        <p className="font-bold text-[#171717]">{opt.title}</p>
                        <p className="text-sm text-[#777777]">{opt.desc}</p>
                      </div>
                    </div>
                    <span className="text-base font-extrabold text-[#F45B18]">{opt.charge}</span>
                  </label>
                ))}
              </div>

              <div className="flex justify-between border-t border-[#E8E5E2] pt-5">
                <button type="button" onClick={() => setStep(1)} className="btn-secondary">
                  Back
                </button>
                <button type="button" onClick={() => setStep(3)} className="btn-primary px-8">
                  Continue to Payment
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: PAYMENT METHOD */}
          {step === 3 && (
            <div className="rounded-3xl border border-[#E8E5E2] bg-white p-6 sm:p-8 space-y-6">
              <h2 className="text-xl font-bold text-[#171717]">3. Select Payment Method</h2>

              <div className="space-y-3">
                {PAYMENT_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMethod === opt.id;
                  return (
                    <div
                      key={opt.id}
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`cursor-pointer rounded-2xl border p-4 transition ${
                        active
                          ? 'border-[#F45B18] bg-[#FFF8F3]'
                          : 'border-[#E8E5E2] hover:border-[#F45B18]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3.5">
                          <input
                            type="radio"
                            name="paymentMethod"
                            checked={active}
                            onChange={() => setPaymentMethod(opt.id)}
                            className="h-4 w-4 accent-[#F45B18]"
                          />
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FCE8DC] text-[#F45B18]">
                            <Icon size={18} />
                          </div>
                          <div>
                            <p className="font-bold text-[#171717]">{opt.label}</p>
                            <p className="text-xs text-[#777777]">{opt.desc}</p>
                          </div>
                        </div>
                      </div>

                      {active && opt.id === 'UPI' && (
                        <div className="mt-4 pl-8">
                          <input
                            type="text"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            placeholder="Enter UPI ID (e.g. name@okaxis)"
                            className="input-field max-w-sm"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between border-t border-[#E8E5E2] pt-5">
                <button type="button" onClick={() => setStep(2)} className="btn-secondary">
                  Back
                </button>
                <button type="button" onClick={() => setStep(4)} className="btn-primary px-8">
                  Review Order
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: ORDER REVIEW & PLACE */}
          {step === 4 && (
            <div className="rounded-3xl border border-[#E8E5E2] bg-white p-6 sm:p-8 space-y-6">
              <h2 className="text-xl font-bold text-[#171717]">4. Review &amp; Place Order</h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-[#FFF8F3] p-4">
                  <p className="text-xs font-bold uppercase text-[#F45B18]">Delivering To</p>
                  <p className="mt-1 font-bold text-[#171717]">{selectedAddress?.fullName}</p>
                  <p className="text-sm text-[#303030]">
                    {selectedAddress?.addressLine}, {selectedAddress?.city} - {selectedAddress?.pinCode}
                  </p>
                  <p className="mt-1 text-xs text-[#777777]">Mobile: {selectedAddress?.mobile}</p>
                </div>
                <div className="rounded-2xl bg-[#FFF8F3] p-4">
                  <p className="text-xs font-bold uppercase text-[#F45B18]">
                    Delivery &amp; Payment
                  </p>
                  <p className="mt-1 font-bold text-[#171717]">
                    {deliveryMethod} Delivery (Est. {formatDate(estimatedDate)})
                  </p>
                  <p className="text-sm text-[#303030]">Payment: {paymentMethod}</p>
                  {summary.appliedCoupon && (
                    <p className="mt-1 text-xs font-bold text-[#F45B18]">
                      Coupon: {summary.appliedCoupon.code}
                    </p>
                  )}
                </div>
              </div>

              <div className="divide-y divide-[#E8E5E2] rounded-2xl border border-[#E8E5E2] px-4">
                {items.map((item) => (
                  <div key={item._id} className="flex items-center gap-4 py-3.5">
                    <img
                      src={item.product?.images?.[0]?.url}
                      alt={item.product?.name}
                      onError={handleImageError}
                      className="h-14 w-14 rounded-xl bg-[#FFF8F3] object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-bold text-[#171717]">
                        {item.product?.name}
                      </p>
                      <p className="text-xs text-[#777777]">
                        Qty: {item.quantity}
                        {item.selectedColor ? ` · ${item.selectedColor}` : ''}
                        {item.selectedSize ? ` · ${item.selectedSize}` : ''}
                      </p>
                    </div>
                    <p className="text-sm font-extrabold text-[#171717]">
                      {formatCurrency((item.product?.price || 0) * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex justify-between border-t border-[#E8E5E2] pt-5">
                <button type="button" onClick={() => setStep(3)} className="btn-secondary">
                  Back
                </button>
                <button
                  type="button"
                  disabled={placing}
                  onClick={handlePlaceOrder}
                  className="btn-primary px-8 py-3.5"
                >
                  {placing ? 'Confirming Order...' : 'Place Order'}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-4">
          <PriceSummary summary={summary} deliveryOverride={deliveryCharge} />
        </div>
      </div>
    </div>
  );
}
