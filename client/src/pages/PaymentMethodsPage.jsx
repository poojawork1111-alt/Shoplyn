import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CreditCard, Plus, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Breadcrumb from '../components/Breadcrumb';
import PaymentMethodCard from '../components/PaymentMethodCard';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import { setUser } from '../redux/authSlice';

export default function PaymentMethodsPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const methods = user?.savedPaymentMethods || [];

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    type: 'UPI',
    label: '',
    identifier: '',
    provider: '',
    expiryMonthYear: '',
    isDefault: true,
  });

  const refreshMethods = (savedPaymentMethods) => {
    dispatch(setUser({ ...user, savedPaymentMethods }));
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    let maskedIdentifier = form.identifier.trim();
    if (form.type === 'Card') {
      const digits = maskedIdentifier.replace(/\D/g, '');
      const last4 = digits.slice(-4) || '0000';
      maskedIdentifier = `•••• •••• •••• ${last4}`;
    }

    try {
      const { data } = await api.post('/auth/payment-methods', {
        type: form.type,
        label: form.label,
        maskedIdentifier,
        provider: form.provider,
        expiryMonthYear: form.type === 'Card' ? form.expiryMonthYear : '',
        isDefault: form.isDefault,
      });
      refreshMethods(data.savedPaymentMethods);
      setOpen(false);
      setForm({
        type: 'UPI',
        label: '',
        identifier: '',
        provider: '',
        expiryMonthYear: '',
        isDefault: false,
      });
      toast.success('Payment method saved securely');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to save method');
    }
  };

  const handleRemove = async (id) => {
    const { data } = await api.delete(`/auth/payment-methods/${id}`);
    refreshMethods(data.savedPaymentMethods);
    toast.success('Payment method removed');
  };

  const handleDefault = async (id) => {
    const { data } = await api.patch(`/auth/payment-methods/${id}/default`);
    refreshMethods(data.savedPaymentMethods);
    toast.success('Default payment method updated');
  };

  return (
    <div className="shoplyn-container py-4 sm:py-6">
      <Breadcrumb items={[{ label: 'Profile', to: '/profile' }, { label: 'Payment Methods' }]} />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-[#171717]">Saved Payment Methods</h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-[#777777]">
            <ShieldCheck size={15} className="text-[#F45B18]" />
            Tokenized display preferences only — raw card numbers are never stored.
          </p>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="btn-primary">
          <Plus size={16} /> Add Payment Method
        </button>
      </div>

      {methods.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No Saved Payment Methods"
          description="Save a UPI handle or tokenized card label for faster checkout."
          actionLabel="Add Method"
          onAction={() => setOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {methods.map((m) => (
            <PaymentMethodCard
              key={m._id}
              method={m}
              onRemove={handleRemove}
              onSetDefault={handleDefault}
            />
          ))}
        </div>
      )}

      <Modal isOpen={open} onClose={() => setOpen(false)} title="Add Payment Method">
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#303030]">Method Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="input-field"
            >
              <option value="UPI">UPI</option>
              <option value="Card">Card (Tokenized)</option>
              <option value="NetBanking">Net Banking</option>
              <option value="Wallet">Wallet</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#303030]">Label</label>
            <input
              type="text"
              required
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              placeholder={form.type === 'UPI' ? 'Personal GPay' : 'HDFC Visa'}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#303030]">
              {form.type === 'Card' ? 'Last 4 Digits Only' : 'UPI ID / Account Handle'}
            </label>
            <input
              type="text"
              required
              maxLength={form.type === 'Card' ? 4 : 40}
              value={form.identifier}
              onChange={(e) => setForm({ ...form, identifier: e.target.value })}
              placeholder={form.type === 'Card' ? '4821' : 'name@okaxis'}
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#303030]">Provider</label>
              <input
                type="text"
                value={form.provider}
                onChange={(e) => setForm({ ...form, provider: e.target.value })}
                placeholder="Visa / Axis / Paytm"
                className="input-field"
              />
            </div>
            {form.type === 'Card' && (
              <div>
                <label className="mb-1 block text-xs font-bold text-[#303030]">Expiry (MM/YY)</label>
                <input
                  type="text"
                  value={form.expiryMonthYear}
                  onChange={(e) => setForm({ ...form, expiryMonthYear: e.target.value })}
                  placeholder="09/29"
                  className="input-field"
                />
              </div>
            )}
          </div>

          <button type="submit" className="btn-primary w-full">
            Save Payment Method
          </button>
        </form>
      </Modal>
    </div>
  );
}
