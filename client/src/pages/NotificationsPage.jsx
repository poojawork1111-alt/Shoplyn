import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Breadcrumb from '../components/Breadcrumb';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { formatDate } from '../utils/format';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    toast.success('All notifications marked as read');
  };

  return (
    <div className="shoplyn-container py-4 sm:py-6">
      <Breadcrumb items={[{ label: 'Notifications' }]} />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-[#171717]">Notifications</h1>
          <p className="mt-1 text-sm text-[#777777]">
            Order updates, exclusive member offers, and account alerts.
          </p>
        </div>
        {notifications.some((n) => !n.isRead) && (
          <button type="button" onClick={markAllRead} className="btn-soft text-xs">
            <CheckCheck size={15} /> Mark all as read
          </button>
        )}
      </div>

      {loading ? (
        <LoadingSkeleton count={4} />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="No new notifications right now."
          actionLabel="Explore Catalog"
          actionTo="/products"
        />
      ) : (
        <div className="mx-auto max-w-3xl space-y-3">
          {notifications.map((n) => (
            <div
              key={n._id}
              onClick={() => !n.isRead && markRead(n._id)}
              className={`flex items-start justify-between gap-4 rounded-2xl border p-5 transition ${
                n.isRead
                  ? 'border-[#E8E5E2] bg-white'
                  : 'cursor-pointer border-[#F45B18]/40 bg-[#FFF8F3]'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  {!n.isRead && <span className="h-2.5 w-2.5 rounded-full bg-[#F45B18]" />}
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#F45B18]">
                    {n.type}
                  </span>
                  <span className="text-xs text-[#777777]">{formatDate(n.createdAt)}</span>
                </div>
                <h3 className="mt-1 font-bold text-[#171717]">{n.title}</h3>
                <p className="mt-1 text-sm text-[#303030]">{n.message}</p>
              </div>
              {n.link && (
                <Link to={n.link} className="btn-secondary shrink-0 py-2 px-3 text-xs">
                  View
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
