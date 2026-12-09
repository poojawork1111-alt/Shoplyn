import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { formatCurrency, formatDate } from '../../utils/format';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/customers');
      setCustomers(data.customers || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (id) => {
    await api.patch(`/admin/customers/${id}/toggle`);
    toast.success('Customer status updated');
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#171717]">Customers</h1>
        <p className="text-sm text-[#777777]">Customer lifetime value, orders, and account controls.</p>
      </div>

      {loading ? (
        <LoadingSkeleton count={4} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E8E5E2] bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E8E5E2] bg-[#FFF8F3] text-xs uppercase text-[#777777]">
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Mobile</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Total Spent</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E5E2]">
              {customers.map((c) => (
                <tr key={c._id}>
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#171717]">{c.name}</p>
                    <p className="text-xs text-[#777777]">{c.email}</p>
                  </td>
                  <td className="px-4 py-3 text-[#303030]">{c.mobile || '—'}</td>
                  <td className="px-4 py-3 text-xs text-[#777777]">{formatDate(c.createdAt)}</td>
                  <td className="px-4 py-3 font-bold">{c.orderCount}</td>
                  <td className="px-4 py-3 font-extrabold text-[#171717]">
                    {formatCurrency(c.totalSpent)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        c.isActive
                          ? 'bg-[#FCE8DC] text-[#F45B18]'
                          : 'bg-[#F5F5F5] text-[#777777]'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleStatus(c._id)}
                      className="btn-secondary py-1.5 px-3 text-xs"
                    >
                      {c.isActive ? 'Suspend' : 'Activate'}
                    </button>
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
