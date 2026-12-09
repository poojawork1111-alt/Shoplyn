import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [busy, setBusy] = useState(false);
  const [sentData, setSentData] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { identifier });
      setSentData(data);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to process request');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-[#FFF8F3] py-6 sm:py-8">
      <div className="shoplyn-container">
        <div className="mx-auto max-w-md rounded-2xl border border-[#E8E5E2] bg-white p-5 shadow-card sm:rounded-3xl sm:p-7">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FCE8DC] text-[#F45B18]">
            <KeyRound size={22} />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-[#171717]">
            Forgot Password?
          </h1>
          <p className="mt-1 text-sm text-[#777777]">
            Enter your registered email or mobile number to receive a reset OTP.
          </p>

          {!sentData ? (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#303030]">
                  Email or Mobile Number
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="pooja@shoplyn.store"
                  className="input-field"
                />
              </div>

              <button type="submit" disabled={busy} className="btn-primary w-full py-3.5">
                {busy ? 'Sending...' : 'Send Reset OTP'}
              </button>
            </form>
          ) : (
            <div className="mt-6 space-y-4 rounded-2xl bg-[#FFF8F3] p-5">
              <p className="text-sm font-semibold text-[#171717]">{sentData.message}</p>
              {sentData.devOtp && (
                <p className="text-xs font-bold text-[#F45B18]">
                  Dev Mode Reset OTP: {sentData.devOtp}
                </p>
              )}
              <button
                type="button"
                onClick={() =>
                  navigate('/reset-password', {
                    state: {
                      email: identifier.includes('@') ? identifier : '',
                      token: sentData.resetToken,
                      otp: sentData.devOtp,
                    },
                  })
                }
                className="btn-primary w-full"
              >
                <span>Proceed to Reset Password</span>
                <ArrowRight size={15} />
              </button>
            </div>
          )}

          <p className="mt-6 text-center text-sm text-[#777777]">
            Remembered your password?{' '}
            <Link to="/login" className="font-bold text-[#F45B18] hover:underline">
              Back to Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
