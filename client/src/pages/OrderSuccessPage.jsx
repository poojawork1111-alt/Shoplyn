import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Truck, ArrowRight } from 'lucide-react';
import api from '../services/api';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { formatCurrency, formatDate } from '../utils/format';

export default function OrderSuccessPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/orders/${orderId}`);
        setOrder(data.order);
      } catch {
        // fallback if just placed
      } finally {
        setLoading(false);
      }
    })();
  }, [orderId]);

  if (loading) return <LoadingSkeleton type="page" />;

  return (
    <div className="shoplyn-container py-6 sm:py-8">
      <div className="mx-auto max-w-2xl rounded-2xl border border-[#E8E5E2] bg-[#FFF8F3] p-5 text-center sm:rounded-3xl sm:p-8">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#F45B18] text-white shadow-lg">
          <CheckCircle2 size={40} />
        </div>

        <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-[#F45B18]">
          Order Confirmed
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-[#171717]">
          Thank you for shopping with Shoplyn!
        </h1>
        <p className="mt-3 text-sm text-[#303030]">
          Your order <strong className="text-[#171717]">{order?.orderNumber || orderId}</strong> has
          been confirmed and is now being prepared for dispatch.
        </p>

        {order && (
          <div className="mt-5 rounded-2xl border border-[#E8E5E2] bg-white p-4 text-left space-y-2.5 text-sm sm:p-5">
            <div className="flex justify-between">
              <span className="text-[#777777]">Order ID</span>
              <span className="font-bold text-[#171717]">{order.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#777777]">Estimated Delivery</span>
              <span className="font-bold text-[#171717]">
                {formatDate(order.estimatedDeliveryDate)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#777777]">Payment Method</span>
              <span className="font-semibold text-[#303030]">
                {order.paymentMethod} ({order.paymentStatus})
              </span>
            </div>
            <div className="flex justify-between border-t border-[#E8E5E2] pt-3">
              <span className="font-bold text-[#171717]">Total Paid</span>
              <span className="text-lg font-extrabold text-[#F45B18]">
                {formatCurrency(order.totalAmount)}
              </span>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link to={`/track-order/${order?.orderNumber || orderId}`} className="btn-primary px-7">
            <Truck size={16} />
            Track Order
          </Link>
          <Link to="/products" className="btn-secondary px-7">
            Continue Shopping
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
