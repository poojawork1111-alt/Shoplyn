import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Modal from '../../components/Modal';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { formatDate } from '../../utils/format';

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    code: '',
    title: '',
    description: '',
    discountType: 'percentage',
    discountValue: 15,
    maxDiscount: 2000,
    minOrderAmount: 999,
    expiresAt: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
  });

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/coupons/admin');
      setCoupons(data.coupons || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/coupons', {
        ...form,
        discountValue: Number(form.discountValue),
        maxDiscount: Number(form.maxDiscount),
        minOrderAmount: Number(form.minOrderAmount),
      });
      toast.success('Coupon created');
      setOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create coupon');
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/coupons/${id}`);
    toast.success('Coupon deleted');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#171717]">Coupons &amp; Promotions</h1>
          <p className="text-sm text-[#777777]">Create discount codes and track redemptions.</p>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="btn-primary">
          <Plus size={16} /> Create Coupon
        </button>
      </div>

      {loading ? (
        <LoadingSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {coupons.map((c) => (
            <div
              key={c._id}
              className="rounded-2xl border border-[#E8E5E2] bg-white p-5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-[#FCE8DC] px-2.5 py-1 text-xs font-extrabold text-[#F45B18]">
                  {c.code}
                </span>
                <button
                  type="button"
                  onClick={() => handleDelete(c._id)}
                  className="text-[#777777] hover:text-[#F45B18]"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <h3 className="font-bold text-[#171717]">{c.title}</h3>
              <p className="text-xs text-[#777777]">{c.description}</p>
              <div className="pt-2 text-xs font-semibold text-[#303030] border-t border-[#E8E5E2] flex justify-between">
                <span>Used: {c.usedCount}</span>
                <span>Expires: {formatDate(c.expiresAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={open} onClose={() => setOpen(false)} title="Create Coupon">
        <form onSubmit={handleCreate} className="space-y-4">
          <input
            type="text"
            required
            placeholder="Code (e.g. FESTIVE20)"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            className="input-field uppercase"
          />
          <input
            type="text"
            required
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-field"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={form.discountType}
              onChange={(e) => setForm({ ...form, discountType: e.target.value })}
              className="input-field"
            >
              <option value="percentage">Percentage (%)</option>
              <option value="flat">Flat Amount (₹)</option>
            </select>
            <input
              type="number"
              required
              placeholder="Discount Value"
              value={form.discountValue}
              onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              placeholder="Min Order (₹)"
              value={form.minOrderAmount}
              onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
              className="input-field"
            />
            <input
              type="date"
              required
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
              className="input-field"
            />
          </div>
          <button type="submit" className="btn-primary w-full">
            Save Coupon
          </button>
        </form>
      </Modal>
    </div>
  );
}
