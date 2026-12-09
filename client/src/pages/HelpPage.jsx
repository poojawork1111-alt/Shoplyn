import { useState } from 'react';
import { Package, CreditCard, Truck, RotateCcw, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Breadcrumb from '../components/Breadcrumb';

const TOPICS = [
  { icon: Package, title: 'Orders & Tracking', desc: 'Modify, track, or cancel active shipments.' },
  { icon: CreditCard, title: 'Payments & Refunds', desc: 'UPI, Card, NetBanking & refund timelines.' },
  { icon: Truck, title: 'Shipping & Delivery', desc: 'Express windows, PIN serviceability & fees.' },
  { icon: RotateCcw, title: 'Returns & Exchanges', desc: '14-day pickups & quality guarantees.' },
];

const FAQS = [
  {
    q: 'How long does standard vs express delivery take?',
    a: 'Standard delivery takes 3–4 business days and is free on orders ₹999+. Express priority arrives within 24–48 hours.',
  },
  {
    q: 'How do I initiate a return or exchange?',
    a: 'Visit My Orders, open your delivered order, and click Request Return within 14 days of delivery. Pickup is scheduled at no cost.',
  },
  {
    q: 'When will my refund be credited after cancellation or return?',
    a: 'UPI & wallet refunds settle within 24–48 hours. Card & NetBanking refunds appear within 3–5 business days.',
  },
  {
    q: 'Are all Shoplyn products covered by brand warranty?',
    a: 'Yes, every item is sourced directly from brand ateliers or authorized studios and includes full manufacturer warranty.',
  },
];

export default function HelpPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const [form, setForm] = useState({
    name: '',
    email: '',
    category: 'Order',
    orderNumber: '',
    subject: '',
    message: '',
  });
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post('/support/tickets', form);
      toast.success(data.message);
      setForm({
        name: '',
        email: '',
        category: 'Order',
        orderNumber: '',
        subject: '',
        message: '',
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit ticket');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="shoplyn-container py-4 sm:py-6">
      <Breadcrumb items={[{ label: 'Help & Support' }]} />

      <div className="rounded-2xl border border-[#E8E5E2] bg-[#FFF8F3] p-5 sm:rounded-3xl sm:p-7">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F45B18]">
          Shoplyn Concierge
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-[#171717] sm:text-4xl">
          How can we assist you today?
        </h1>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TOPICS.map((t) => {
            const Icon = t.icon;
            return (
              <div
                key={t.title}
                className="rounded-2xl border border-[#E8E5E2] bg-white p-4"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FCE8DC] text-[#F45B18]">
                  <Icon size={18} />
                </div>
                <h3 className="mt-3 font-bold text-[#171717]">{t.title}</h3>
                <p className="mt-1 text-xs text-[#777777]">{t.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* FAQs */}
        <div className="lg:col-span-6 space-y-3">
          <h2 className="text-2xl font-extrabold text-[#171717]">
            Frequently Asked Questions
          </h2>
          {FAQS.map((item, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-[#E8E5E2] bg-white p-4"
            >
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="flex w-full items-center justify-between text-left text-sm font-bold text-[#171717]"
              >
                <span>{item.q}</span>
                <ChevronDown
                  size={16}
                  className={`transition ${openFaq === idx ? 'rotate-180 text-[#F45B18]' : ''}`}
                />
              </button>
              {openFaq === idx && (
                <p className="mt-2.5 text-sm leading-relaxed text-[#777777]">{item.a}</p>
              )}
            </div>
          ))}
        </div>

        {/* Support Ticket Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 rounded-2xl border border-[#E8E5E2] bg-[#FFF8F3] p-5 sm:rounded-3xl sm:p-6 space-y-3.5"
        >
          <h2 className="text-2xl font-extrabold text-[#171717]">Raise a Support Ticket</h2>
          <p className="text-sm text-[#777777]">
            Our specialist team responds within 24 hours.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Your Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
            />
            <input
              type="email"
              required
              placeholder="Your Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="input-field"
            >
              <option value="Order">Order Issue</option>
              <option value="Payment">Payment &amp; Billing</option>
              <option value="Delivery">Delivery Delay</option>
              <option value="Return & Refund">Return &amp; Refund</option>
              <option value="General">General Question</option>
            </select>
            <input
              type="text"
              placeholder="Order ID (Optional)"
              value={form.orderNumber}
              onChange={(e) => setForm({ ...form, orderNumber: e.target.value })}
              className="input-field"
            />
          </div>

          <input
            type="text"
            required
            placeholder="Subject"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className="input-field"
          />
          <textarea
            rows={4}
            required
            placeholder="Describe your request in detail..."
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="input-field"
          />

          <button type="submit" disabled={busy} className="btn-primary w-full py-3.5">
            {busy ? 'Submitting Ticket...' : 'Submit Support Request'}
          </button>
        </form>
      </div>
    </div>
  );
}
