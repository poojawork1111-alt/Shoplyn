import { useEffect, useState } from 'react';
import { Trash2, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import RatingStars from '../../components/RatingStars';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { formatDate } from '../../utils/format';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/reviews');
      setReviews(data.reviews || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleApproval = async (id) => {
    await api.patch(`/admin/reviews/${id}/toggle`);
    toast.success('Review visibility updated');
    load();
  };

  const remove = async (id) => {
    await api.delete(`/admin/reviews/${id}`);
    toast.success('Review removed');
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#171717]">Review Moderation</h1>
        <p className="text-sm text-[#777777]">Approve, hide, or remove customer product reviews.</p>
      </div>

      {loading ? (
        <LoadingSkeleton count={4} />
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-[#E8E5E2] bg-white p-5"
            >
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-center gap-3">
                  <RatingStars rating={rev.rating} showCount={false} />
                  <span className="text-xs font-bold text-[#F45B18]">
                    {rev.product?.name || 'Product'}
                  </span>
                  <span className="text-xs text-[#777777]">{formatDate(rev.createdAt)}</span>
                </div>
                <h3 className="font-bold text-[#171717]">{rev.title}</h3>
                <p className="text-sm text-[#303030]">{rev.comment}</p>
                <p className="text-xs text-[#777777]">By {rev.user?.name || 'Customer'}</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleApproval(rev._id)}
                  className="btn-secondary py-1.5 px-3 text-xs"
                >
                  {rev.isApproved ? <EyeOff size={14} /> : <Eye size={14} />}
                  {rev.isApproved ? 'Hide' : 'Approve'}
                </button>
                <button
                  type="button"
                  onClick={() => remove(rev._id)}
                  className="rounded-lg border border-[#E8E5E2] p-2 text-[#777777] hover:text-[#F45B18]"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
