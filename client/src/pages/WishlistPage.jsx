import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import Breadcrumb from '../components/Breadcrumb';
import EmptyState from '../components/EmptyState';
import RatingStars from '../components/RatingStars';
import { toggleWishlistItem } from '../redux/wishlistSlice';
import { addToCart } from '../redux/cartSlice';
import { formatCurrency, handleImageError } from '../utils/format';

export default function WishlistPage() {
  const dispatch = useDispatch();
  const { products } = useSelector((s) => s.wishlist);

  const handleMoveToCart = async (product) => {
    try {
      await dispatch(addToCart({ product, quantity: 1 })).unwrap();
      await dispatch(toggleWishlistItem(product)).unwrap();
      toast.success(`${product.name} moved to bag`);
    } catch (err) {
      toast.error(err || 'Could not move to cart');
    }
  };

  const handleRemove = async (product) => {
    await dispatch(toggleWishlistItem(product));
    toast.success('Removed from wishlist');
  };

  return (
    <div className="shoplyn-container py-4 sm:py-6">
      <Breadcrumb items={[{ label: 'Wishlist' }]} />

      <div className="mb-4 flex items-end justify-between sm:mb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-[#171717]">Saved Wishlist</h1>
          <p className="mt-1 text-sm text-[#777777]">
            {products.length} {products.length === 1 ? 'item' : 'items'} saved for later
          </p>
        </div>
      </div>

      {products.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your Wishlist is Empty"
          description="Save pieces you love while exploring Shoplyn so you can revisit or move them to your bag anytime."
          actionLabel="Discover Products"
          actionTo="/products"
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {products.map((product) => (
            <div
              key={product._id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E8E5E2] bg-white shadow-card"
            >
              <Link
                to={`/product/${product.slug}`}
                className="relative aspect-[4/4.2] bg-[#FFF8F3] overflow-hidden"
              >
                <img
                  src={product.images?.[0]?.url}
                  alt={product.name}
                  onError={handleImageError}
                  className="h-full w-full object-cover"
                />
                <span
                  className={`absolute left-3 top-3 rounded-md px-2.5 py-1 text-[11px] font-bold ${
                    product.stock > 0
                      ? 'bg-[#FCE8DC] text-[#F45B18]'
                      : 'bg-[#171717] text-white'
                  }`}
                >
                  {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                </span>
              </Link>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <Link
                    to={`/product/${product.slug}`}
                    className="line-clamp-2 font-bold text-[#171717] hover:text-[#F45B18]"
                  >
                    {product.name}
                  </Link>
                  <div className="mt-1.5">
                    <RatingStars rating={product.rating} numReviews={product.numReviews} size={13} />
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-lg font-extrabold text-[#171717]">
                      {formatCurrency(product.price)}
                    </span>
                    {product.originalPrice > product.price && (
                      <span className="text-xs text-[#777777] line-through">
                        {formatCurrency(product.originalPrice)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 pt-3 border-t border-[#E8E5E2]">
                  <button
                    type="button"
                    disabled={product.stock < 1}
                    onClick={() => handleMoveToCart(product)}
                    className="btn-primary flex-1 py-2 text-xs"
                  >
                    <ShoppingBag size={14} />
                    Move to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(product)}
                    aria-label="Remove from wishlist"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8E5E2] text-[#777777] hover:border-[#F45B18] hover:text-[#F45B18]"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
