import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { setUser } from '../redux/authSlice';

export default function VerifyOtpPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);

  const [email, setEmail] = useState(location.state?.email || user?.email || '');
  const [devOtp, setDevOtp] = useState(location.state?.devOtp || '');
  const [otp, setOtp] = useState('');
  const [seconds, setSeconds] = useState(45);
  const [busy, setBusy] = useState(false);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post('/auth/verify-otp', { email, otp });
      if (data.token) localStorage.setItem('shoplyn_token', data.token);
      dispatch(setUser(data.user));
      setVerified(true);
      toast.success('Account verified!');
      setTimeout(() => navigate('/'), 1200);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP code');
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    try {
      const { data } = await api.post('/auth/resend-otp', { email });
      setSeconds(45);
      if (data.devOtp) setDevOtp(data.devOtp);
      toast.success('New OTP sent!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not resend OTP');
    }
  };

  return (
    <div className="bg-[#FFF8F3] py-6 sm:py-8">
      <div className="shoplyn-container">
        <div className="mx-auto max-w-md rounded-2xl border border-[#E8E5E2] bg-white p-5 shadow-card sm:rounded-3xl sm:p-7 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FCE8DC] text-[#F45B18]">
            {verified ? <CheckCircle2 size={28} /> : <ShieldCheck size={28} />}
          </div>

          <h1 className="mt-4 text-2xl font-extrabold text-[#171717]">
            {verified ? 'Verification Complete' : 'Verify Your Account'}
          </h1>
          <p className="mt-2 text-sm text-[#777777]">
            Enter the 6-digit verification code sent to{' '}
            <strong className="text-[#171717]">{email || 'your email'}</strong>.
          </p>

          {devOtp && (
            <div className="mt-4 rounded-xl bg-[#FCE8DC] px-4 py-2 text-xs font-bold text-[#F45B18]">
              Dev Mode OTP: {devOtp}
            </div>
          )}

          {!verified ? (
            <form onSubmit={handleVerify} className="mt-6 space-y-4 text-left">
              {!email && (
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
              )}

              <div>
                <label className="mb-1 block text-xs font-bold text-[#303030]">
                  6-Digit OTP
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="• • • • • •"
                  className="input-field text-center text-lg font-extrabold tracking-[0.4em]"
                />
              </div>

              <button type="submit" disabled={busy} className="btn-primary w-full py-3.5">
                {busy ? 'Verifying...' : 'Verify OTP'}
              </button>

              <div className="pt-2 text-center text-xs text-[#777777]">
                {seconds > 0 ? (
                  <span>Resend OTP in {seconds}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResend}
                    className="font-bold text-[#F45B18] hover:underline"
                  >
                    Resend OTP
                  </button>
                )}
              </div>
            </form>
          ) : (
            <Link to="/" className="btn-primary mt-6 w-full">
              Continue to Shoplyn
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
