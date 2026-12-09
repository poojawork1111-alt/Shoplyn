import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  User,
  Package,
  Heart,
  MapPin,
  CreditCard,
  Bell,
  LogOut,
  Lock,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Breadcrumb from '../components/Breadcrumb';
import { logoutUser, setUser } from '../redux/authSlice';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);

  const [form, setForm] = useState({
    name: user?.name || '',
    mobile: user?.mobile || '',
    avatar: user?.avatar || '',
  });
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
  });
  const [saving, setSaving] = useState(false);
  const [changingPwd, setChangingPwd] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/auth/profile', form);
      dispatch(setUser(data.user));
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setChangingPwd(true);
    try {
      await api.put('/auth/change-password', passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      toast.success('Password updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not change password');
    } finally {
      setChangingPwd(false);
    }
  };

  const handleLogout = async () => {
    await dispatch(logoutUser());
    toast.success('Logged out');
    navigate('/');
  };

  return (
    <div className="shoplyn-container py-4 sm:py-6">
      <Breadcrumb items={[{ label: 'My Profile' }]} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Account Sidebar */}
        <aside className="lg:col-span-4 space-y-3">
          <div className="rounded-2xl border border-[#E8E5E2] bg-[#FFF8F3] p-4 text-center sm:rounded-3xl sm:p-5">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#F45B18] text-2xl font-extrabold text-white">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-[#171717]">{user?.name}</h2>
            <p className="text-sm text-[#777777]">{user?.email}</p>
            {user?.mobile && (
              <p className="mt-0.5 text-xs font-semibold text-[#303030]">+91 {user.mobile}</p>
            )}
          </div>

          <div className="rounded-3xl border border-[#E8E5E2] bg-white p-3 space-y-1">
            {[
              { label: 'My Orders', to: '/my-orders', icon: Package },
              { label: 'Saved Wishlist', to: '/wishlist', icon: Heart },
              { label: 'Address Book', to: '/addresses', icon: MapPin },
              { label: 'Payment Methods', to: '/payment-methods', icon: CreditCard },
              { label: 'Notifications', to: '/notifications', icon: Bell },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#303030] hover:bg-[#FFF8F3] hover:text-[#F45B18]"
                >
                  <Icon size={16} className="text-[#F45B18]" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#171717] hover:bg-[#FCE8DC]"
            >
              <LogOut size={16} className="text-[#F45B18]" />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Edit Profile & Password */}
        <div className="lg:col-span-8 space-y-4">
          <form
            onSubmit={handleSaveProfile}
            className="rounded-2xl border border-[#E8E5E2] bg-white p-4 sm:rounded-3xl sm:p-6 space-y-4"
          >
            <div className="flex items-center gap-2.5 border-b border-[#E8E5E2] pb-4">
              <User size={18} className="text-[#F45B18]" />
              <h1 className="text-xl font-extrabold text-[#171717]">Edit Profile Details</h1>
            </div>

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
                <label className="mb-1 block text-xs font-bold text-[#303030]">Email Address</label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="input-field bg-[#F5F5F5] text-[#777777]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#303030]">
                  Mobile Number
                </label>
                <input
                  type="text"
                  maxLength={10}
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#303030]">
                  Profile Image URL (Optional)
                </label>
                <input
                  type="url"
                  value={form.avatar}
                  onChange={(e) => setForm({ ...form, avatar: e.target.value })}
                  placeholder="https://..."
                  className="input-field"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button type="submit" disabled={saving} className="btn-primary px-7">
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>

          <form
            onSubmit={handlePasswordChange}
            className="rounded-2xl border border-[#E8E5E2] bg-white p-4 sm:rounded-3xl sm:p-6 space-y-4"
          >
            <div className="flex items-center gap-2.5 border-b border-[#E8E5E2] pb-4">
              <Lock size={18} className="text-[#F45B18]" />
              <h2 className="text-xl font-extrabold text-[#171717]">Change Password</h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#303030]">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={passwords.currentPassword}
                  onChange={(e) =>
                    setPasswords({ ...passwords, currentPassword: e.target.value })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#303030]">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={passwords.newPassword}
                  onChange={(e) =>
                    setPasswords({ ...passwords, newPassword: e.target.value })
                  }
                  className="input-field"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button type="submit" disabled={changingPwd} className="btn-secondary px-7">
                {changingPwd ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
