import { useState } from 'react';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Breadcrumb from '../components/Breadcrumb';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post('/support/tickets', {
        ...form,
        category: 'General',
      });
      toast.success(data.message);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to send message');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="shoplyn-container py-4 sm:py-6">
      <Breadcrumb items={[{ label: 'Contact Us' }]} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F45B18]">
              Get in Touch
            </p>
            <h1 className="mt-2 text-3xl font-extrabold text-[#171717]">
              We&rsquo;d love to hear from you.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#777777]">
              Whether you have a question about sizing, partner brands, or bulk corporate gifting,
              our Pune studio desk is ready to help.
            </p>
          </div>

          <div className="space-y-3.5 rounded-2xl border border-[#E8E5E2] bg-[#FFF8F3] p-5 sm:rounded-3xl">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 text-[#F45B18]" size={18} />
              <div>
                <p className="text-xs font-bold uppercase text-[#777777]">Email</p>
                <p className="text-sm font-bold text-[#171717]">concierge@shoplyn.store</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 text-[#F45B18]" size={18} />
              <div>
                <p className="text-xs font-bold uppercase text-[#777777]">Phone</p>
                <p className="text-sm font-bold text-[#171717]">+91 20 4120 8899</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 text-[#F45B18]" size={18} />
              <div>
                <p className="text-xs font-bold uppercase text-[#777777]">Headquarters</p>
                <p className="text-sm font-semibold text-[#171717]">
                  Lane 7, Koregaon Park, Pune 411001, Maharashtra
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 text-[#F45B18]" size={18} />
              <div>
                <p className="text-xs font-bold uppercase text-[#777777]">Concierge Hours</p>
                <p className="text-sm font-semibold text-[#171717]">
                  Monday – Sunday, 9:00 AM – 9:00 PM IST
                </p>
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-2xl border border-[#E8E5E2] bg-white p-5 shadow-card space-y-4 sm:rounded-3xl sm:p-6"
        >
          <h2 className="text-xl font-extrabold text-[#171717]">Send Us a Message</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#303030]">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#303030]">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#303030]">Subject</label>
            <input
              type="text"
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#303030]">Message</label>
            <textarea
              rows={5}
              required
              minLength={10}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="input-field"
            />
          </div>
          <button type="submit" disabled={busy} className="btn-primary px-8 py-3.5">
            {busy ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}
