import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatDate } from '../../utils/format';

export default function AdminSettingsPage() {
  const [tickets, setTickets] = useState([]);
  const [storeConfig, setStoreConfig] = useState({
    storeName: 'Shoplyn',
    supportEmail: 'concierge@shoplyn.store',
    freeShippingThreshold: 999,
    expressDeliveryFee: 149,
  });

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/admin/tickets');
        setTickets(data.tickets || []);
      } catch {
        // ignore
      }
    })();
  }, []);

  const handleSaveConfig = (e) => {
    e.preventDefault();
    toast.success('Storefront settings saved');
  };

  const handleTicketStatus = async (id, status) => {
    await api.patch(`/admin/tickets/${id}`, { status });
    setTickets((prev) => prev.map((t) => (t._id === id ? { ...t, status } : t)));
    toast.success(`Ticket marked ${status}`);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#171717]">Store Settings &amp; Support Desk</h1>
        <p className="text-sm text-[#777777]">Configure shipping thresholds and respond to support tickets.</p>
      </div>

      <form
        onSubmit={handleSaveConfig}
        className="max-w-2xl rounded-2xl border border-[#E8E5E2] bg-white p-6 space-y-4"
      >
        <h2 className="text-lg font-bold text-[#171717]">Storefront Configuration</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold">Store Name</label>
            <input
              type="text"
              value={storeConfig.storeName}
              onChange={(e) => setStoreConfig({ ...storeConfig, storeName: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Concierge Email</label>
            <input
              type="email"
              value={storeConfig.supportEmail}
              onChange={(e) => setStoreConfig({ ...storeConfig, supportEmail: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Free Delivery Threshold (₹)</label>
            <input
              type="number"
              value={storeConfig.freeShippingThreshold}
              onChange={(e) =>
                setStoreConfig({ ...storeConfig, freeShippingThreshold: Number(e.target.value) })
              }
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Express Delivery Fee (₹)</label>
            <input
              type="number"
              value={storeConfig.expressDeliveryFee}
              onChange={(e) =>
                setStoreConfig({ ...storeConfig, expressDeliveryFee: Number(e.target.value) })
              }
              className="input-field"
            />
          </div>
        </div>
        <button type="submit" className="btn-primary">
          Save Settings
        </button>
      </form>

      <div className="rounded-2xl border border-[#E8E5E2] bg-white p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#171717]">
          Customer Support Tickets ({tickets.length})
        </h2>
        {tickets.length === 0 ? (
          <p className="text-sm text-[#777777]">No support tickets submitted yet.</p>
        ) : (
          <div className="space-y-3">
            {tickets.map((t) => (
              <div
                key={t._id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#FFF8F3] p-4"
              >
                <div>
                  <p className="text-xs font-bold text-[#F45B18]">
                    {t.category} · {formatDate(t.createdAt)}
                  </p>
                  <p className="font-bold text-[#171717]">{t.subject}</p>
                  <p className="text-xs text-[#303030]">
                    {t.name} ({t.email}) — {t.message}
                  </p>
                </div>
                <select
                  value={t.status}
                  onChange={(e) => handleTicketStatus(t._id, e.target.value)}
                  className="input-field w-36 py-1.5 text-xs font-bold"
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
