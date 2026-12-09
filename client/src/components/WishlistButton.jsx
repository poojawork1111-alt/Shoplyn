import { Heart } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { toggleWishlistItem } from '../redux/wishlistSlice';

export default function WishlistButton({ product, className = '', iconSize = 18, showLabel = false }) {
  const dispatch = useDispatch();
  const wishlistProducts = useSelector((s) => s.wishlist.products);
  const isWishlisted = wishlistProducts.some((p) => p._id === product?._id);

  const handleToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product) return;
    try {
      const res = await dispatch(toggleWishlistItem(product)).unwrap();
      toast.success(res.added ? 'Saved to Wishlist' : 'Removed from Wishlist');
    } catch (err) {
      toast.error(err || 'Could not update wishlist');
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      className={`inline-flex items-center justify-center gap-2 rounded-full transition-all duration-200 ${
        isWishlisted
          ? 'bg-[#FCE8DC] text-[#F45B18]'
          : 'bg-white/95 text-[#303030] hover:bg-[#FCE8DC] hover:text-[#F45B18]'
      } ${className}`}
    >
      <Heart
        size={iconSize}
        className={isWishlisted ? 'fill-[#F45B18] text-[#F45B18]' : ''}
      />
      {showLabel && (
        <span className="text-sm font-semibold">
          {isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}
        </span>
      )}
    </button>
  );
}
