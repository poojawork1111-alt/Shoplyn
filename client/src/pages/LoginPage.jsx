import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { googleLoginUser, loginUser } from '../redux/authSlice';
import { syncGuestCart } from '../redux/cartSlice';
import { fetchWishlist } from '../redux/wishlistSlice';

const schema = z.object({
  identifier: z.string().trim().min(3, 'Enter your email or 10-digit mobile number'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading } = useSelector((s) => s.auth);
  const [showPwd, setShowPwd] = useState(false);

  const from = location.state?.from || '/';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { identifier: '', password: '', rememberMe: true },
  });

  const onSubmit = async (values) => {
    try {
      await dispatch(loginUser(values)).unwrap();
      await Promise.all([dispatch(syncGuestCart()), dispatch(fetchWishlist())]);
      toast.success('Welcome back to Shoplyn');
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err || 'Invalid credentials');
    }
  };

  const handleGoogleDemo = async () => {
    try {
      await dispatch(
        googleLoginUser({
          email: 'pooja@shoplyn.store',
          name: 'Pooja Sharma',
        })
      ).unwrap();
      await Promise.all([dispatch(syncGuestCart()), dispatch(fetchWishlist())]);
      toast.success('Signed in with Google');
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err || 'Google sign-in failed');
    }
  };

  const fillDemoCustomer = () => {
    setValue('identifier', 'pooja@shoplyn.store');
    setValue('password', 'Shoplyn@123');
  };

  return (
    <div className="bg-[#FFF8F3] py-6 sm:py-8">
      <div className="shoplyn-container">
        <div className="mx-auto max-w-md rounded-2xl border border-[#E8E5E2] bg-white p-5 shadow-card sm:rounded-3xl sm:p-7">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F45B18]">
            Welcome Back
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#171717]">
            Sign in to Shoplyn
          </h1>
          <p className="mt-1 text-sm text-[#777777]">
            Access your bag, wishlist, saved addresses, and orders.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#303030]">
                Email or Mobile Number
              </label>
              <input
                type="text"
                {...register('identifier')}
                placeholder="you@example.com or 9876543210"
                className="input-field"
              />
              {errors.identifier && (
                <p className="mt-1 text-xs text-[#F45B18]">{errors.identifier.message}</p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-bold text-[#303030]">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-[#F45B18] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  {...register('password')}
                  placeholder="Enter your password"
                  className="input-field pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((p) => !p)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777777] hover:text-[#171717]"
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-[#F45B18]">{errors.password.message}</p>
              )}
            </div>

            <label className="flex items-center gap-2 text-xs text-[#303030]">
              <input
                type="checkbox"
                {...register('rememberMe')}
                className="h-4 w-4 rounded accent-[#F45B18]"
              />
              Remember me for 7 days
            </label>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5"
            >
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#E8E5E2]" />
            <span className="text-xs font-medium text-[#777777]">or</span>
            <div className="h-px flex-1 bg-[#E8E5E2]" />
          </div>

          <button
            type="button"
            onClick={handleGoogleDemo}
            className="btn-secondary w-full py-3 text-xs"
          >
            Continue with Google
          </button>

          <div className="mt-5 rounded-xl bg-[#FFF8F3] p-3 text-center">
            <p className="text-xs text-[#777777]">
              Demo Customer: <strong className="text-[#171717]">pooja@shoplyn.store</strong> /{' '}
              <strong className="text-[#171717]">Shoplyn@123</strong>
            </p>
            <button
              type="button"
              onClick={fillDemoCustomer}
              className="mt-1 text-xs font-bold text-[#F45B18] hover:underline"
            >
              Auto-fill Demo Customer
            </button>
          </div>

          <p className="mt-6 text-center text-sm text-[#777777]">
            New to Shoplyn?{' '}
            <Link to="/register" className="font-bold text-[#F45B18] hover:underline">
              Create an Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
