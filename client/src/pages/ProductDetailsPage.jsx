import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Truck,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  Ruler,
  ChevronDown,
  Zap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Breadcrumb from '../components/Breadcrumb';
import ProductGallery from '../components/ProductGallery';
import RatingStars from '../components/RatingStars';
import QuantitySelector from '../components/QuantitySelector';
import WishlistButton from '../components/WishlistButton';
import AddToCartButton from '../components/AddToCartButton';
import ProductGrid from '../components/ProductGrid';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorState from '../components/ErrorState';
import Modal from '../components/Modal';
import { addToCart } from '../redux/cartSlice';
import {
  addRecentlyViewed,
  formatCurrency,
  formatDate,
  getDiscountPercentage,
  getRecentlyViewed,
} from '../utils/format';
import { useStoreSync } from '../hooks/useStoreSync';

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);

  const [pinCode, setPinCode] = useState('');
  const [pinResult, setPinResult] = useState(null);
  const [checkingPin, setCheckingPin] = useState(false);

  const [activeTab, setActiveTab] = useState('description');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  // Review form
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProduct = async (silent = false) => {
    if (!silent) setLoading(true);
    if (!silent) setError('');
    try {
      const { data } = await api.get(`/products/${slug}`);
      const prod = data.product;
      setProduct(prod);
      setReviews(data.reviews || []);
      setRelated(data.relatedProducts || []);

      if (!silent) {
        setSelectedColor(prod.colors?.[0]?.name || '');
        setSelectedSize(prod.sizes?.[0] || '');
        setQuantity(1);
        setPinResult(null);
      }

      addRecentlyViewed(prod);
      setRecentlyViewed(getRecentlyViewed().filter((p) => p._id !== prod._id).slice(0, 4));
    } catch (err) {
      if (!silent) setError(err.response?.data?.message || 'Product not found');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
  }, [slug]);

  useStoreSync(() => {
    loadProduct(true);
  });

  const handlePinCheck = async (e) => {
    e.preventDefault();
    if (!/^[0-9]{6}$/.test(pinCode.trim())) {
      toast.error('Please enter a valid 6-digit PIN code');
      return;
    }
    setCheckingPin(true);
    try {
      const { data } = await api.post('/products/check-pin', {
        pinCode: pinCode.trim(),
        productId: product._id,
      });
      setPinResult(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to check PIN');
    } finally {
      setCheckingPin(false);
    }
  };

  const handleBuyNow = async () => {
    if (!product || product.stock < 1) return;
    try {
      await dispatch(
        addToCart({
          product,
          quantity,
          selectedColor,
          selectedSize,
        })
      ).unwrap();
      navigate('/checkout');
    } catch (err) {
      toast.error(err || 'Could not proceed to checkout');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please log in to write a review');
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/products/${product._id}/reviews`, reviewForm);
      toast.success('Review submitted!');
      setReviews((prev) => {
        const filtered = prev.filter((r) => r._id !== data.review._id);
        return [data.review, ...filtered];
      });
      setReviewForm({ rating: 5, title: '', comment: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <LoadingSkeleton type="page" />;
  if (error || !product) {
    return (
      <div className="shoplyn-container py-6">
        <ErrorState title="Product not found" message={error} />
      </div>
    );
  }

  const selectedColorIndex = Math.max(
    0,
    (product.colors || []).findIndex((c) => c.name === selectedColor)
  );
  const selectedColorObj = product.colors?.[selectedColorIndex] || null;

  return (
    <div className="shoplyn-container py-4 sm:py-5">
      <Breadcrumb
        items={[
          { label: product.category?.name || 'Products', to: `/category/${product.category?.slug}` },
          { label: product.name },
        ]}
      />

      {/* Main Product Section */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-6 lg:sticky lg:top-28">
          <ProductGallery
            images={product.images}
            name={product.name}
            selectedColor={selectedColorObj}
          />
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                to={`/products?brand=${product.brand?.slug}`}
                className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#F45B18] hover:underline"
              >
                {product.brand?.name || 'Shoplyn Studio'}
              </Link>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  product.stock > 0
                    ? 'bg-[#FCE8DC] text-[#F45B18]'
                    : 'bg-[#F5F5F5] text-[#777777]'
                }`}
              >
                {product.stock > 8
                  ? 'In Stock'
                  : product.stock > 0
                  ? `Only ${product.stock} left`
                  : 'Out of Stock'}
              </span>
            </div>

            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#171717] sm:text-3xl lg:text-[32px] lg:leading-tight">
              {product.name}
            </h1>

            <div className="mt-2.5 flex flex-wrap items-center gap-4">
              <RatingStars rating={product.rating} numReviews={reviews.length || product.numReviews} />
            </div>

            <p className="mt-3 text-[15px] leading-relaxed text-[#303030]">
              {product.shortDescription}
            </p>
          </div>

          {/* Pricing */}
          <div className="rounded-2xl border border-[#E8E5E2] bg-[#FFF8F3] p-4">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-[#171717] lg:text-[32px]">
                {formatCurrency(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <>
                  <span className="text-base text-[#777777] line-through">
                    {formatCurrency(product.originalPrice)}
                  </span>
                  {getDiscountPercentage(product) > 0 && (
                    <span className="rounded-md bg-[#F45B18] px-2.5 py-1 text-xs font-bold text-white">
                      SAVE {getDiscountPercentage(product)}%
                    </span>
                  )}
                </>
              )}
            </div>
            <p className="mt-1 text-[13px] text-[#777777]">
              Inclusive of all taxes · Free shipping on orders ₹999+
            </p>
          </div>

          {/* Color Selection */}
          {product.colors?.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#171717]">
                Color: <span className="text-[#F45B18]">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => {
                  const active = selectedColor === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c.name)}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-[13px] font-semibold transition ${
                        active
                          ? 'border-[#F45B18] bg-[#FFF8F3] text-[#171717]'
                          : 'border-[#E8E5E2] bg-white text-[#303030] hover:border-[#171717]'
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-[#E8E5E2]"
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Selection */}
          {product.sizes?.length > 0 && (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-[#171717]">
                  Variant / Size: <span className="text-[#F45B18]">{selectedSize}</span>
                </p>
                {product.sizeGuide?.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#F45B18] hover:underline"
                  >
                    <Ruler size={13} /> Size Guide
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`rounded-xl border px-4 py-2 text-[13px] font-bold transition ${
                      selectedSize === sz
                        ? 'border-[#F45B18] bg-[#F45B18] text-white'
                        : 'border-[#E8E5E2] bg-white text-[#171717] hover:border-[#F45B18]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="space-y-3.5 pt-1">
            <div>
              <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-[#777777]">
                Quantity
              </p>
              <QuantitySelector
                quantity={quantity}
                max={Math.max(1, product.stock)}
                onChange={setQuantity}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <AddToCartButton
                product={product}
                quantity={quantity}
                selectedColor={selectedColor}
                selectedSize={selectedSize}
                className="px-6 py-3"
              />
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={product.stock < 1}
                className="btn-secondary px-6 py-3"
              >
                <Zap size={16} className="text-[#F45B18]" />
                Buy Now
              </button>
              <WishlistButton
                product={product}
                showLabel
                className="rounded-lg border border-[#E8E5E2] px-5 py-3"
              />
            </div>
          </div>

          {/* Delivery PIN Checker */}
          <div className="rounded-2xl border border-[#E8E5E2] bg-white p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#171717]">
              Check Delivery &amp; Estimated Arrival
            </p>
            <form onSubmit={handlePinCheck} className="mt-2.5 flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                placeholder="Enter 6-digit PIN code (e.g. 411001)"
                className="input-field"
              />
              <button
                type="submit"
                disabled={checkingPin}
                className="btn-soft shrink-0 px-5"
              >
                {checkingPin ? 'Checking...' : 'Check'}
              </button>
            </form>
            {pinResult ? (
              <p className="mt-2.5 text-[13px] font-semibold text-[#F45B18]">
                {pinResult.message} (Cash on Delivery available)
              </p>
            ) : (
              <p className="mt-2.5 text-[13px] text-[#777777]">
                Standard dispatch within 24 hours · Estimated arrival{' '}
                {formatDate(Date.now() + (product.deliveryDays || 3) * 86400000)}
              </p>
            )}

            <div className="mt-3.5 grid grid-cols-1 gap-2 border-t border-[#E8E5E2] pt-3.5 text-xs font-medium text-[#303030] sm:grid-cols-3">
              <span className="flex items-center gap-1.5">
                <Truck size={15} className="text-[#F45B18]" /> Express Shipping
              </span>
              <span className="flex items-center gap-1.5">
                <RotateCcw size={15} className="text-[#F45B18]" /> 14-Day Returns
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck size={15} className="text-[#F45B18]" /> Brand Warranty
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Details Tabs */}
      <div className="mt-6 rounded-2xl border border-[#E8E5E2] bg-white p-4 sm:mt-7 sm:rounded-3xl sm:p-5 lg:p-6">
        <div className="flex flex-wrap gap-2 border-b border-[#E8E5E2] pb-4">
          {[
            { id: 'description', label: 'Description & Highlights' },
            { id: 'specs', label: 'Specifications' },
            { id: 'reviews', label: `Customer Reviews (${reviews.length})` },
            { id: 'faqs', label: 'FAQs' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                activeTab === tab.id
                  ? 'bg-[#F45B18] text-white'
                  : 'bg-[#FFF8F3] text-[#303030] hover:bg-[#FCE8DC]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="pt-4">
          {activeTab === 'description' && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h3 className="text-lg font-bold text-[#171717]">About This Piece</h3>
                <p className="mt-3 leading-relaxed text-[#303030]">{product.description}</p>
              </div>
              {product.highlights?.length > 0 && (
                <div className="rounded-2xl bg-[#FFF8F3] p-4 sm:p-5 lg:col-span-5">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-[#171717]">
                    Key Highlights
                  </h4>
                  <ul className="mt-4 space-y-3">
                    {product.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-[#303030]">
                        <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#F45B18]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {activeTab === 'specs' && (
            <div className="max-w-2xl divide-y divide-[#E8E5E2]">
              {(product.specifications || []).map((spec, idx) => (
                <div key={idx} className="flex justify-between py-3 text-sm">
                  <span className="font-semibold text-[#777777]">{spec.label}</span>
                  <span className="font-bold text-[#171717]">{spec.value}</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                {reviews.length === 0 ? (
                  <p className="text-sm text-[#777777]">
                    No reviews yet. Be the first to review this product!
                  </p>
                ) : (
                  reviews.map((rev) => (
                    <div
                      key={rev._id}
                      className="rounded-2xl border border-[#E8E5E2] bg-[#FFF8F3] p-5"
                    >
                      <div className="flex items-center justify-between">
                        <RatingStars rating={rev.rating} showCount={false} />
                        <span className="text-xs text-[#777777]">
                          {formatDate(rev.createdAt)}
                        </span>
                      </div>
                      <h4 className="mt-2 font-bold text-[#171717]">{rev.title}</h4>
                      <p className="mt-1 text-sm text-[#303030]">{rev.comment}</p>
                      <p className="mt-3 text-xs font-semibold text-[#777777]">
                        {rev.user?.name || 'Customer'}
                        {rev.isVerifiedPurchase && (
                          <span className="ml-2 rounded bg-[#FCE8DC] px-2 py-0.5 text-[10px] font-bold text-[#F45B18]">
                            Verified Purchase
                          </span>
                        )}
                      </p>
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={handleReviewSubmit}
                className="rounded-2xl border border-[#E8E5E2] bg-[#FFF8F3] p-6 lg:col-span-5 space-y-4 h-fit"
              >
                <h4 className="text-base font-bold text-[#171717]">Write a Review</h4>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#303030]">
                    Rating
                  </label>
                  <select
                    value={reviewForm.rating}
                    onChange={(e) =>
                      setReviewForm((p) => ({ ...p, rating: Number(e.target.value) }))
                    }
                    className="input-field"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Star{n > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#303030]">
                    Headline
                  </label>
                  <input
                    type="text"
                    required
                    value={reviewForm.title}
                    onChange={(e) =>
                      setReviewForm((p) => ({ ...p, title: e.target.value }))
                    }
                    placeholder="Summarize your experience"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#303030]">
                    Review
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={reviewForm.comment}
                    onChange={(e) =>
                      setReviewForm((p) => ({ ...p, comment: e.target.value }))
                    }
                    placeholder="Share quality, fit, or performance impressions..."
                    className="input-field"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="btn-primary w-full"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'faqs' && (
            <div className="max-w-3xl space-y-3">
              {(product.faqs?.length
                ? product.faqs
                : [
                    {
                      question: 'What is the return policy on this item?',
                      answer:
                        'Enjoy 14-day hassle-free returns and exchanges from the date of delivery.',
                    },
                    {
                      question: 'Is Cash on Delivery available?',
                      answer: 'Yes, COD is available across 18,000+ serviceable Indian PIN codes.',
                    },
                  ]
              ).map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#E8E5E2] bg-[#FFF8F3] px-5 py-4"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                    className="flex w-full items-center justify-between text-left text-sm font-bold text-[#171717]"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      size={16}
                      className={`transition ${openFaq === idx ? 'rotate-180 text-[#F45B18]' : ''}`}
                    />
                  </button>
                  {openFaq === idx && (
                    <p className="mt-2 text-sm text-[#303030]">{faq.answer}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-6 text-2xl font-extrabold text-[#171717]">
            Related Products
          </h2>
          <ProductGrid products={related.slice(0, 4)} />
        </section>
      )}

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-6 text-2xl font-extrabold text-[#171717]">
            Recently Viewed
          </h2>
          <ProductGrid products={recentlyViewed} />
        </section>
      )}

      {/* Size Guide Modal */}
      <Modal
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        title="Size & Fit Guide"
      >
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#E8E5E2] text-xs uppercase text-[#777777]">
              <th className="py-2">Size</th>
              <th className="py-2">Chest</th>
              <th className="py-2">Waist</th>
              <th className="py-2">Length</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8E5E2]">
            {(product.sizeGuide || []).map((row) => (
              <tr key={row.size}>
                <td className="py-2.5 font-bold text-[#171717]">{row.size}</td>
                <td className="py-2.5 text-[#303030]">{row.chest}</td>
                <td className="py-2.5 text-[#303030]">{row.waist}</td>
                <td className="py-2.5 text-[#303030]">{row.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Modal>
    </div>
  );
}
