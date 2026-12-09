import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Tag } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Breadcrumb from '../components/Breadcrumb';
import CouponCard from '../components/CouponCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { applyCouponCode } from '../redux/cartSlice';
import { useStoreSync } from '../hooks/useStoreSync';

export default function OffersPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOffers = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const { data } = await api.get('/coupons');
      setCoupons(data.coupons || []);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadOffers();
  }, []);

  useStoreSync(() => {
    loadOffers(true);
  });

  const handleApply = async (code) => {
    if (!user) {
      navigator.clipboard?.writeText(code);
      toast.success(`Copied ${code}! Sign in at checkout to apply.`);
      navigate('/login');
      return;
    }
    try {
      await dispatch(applyCouponCode(code)).unwrap();
      toast.success(`Coupon ${code} applied to your bag`);
      navigate('/cart');
    } catch (err) {
      toast.error(err || 'Add eligible items to your bag first');
    }
  };

  return (
    <div className="shoplyn-container py-4 sm:py-6">
      <Breadcrumb items={[{ label: 'Coupons & Offers' }]} />

      <div className="mb-5 rounded-2xl border border-[#E8E5E2] bg-[#FCE8DC] p-5 sm:rounded-3xl sm:p-7">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F45B18] px-3 py-1 text-xs font-bold text-white">
          <Tag size={12} /> Active Promotions
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-[#171717]">
          Coupons &amp; Member Offers
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#303030]">
          Copy any promo code below or apply it directly to your shopping bag for instant savings.
        </p>
      </div>

      {loading ? (
        <LoadingSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {coupons.map((coupon) => (
            <CouponCard key={coupon._id} coupon={coupon} onApply={handleApply} />
          ))}
        </div>
      )}
    </div>
  );
}
