import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Download, Truck, XCircle, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Breadcrumb from '../components/Breadcrumb';
import OrderTimeline from '../components/OrderTimeline';
import { StatusBadge } from '../components/OrderCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorState from '../components/ErrorState';
import { formatCurrency, formatDate, handleImageError } from '../utils/format';

export default function OrderDetailsPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrder = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/orders/${orderId}`);
      setOrder(data.order);
    } catch (err) {
      setError(err.response?.data?.message || 'Order not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [orderId]);

  const handleDownloadInvoice = () => {
    if (!order) return;
    const content = [
      `SHOPLYN TAX INVOICE`,
      `Order Number: ${order.orderNumber}`,
      `Date: ${formatDate(order.createdAt)}`,
      `Customer: ${order.shippingAddress.fullName} (+91 ${order.shippingAddress.mobile})`,
      `Shipping Address: ${order.shippingAddress.addressLine}, ${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pinCode}`,
      `Payment: ${order.paymentMethod} (${order.paymentStatus})`,
      ``,
      `ITEMS:`,
      ...order.items.map(
        (i) => `- ${i.name} x${i.quantity} = ₹${i.price * i.quantity}`
      ),
      ``,
      `Subtotal: ₹${order.itemsTotal}`,
      `Discount: -₹${order.discountAmount}`,
      `Delivery: ₹${order.deliveryCharge}`,
      `Total Paid: ₹${order.totalAmount}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Invoice-${order.orderNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Invoice downloaded');
  };

  const handleCancel = async () => {
    try {
      await api.post(`/orders/${order.orderNumber}/cancel`, {
        reason: 'Cancelled from order details',
      });
      toast.success('Order cancelled');
      loadOrder();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel');
    }
  };

  const handleReturn = async () => {
    try {
      await api.post(`/orders/${order.orderNumber}/return`, {
        reason: 'Return requested by customer',
      });
      toast.success('Return request submitted');
      loadOrder();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not request return');
    }
  };

  if (loading) return <LoadingSkeleton type="page" />;
  if (error || !order) {
    return (
      <div className="shoplyn-container py-6">
        <ErrorState title="Order unavailable" message={error} />
      </div>
    );
  }

  return (
    <div className="shoplyn-container py-4 sm:py-6">
      <Breadcrumb
        items={[{ label: 'My Orders', to: '/my-orders' }, { label: order.orderNumber }]}
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8E5E2] bg-[#FFF8F3] p-4 sm:rounded-3xl sm:p-5">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold text-[#171717]">
              Order {order.orderNumber}
            </h1>
            <StatusBadge status={order.orderStatus} />
          </div>
          <p className="mt-1 text-sm text-[#777777]">
            Placed on {formatDate(order.createdAt)} · Tracking: {order.trackingNumber}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={handleDownloadInvoice} className="btn-secondary py-2.5 text-xs">
            <Download size={14} /> Invoice
          </button>
          <Link to={`/track-order/${order.orderNumber}`} className="btn-primary py-2.5 text-xs">
            <Truck size={14} /> Track Order
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {/* Items */}
          <div className="rounded-2xl border border-[#E8E5E2] bg-white p-4 sm:p-5">
            <h2 className="mb-4 text-lg font-bold text-[#171717]">Ordered Items</h2>
            <div className="divide-y divide-[#E8E5E2]">
              {order.items.map((item) => (
                <div key={item._id} className="flex items-center gap-4 py-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={handleImageError}
                    className="h-20 w-20 rounded-xl bg-[#FFF8F3] object-cover"
                  />
                  <div className="flex-1">
                    <Link
                      to={`/product/${item.slug}`}
                      className="font-bold text-[#171717] hover:text-[#F45B18]"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-[#777777]">
                      Qty: {item.quantity}
                      {item.selectedColor ? ` · ${item.selectedColor}` : ''}
                      {item.selectedSize ? ` · ${item.selectedSize}` : ''}
                    </p>
                  </div>
                  <p className="text-base font-extrabold text-[#171717]">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Timeline */}
          <div className="rounded-2xl border border-[#E8E5E2] bg-white p-6">
            <h2 className="mb-5 text-lg font-bold text-[#171717]">Shipment Timeline</h2>
            <OrderTimeline timeline={order.timeline} />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-[#E8E5E2] bg-white p-6 space-y-3">
            <h3 className="text-base font-bold text-[#171717]">Shipping Address</h3>
            <p className="text-sm font-bold text-[#171717]">{order.shippingAddress.fullName}</p>
            <p className="text-sm text-[#303030]">
              {order.shippingAddress.addressLine}, {order.shippingAddress.city},{' '}
              {order.shippingAddress.state} — {order.shippingAddress.pinCode}
            </p>
            <p className="text-xs text-[#777777]">Mobile: +91 {order.shippingAddress.mobile}</p>
          </div>

          <div className="rounded-2xl border border-[#E8E5E2] bg-[#FFF8F3] p-6 space-y-3 text-sm">
            <h3 className="text-base font-bold text-[#171717]">Payment &amp; Totals</h3>
            <div className="flex justify-between">
              <span className="text-[#777777]">Payment Method</span>
              <span className="font-semibold text-[#171717]">
                {order.paymentMethod} ({order.paymentStatus})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#777777]">Items Subtotal</span>
              <span className="font-semibold">{formatCurrency(order.itemsTotal)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-[#F45B18]">
                <span>Coupon Discount</span>
                <span>-{formatCurrency(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#777777]">Delivery</span>
              <span>{order.deliveryCharge === 0 ? 'FREE' : formatCurrency(order.deliveryCharge)}</span>
            </div>
            <div className="flex justify-between border-t border-[#E8E5E2] pt-3">
              <span className="font-bold text-[#171717]">Total</span>
              <span className="text-lg font-extrabold text-[#171717]">
                {formatCurrency(order.totalAmount)}
              </span>
            </div>
          </div>

          {['Processing', 'Packed', 'Shipped'].includes(order.orderStatus) && (
            <button type="button" onClick={handleCancel} className="btn-secondary w-full">
              <XCircle size={16} /> Cancel Order
            </button>
          )}
          {order.orderStatus === 'Delivered' && (
            <button type="button" onClick={handleReturn} className="btn-soft w-full">
              <RotateCcw size={16} /> Request Return
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
