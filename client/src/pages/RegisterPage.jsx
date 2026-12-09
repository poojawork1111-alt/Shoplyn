import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { registerUser } from '../redux/authSlice';
import { syncGuestCart } from '../redux/cartSlice';

const schema = z
  .object({
    name: z.string().trim().min(2, 'Full name is required'),
    email: z.string().trim().email('Enter a valid email address'),
    mobile: z.string().trim().regex(/^[0-9]{10}$/, 'Enter a 10-digit mobile number'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
    acceptTerms: z.literal(true, {
      errorMap: () => ({ message: 'Please accept Terms & Conditions' }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((s) => s.auth);
  const [showPwd, setShowPwd] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    try {
      const res = await dispatch(
        registerUser({
          name: values.name,
          email: values.email,
          mobile: values.mobile,
          password: values.password,
        })
      ).unwrap();
      await dispatch(syncGuestCart());
      toast.success('Account created! Please verify your OTP.');
      navigate('/verify-otp', {
        state: { email: values.email, devOtp: res.devOtp },
      });
    } catch (err) {
      toast.error(err || 'Registration failed');
    }
  };

  return (
    <div className="bg-[#FFF8F3] py-6 sm:py-8">
      <div className="shoplyn-container">
        <div className="mx-auto max-w-lg rounded-2xl border border-[#E8E5E2] bg-white p-5 shadow-card sm:rounded-3xl sm:p-7">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F45B18]">
            Join Shoplyn
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#171717]">
            Create Your Account
          </h1>
          <p className="mt-1 text-sm text-[#777777]">
            Enjoy faster checkout, order tracking, and exclusive member drops.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#303030]">Full Name</label>
              <input type="text" {...register('name')} placeholder="Pooja Sharma" className="input-field" />
              {errors.name && <p className="mt-1 text-xs text-[#F45B18]">{errors.name.message}</p>}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#303030]">Email</label>
                <input type="email" {...register('email')} placeholder="pooja@example.com" className="input-field" />
                {errors.email && <p className="mt-1 text-xs text-[#F45B18]">{errors.email.message}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#303030]">Mobile Number</label>
                <input type="text" maxLength={10} {...register('mobile')} placeholder="9876543210" className="input-field" />
                {errors.mobile && <p className="mt-1 text-xs text-[#F45B18]">{errors.mobile.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#303030]">Password</label>
                <div className="relative">
                  <input
                    type={showPwd ? 'text' : 'password'}
                    {...register('password')}
                    placeholder="Min 6 characters"
                    className="input-field pr-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777777]"
                  >
                    {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-xs text-[#F45B18]">{errors.password.message}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#303030]">
                  Confirm Password
                </label>
                <input
                  type="password"
                  {...register('confirmPassword')}
                  placeholder="Re-enter password"
                  className="input-field"
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs text-[#F45B18]">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="flex items-start gap-2 text-xs text-[#303030]">
                <input
                  type="checkbox"
                  {...register('acceptTerms')}
                  className="mt-0.5 h-4 w-4 rounded accent-[#F45B18]"
                />
                <span>
                  I agree to the{' '}
                  <Link to="/terms-and-conditions" className="font-bold text-[#F45B18] hover:underline">
                    Terms &amp; Conditions
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy-policy" className="font-bold text-[#F45B18] hover:underline">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>
              {errors.acceptTerms && (
                <p className="mt-1 text-xs text-[#F45B18]">{errors.acceptTerms.message}</p>
              )}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
              <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
              <ArrowRight size={16} />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#777777]">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-[#F45B18] hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
