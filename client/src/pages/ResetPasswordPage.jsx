import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function ResetPasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(location.state?.email || '');
  const [otp, setOtp] = useState(location.state?.otp || '');
  const [token] = useState(location.state?.token || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setBusy(true);
    try {
      const { data } = await api.post('/auth/reset-password', {
        token: token || undefined,
        email: email || undefined,
        otp: otp || undefined,
        newPassword,
      });
      toast.success(data.message);
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-[#FFF8F3] py-6 sm:py-8">
      <div className="shoplyn-container">
        <div className="mx-auto max-w-md rounded-2xl border border-[#E8E5E2] bg-white p-5 shadow-card sm:rounded-3xl sm:p-7">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FCE8DC] text-[#F45B18]">
            <Lock size={22} />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-[#171717]">Reset Password</h1>
          <p className="mt-1 text-sm text-[#777777]">
            Choose a strong new password for your Shoplyn account.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {!token && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#303030]">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#303030]">Reset OTP</label>
                  <input
                    type="text"
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="input-field"
                  />
                </div>
              </>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold text-[#303030]">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#303030]">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                className="input-field"
              />
            </div>

            <button type="submit" disabled={busy} className="btn-primary w-full py-3.5">
              {busy ? 'Updating...' : 'Reset Password'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#777777]">
            <Link to="/login" className="font-bold text-[#F45B18] hover:underline">
              Return to Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
