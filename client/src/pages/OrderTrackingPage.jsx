import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Truck, Calendar, Hash } from 'lucide-react';
import api from '../services/api';
import Breadcrumb from '../components/Breadcrumb';
import OrderTimeline from '../components/OrderTimeline';
import { StatusBadge } from '../components/OrderCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorState from '../components/ErrorState';
import { formatDate } from '../utils/format';

export default function OrderTrackingPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/orders/${orderId}`);
        setOrder(data.order);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to locate shipment');
      } finally {
        setLoading(false);
      }
    })();
  }, [orderId]);

  if (loading) return <LoadingSkeleton type="page" />;
  if (error || !order) {
    return (
      <div className="shoplyn-container py-6">
        <ErrorState title="Tracking unavailable" message={error} />
      </div>
    );
  }

  return (
    <div className="shoplyn-container py-4 sm:py-6">
      <Breadcrumb
        items={[
          { label: 'My Orders', to: '/my-orders' },
          { label: `Track ${order.orderNumber}` },
        ]}
      />

      <div className="mx-auto max-w-3xl space-y-4">
        <div className="rounded-2xl border border-[#E8E5E2] bg-[#FFF8F3] p-4 sm:rounded-3xl sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#F45B18]">
                Live Shipment Status
              </p>
              <h1 className="mt-1 text-2xl font-extrabold text-[#171717]">
                Order {order.orderNumber}
              </h1>
            </div>
            <StatusBadge status={order.orderStatus} />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-white p-4 border border-[#E8E5E2]">
              <p className="flex items-center gap-1.5 text-xs text-[#777777]">
                <Hash size={13} className="text-[#F45B18]" /> Tracking Number
              </p>
              <p className="mt-1 text-sm font-bold text-[#171717]">
                {order.trackingNumber || 'Pending Dispatch'}
              </p>
            </div>
            <div className="rounded-2xl bg-white p-4 border border-[#E8E5E2]">
              <p className="flex items-center gap-1.5 text-xs text-[#777777]">
                <Truck size={13} className="text-[#F45B18]" /> Delivery Partner
              </p>
              <p className="mt-1 text-sm font-bold text-[#171717]">
                {order.deliveryPartner || 'Shoplyn Express'}
              </p>
            </div>
            <div className="rounded-2xl bg-white p-4 border border-[#E8E5E2]">
              <p className="flex items-center gap-1.5 text-xs text-[#777777]">
                <Calendar size={13} className="text-[#F45B18]" /> Estimated Delivery
              </p>
              <p className="mt-1 text-sm font-bold text-[#171717]">
                {formatDate(order.estimatedDeliveryDate)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E5E2] bg-white p-4 sm:rounded-3xl sm:p-6">
          <h2 className="mb-4 text-lg font-bold text-[#171717]">Package Journey</h2>
          <OrderTimeline timeline={order.timeline} />

          <div className="mt-5 flex justify-end border-t border-[#E8E5E2] pt-4">
            <Link to={`/order/${order.orderNumber}`} className="btn-secondary text-xs">
              View Full Order Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
