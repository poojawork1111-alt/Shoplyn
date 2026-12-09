import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IndianRupee, ShoppingCart, Users, Package, AlertTriangle } from 'lucide-react';
import api from '../../services/api';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { StatusBadge } from '../../components/OrderCard';
import { formatCurrency, formatDate } from '../../utils/format';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/admin/stats');
        setData(res.data);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <LoadingSkeleton type="page" />;

  const stats = data?.stats || {};
  const cards = [
    {
      label: 'Total Sales',
      value: formatCurrency(stats.totalSales || 0),
      icon: IndianRupee,
    },
    { label: 'Total Orders', value: stats.totalOrders || 0, icon: ShoppingCart },
    { label: 'Customers', value: stats.totalCustomers || 0, icon: Users },
    { label: 'Active Products', value: stats.totalProducts || 0, icon: Package },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#171717]">Executive Overview</h1>
        <p className="text-sm text-[#777777]">
          Real-time revenue, fulfillment pipeline, and inventory alerts.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-2xl border border-[#E8E5E2] bg-white p-6 shadow-card"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#777777]">
                  {c.label}
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FCE8DC] text-[#F45B18]">
                  <Icon size={18} />
                </div>
              </div>
              <p className="mt-3 text-3xl font-extrabold text-[#171717]">{c.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Orders */}
        <div className="rounded-2xl border border-[#E8E5E2] bg-white p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#171717]">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-bold text-[#F45B18] hover:underline">
              Manage All →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E8E5E2] text-xs uppercase text-[#777777]">
                  <th className="py-2.5">Order</th>
                  <th className="py-2.5">Customer</th>
                  <th className="py-2.5">Date</th>
                  <th className="py-2.5">Amount</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E5E2]">
                {(data?.recentOrders || []).map((ord) => (
                  <tr key={ord._id}>
                    <td className="py-3 font-bold text-[#171717]">{ord.orderNumber}</td>
                    <td className="py-3 text-[#303030]">{ord.user?.name || 'Customer'}</td>
                    <td className="py-3 text-xs text-[#777777]">{formatDate(ord.createdAt)}</td>
                    <td className="py-3 font-bold">{formatCurrency(ord.totalAmount)}</td>
                    <td className="py-3">
                      <StatusBadge status={ord.orderStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Inventory */}
        <div className="rounded-2xl border border-[#E8E5E2] bg-white p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#171717]">
              <AlertTriangle size={18} className="text-[#F45B18]" />
              Low Stock Watchlist
            </h2>
            <Link to="/admin/products" className="text-xs font-bold text-[#F45B18] hover:underline">
              Inventory →
            </Link>
          </div>
          <div className="space-y-3">
            {(data?.lowStockProducts || []).length === 0 ? (
              <p className="text-sm text-[#777777]">All SKUs are well stocked.</p>
            ) : (
              data.lowStockProducts.map((p) => (
                <div
                  key={p._id}
                  className="flex items-center justify-between rounded-xl bg-[#FFF8F3] px-4 py-3"
                >
                  <div className="min-w-0 pr-3">
                    <p className="truncate text-sm font-bold text-[#171717]">{p.name}</p>
                    <p className="text-xs text-[#777777]">SKU: {p.sku}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#FCE8DC] px-3 py-1 text-xs font-extrabold text-[#F45B18]">
                    {p.stock} left
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
