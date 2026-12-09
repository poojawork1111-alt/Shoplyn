import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { StatusBadge } from '../../components/OrderCard';
import { formatCurrency, formatDate } from '../../utils/format';

const STATUS_OPTIONS = [
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
  'Returned',
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/orders/admin/all');
      setOrders(data.orders || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      await api.patch(`/orders/admin/${id}/status`, { status });
      toast.success(`Order updated to ${status}`);
      setOrders((prev) =>
        prev.map((o) => (o._id === id ? { ...o, orderStatus: status } : o))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Status update failed');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#171717]">Orders Management</h1>
        <p className="text-sm text-[#777777]">
          Advance fulfillment states and trigger customer notifications.
        </p>
      </div>

      {loading ? (
        <LoadingSkeleton count={4} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E8E5E2] bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E8E5E2] bg-[#FFF8F3] text-xs uppercase text-[#777777]">
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E5E2]">
              {orders.map((ord) => (
                <tr key={ord._id}>
                  <td className="px-4 py-3 font-bold text-[#171717]">{ord.orderNumber}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#171717]">{ord.user?.name}</p>
                    <p className="text-xs text-[#777777]">{ord.user?.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#777777]">{formatDate(ord.createdAt)}</td>
                  <td className="px-4 py-3 text-xs font-semibold">
                    {ord.paymentMethod} · {ord.paymentStatus}
                  </td>
                  <td className="px-4 py-3 font-extrabold text-[#171717]">
                    {formatCurrency(ord.totalAmount)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={ord.orderStatus} />
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={ord.orderStatus}
                      onChange={(e) => handleStatusChange(ord._id, e.target.value)}
                      className="input-field py-1.5 text-xs font-semibold"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
