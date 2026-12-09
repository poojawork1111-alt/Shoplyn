import { useEffect, useState } from 'react';
import { Package } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Breadcrumb from '../components/Breadcrumb';
import OrderCard from '../components/OrderCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import { useStoreSync } from '../hooks/useStoreSync';

const FILTERS = ['All', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Returned'];

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const loadOrders = async (status = statusFilter, silent = false) => {
    if (!silent) setLoading(true);
    try {
      const { data } = await api.get('/orders/my-orders', {
        params: status !== 'All' ? { status } : {},
      });
      setOrders(data.orders || []);
    } catch {
      if (!silent) setOrders([]);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders(statusFilter);
  }, [statusFilter]);

  useStoreSync(() => {
    loadOrders(statusFilter, true);
  });

  const handleCancel = async (orderNumber) => {
    try {
      await api.post(`/orders/${orderNumber}/cancel`, { reason: 'Cancelled by customer' });
      toast.success(`Order ${orderNumber} cancelled`);
      loadOrders(statusFilter);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to cancel order');
    }
  };

  const handleReturn = async (orderNumber) => {
    try {
      await api.post(`/orders/${orderNumber}/return`, { reason: 'Return requested by customer' });
      toast.success(`Return initiated for ${orderNumber}`);
      loadOrders(statusFilter);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to request return');
    }
  };

  return (
    <div className="shoplyn-container py-4 sm:py-6">
      <Breadcrumb items={[{ label: 'My Orders' }]} />

      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 sm:mb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-[#171717]">My Orders</h1>
          <p className="mt-1 text-sm text-[#777777]">
            Track, manage, cancel, or download invoices for your Shoplyn purchases.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setStatusFilter(f)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                statusFilter === f
                  ? 'bg-[#F45B18] text-white'
                  : 'border border-[#E8E5E2] bg-white text-[#303030] hover:border-[#F45B18]'
              }`}
            >
              {f === 'All' ? 'All Orders' : f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton count={4} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders found"
          description={
            statusFilter === 'All'
              ? "You haven't placed any orders yet. Explore our latest collection!"
              : `You have no orders marked as ${statusFilter}.`
          }
          actionLabel="Explore Catalog"
          actionTo="/products"
        />
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <OrderCard
              key={order._id}
              order={order}
              onCancel={handleCancel}
              onReturn={handleReturn}
            />
          ))}
        </div>
      )}
    </div>
  );
}
