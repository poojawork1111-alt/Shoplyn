import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { setAdminUser } from '../../redux/authSlice';

export default function AdminLoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post('/auth/admin/login', { email, password });
      if (data.token) localStorage.setItem('shoplyn_admin_token', data.token);
      dispatch(setAdminUser(data.user));
      toast.success('Admin console unlocked');
      navigate('/admin/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid admin credentials');
    } finally {
      setBusy(false);
    }
  };

  const fillDemoAdmin = () => {
    setEmail('admin@shoplyn.store');
    setPassword('Admin@123');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#171717] p-6">
      <div className="w-full max-w-md rounded-3xl border border-[#303030] bg-white p-8 shadow-drawer sm:p-10">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F45B18] text-white">
            <ShieldCheck size={22} />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F45B18]">
              Shoplyn Admin
            </p>
            <h1 className="text-xl font-extrabold text-[#171717]">Operations Sign In</h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#303030]">Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@shoplyn.store"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#303030]">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="input-field"
            />
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full py-3.5">
            <span>{busy ? 'Authenticating...' : 'Enter Admin Console'}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        <div className="mt-6 rounded-xl bg-[#FFF8F3] p-3 text-center">
          <p className="text-xs text-[#777777]">
            Demo Admin: <strong className="text-[#171717]">admin@shoplyn.store</strong> /{' '}
            <strong className="text-[#171717]">Admin@123</strong>
          </p>
          <button
            type="button"
            onClick={fillDemoAdmin}
            className="mt-1 text-xs font-bold text-[#F45B18] hover:underline"
          >
            Auto-fill Admin Credentials
          </button>
        </div>
      </div>
    </div>
  );
}
