import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Truck,
  RotateCcw,
  ShieldCheck,
  Award,
  Headphones,
  ArrowRight,
  Mail,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import HeroCarousel from '../components/HeroCarousel';
import CategoryCard from '../components/CategoryCard';
import ProductCarousel from '../components/ProductCarousel';
import ProductGrid from '../components/ProductGrid';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorState from '../components/ErrorState';
import { handleImageError } from '../utils/format';
import { useStoreSync } from '../hooks/useStoreSync';

const BENEFITS = [
  { icon: Truck, title: 'Free Delivery', desc: 'Complimentary shipping over ₹999' },
  { icon: RotateCcw, title: 'Easy Returns', desc: '14-day no-questions return policy' },
  { icon: ShieldCheck, title: 'Secure Payment', desc: 'UPI, Cards, NetBanking & COD' },
  { icon: Award, title: 'Genuine Products', desc: '100% brand-authorized curation' },
  { icon: Headphones, title: 'Customer Support', desc: 'Dedicated 7-day concierge desk' },
];

export default function HomePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const loadHome = async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const res = await api.get('/products/home-collections');
      setData(res.data);
    } catch (err) {
      if (!silent) setError(err.response?.data?.message || 'Unable to load Shoplyn storefront.');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadHome();
  }, []);

  useStoreSync(() => {
    loadHome(true);
  });

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribing(true);
    try {
      const res = await api.post('/support/newsletter', { email });
      toast.success(res.data.message);
      setEmail('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not subscribe');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div>
      {/* Hero Carousel */}
      <HeroCarousel />

      {/* Service Benefits */}
      <section className="border-b border-[#E8E5E2] bg-white py-3 sm:py-4">
        <div className="shoplyn-container grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-5">
          {BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="flex items-center gap-2 rounded-xl border border-[#E8E5E2] bg-[#FFF8F3] p-2.5 last:col-span-2 sm:gap-3 sm:p-3 md:last:col-span-1"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FCE8DC] text-[#F45B18] sm:h-10 sm:w-10">
                  <Icon size={17} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-[#171717] sm:text-sm">{b.title}</h3>
                  <p className="text-[11px] text-[#777777] sm:text-xs">{b.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {loading ? (
        <div className="shoplyn-container py-6">
          <LoadingSkeleton count={8} />
        </div>
      ) : error ? (
        <div className="shoplyn-container py-6">
          <ErrorState message={error} onRetry={loadHome} />
        </div>
      ) : (
        <>
          {/* Shop by Category */}
          <section className="py-5 sm:py-7 lg:py-8">
            <div className="shoplyn-container">
              <div className="mb-3.5 flex flex-wrap items-end justify-between gap-2 sm:mb-5 sm:gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F45B18] sm:text-xs">
                    Departments
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#171717] sm:text-3xl">
                    Shop by Category
                  </h2>
                </div>
                <Link
                  to="/categories"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F45B18] hover:text-[#D9480F] sm:text-sm"
                >
                  View All Categories <ArrowRight size={15} />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                {(data?.categories || []).slice(0, 8).map((cat) => (
                  <CategoryCard key={cat._id} category={cat} />
                ))}
              </div>
            </div>
          </section>

          {/* Trending Products */}
          <section className="bg-[#FFF8F3] py-5 sm:py-7 lg:py-8">
            <div className="shoplyn-container">
              <div className="mb-3.5 flex flex-wrap items-end justify-between gap-2 sm:mb-5 sm:gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F45B18] sm:text-xs">
                    Most Wanted
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#171717] sm:text-3xl">
                    Trending Now
                  </h2>
                </div>
                <Link
                  to="/products?trending=true"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F45B18] hover:text-[#D9480F] sm:text-sm"
                >
                  Shop Trending <ArrowRight size={15} />
                </Link>
              </div>

              <ProductCarousel products={data?.trending || []} idPrefix="trending" />
            </div>
          </section>

          {/* Promotional Banners (Electronics, Fashion, Home Essentials) */}
          <section className="py-5 sm:py-7 lg:py-8">
            <div className="shoplyn-container grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-3">
              <motion.div
                whileHover={{ y: -4 }}
                className="relative flex min-h-[190px] flex-col justify-between overflow-hidden rounded-2xl border border-[#E8E5E2] bg-[#FCE8DC] p-4 sm:min-h-[240px] sm:rounded-3xl sm:p-6"
              >
                <div className="relative z-10 max-w-[65%] sm:max-w-[230px]">
                  <span className="rounded-full bg-[#F45B18] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                    Electronics Edit
                  </span>
                  <h3 className="mt-3 text-lg font-extrabold text-[#171717] sm:mt-4 sm:text-2xl">
                    Studio Acoustics & Wearables
                  </h3>
                  <p className="mt-1.5 text-xs text-[#303030] sm:mt-2 sm:text-sm">
                    Save up to 30% on NordTek ANC headphones & titanium smartwatches.
                  </p>
                  <Link
                    to="/category/electronics"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#F45B18] hover:underline sm:mt-6 sm:text-sm"
                  >
                    Explore Electronics <ArrowRight size={15} />
                  </Link>
                </div>
                <img
                  src="https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=600&q=80"
                  alt="Electronics Promo"
                  onError={handleImageError}
                  className="absolute -bottom-3 -right-3 h-28 w-28 rounded-2xl object-cover opacity-90 shadow-lg sm:-bottom-4 sm:-right-4 sm:h-44 sm:w-44"
                />
              </motion.div>

              <motion.div
                whileHover={{ y: -4 }}
                className="relative flex min-h-[190px] flex-col justify-between overflow-hidden rounded-2xl border border-[#E8E5E2] bg-[#171717] p-4 text-white sm:min-h-[240px] sm:rounded-3xl sm:p-6"
              >
                <div className="relative z-10 max-w-[65%] sm:max-w-[230px]">
                  <span className="rounded-full bg-[#F45B18] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                    Fashion Capsule
                  </span>
                  <h3 className="mt-3 text-lg font-extrabold sm:mt-4 sm:text-2xl">
                    Tailored Natural Fibers
                  </h3>
                  <p className="mt-1.5 text-xs text-[#E8E5E2]/80 sm:mt-2 sm:text-sm">
                    Italian linen trenches & fine merino knits. Use code STYLE20.
                  </p>
                  <Link
                    to="/category/fashion"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#F45B18] hover:underline sm:mt-6 sm:text-sm"
                  >
                    Shop Fashion <ArrowRight size={15} />
                  </Link>
                </div>
                <img
                  src="https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=600&q=80"
                  alt="Fashion Promo"
                  onError={handleImageError}
                  className="absolute -bottom-3 -right-3 h-28 w-28 rounded-2xl object-cover opacity-85 shadow-lg sm:-bottom-4 sm:-right-4 sm:h-44 sm:w-44"
                />
              </motion.div>

              <motion.div
                whileHover={{ y: -4 }}
                className="relative flex min-h-[190px] flex-col justify-between overflow-hidden rounded-2xl border border-[#E8E5E2] bg-[#FFF8F3] p-4 sm:min-h-[240px] sm:rounded-3xl sm:p-6"
              >
                <div className="relative z-10 max-w-[65%] sm:max-w-[230px]">
                  <span className="rounded-full bg-[#171717] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                    Home Essentials
                  </span>
                  <h3 className="mt-3 text-lg font-extrabold text-[#171717] sm:mt-4 sm:text-2xl">
                    Sculptural Warm Living
                  </h3>
                  <p className="mt-1.5 text-xs text-[#777777] sm:mt-2 sm:text-sm">
                    Spun dome lamps, solid ash chairs, and kiln-fired stoneware.
                  </p>
                  <Link
                    to="/category/home-living"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#F45B18] hover:underline sm:mt-6 sm:text-sm"
                  >
                    Explore Home <ArrowRight size={15} />
                  </Link>
                </div>
                <img
                  src="https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80"
                  alt="Home Essentials Promo"
                  onError={handleImageError}
                  className="absolute -bottom-3 -right-3 h-28 w-28 rounded-2xl object-cover opacity-90 shadow-lg sm:-bottom-4 sm:-right-4 sm:h-44 sm:w-44"
                />
              </motion.div>
            </div>
          </section>

          {/* New Arrivals */}
          <section className="border-t border-[#E8E5E2] py-5 sm:py-7 lg:py-8">
            <div className="shoplyn-container">
              <div className="mb-3.5 flex flex-wrap items-end justify-between gap-2 sm:mb-5 sm:gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F45B18] sm:text-xs">
                    Just Landed
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#171717] sm:text-3xl">
                    New Arrivals
                  </h2>
                </div>
                <Link
                  to="/products?newArrival=true"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F45B18] hover:text-[#D9480F] sm:text-sm"
                >
                  View All New <ArrowRight size={15} />
                </Link>
              </div>
              <ProductGrid products={(data?.newArrivals || []).slice(0, 4)} />
            </div>
          </section>

          {/* Best Sellers */}
          <section className="bg-[#FFF8F3] py-5 sm:py-7 lg:py-8">
            <div className="shoplyn-container">
              <div className="mb-3.5 flex flex-wrap items-end justify-between gap-2 sm:mb-5 sm:gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F45B18] sm:text-xs">
                    Customer Favorites
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#171717] sm:text-3xl">
                    Best Sellers
                  </h2>
                </div>
                <Link
                  to="/products?bestSeller=true"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F45B18] hover:text-[#D9480F] sm:text-sm"
                >
                  View Best Sellers <ArrowRight size={15} />
                </Link>
              </div>
              <ProductCarousel products={data?.bestSellers || []} idPrefix="bestseller" />
            </div>
          </section>

          {/* Featured Brands */}
          <section id="brands" className="py-5 sm:py-7 lg:py-8">
            <div className="shoplyn-container">
              <div className="mb-3.5 flex flex-wrap items-end justify-between gap-2 sm:mb-5 sm:gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F45B18] sm:text-xs">
                    Partner Studios
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#171717] sm:text-3xl">
                    Featured Brands
                  </h2>
                </div>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F45B18] hover:text-[#D9480F] sm:text-sm"
                >
                  Explore Catalog <ArrowRight size={15} />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
                {(data?.brands || []).map((brand) => (
                  <Link
                    key={brand._id}
                    to={`/products?brand=${brand.slug}`}
                    className="group flex flex-col justify-between rounded-2xl border border-[#E8E5E2] bg-white p-4 text-center transition hover:border-[#F45B18] hover:bg-[#FFF8F3] sm:p-5"
                  >
                    <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#FCE8DC] text-base font-extrabold text-[#F45B18] transition group-hover:bg-[#F45B18] group-hover:text-white sm:h-12 sm:w-12 sm:text-lg">
                      {brand.name.charAt(0)}
                    </div>
                    <h3 className="mt-2.5 text-sm font-extrabold text-[#171717] sm:mt-3">
                      {brand.name}
                    </h3>
                    <p className="mt-1 text-[11px] text-[#777777] line-clamp-1">
                      {brand.tagline}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* Recommended Products */}
          <section className="border-t border-[#E8E5E2] py-5 sm:py-7 lg:py-8">
            <div className="shoplyn-container">
              <div className="mb-3.5 flex flex-wrap items-end justify-between gap-2 sm:mb-5 sm:gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F45B18] sm:text-xs">
                    Picked For You
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#171717] sm:text-3xl">
                    Recommended Collection
                  </h2>
                </div>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F45B18] hover:text-[#D9480F] sm:text-sm"
                >
                  Shop All Products <ArrowRight size={15} />
                </Link>
              </div>
              <ProductGrid products={(data?.recommended || []).slice(0, 8)} />
            </div>
          </section>

          {/* Newsletter Subscription */}
          <section className="bg-[#FCE8DC] py-5 lg:py-8">
            <div className="shoplyn-container">
              <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#E8E5E2] bg-white p-4 sm:gap-6 sm:rounded-3xl sm:p-6 lg:flex-row lg:p-8">
                <div className="max-w-xl">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCE8DC] px-3 py-1 text-xs font-bold text-[#F45B18]">
                    <Mail size={13} /> The Shoplyn Journal
                  </span>
                  <h2 className="mt-3 text-2xl font-extrabold text-[#171717] sm:text-3xl">
                    Unlock early access to drops & private member offers.
                  </h2>
                  <p className="mt-2 text-sm text-[#777777]">
                    Receive curated seasonal lookbooks and instant savings codes directly to your inbox.
                  </p>
                </div>

                <form
                  onSubmit={handleSubscribe}
                  className="flex w-full max-w-md flex-col gap-3 sm:flex-row"
                >
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="input-field flex-1"
                  />
                  <button
                    type="submit"
                    disabled={subscribing}
                    className="btn-primary shrink-0 px-7"
                  >
                    {subscribing ? 'Subscribing...' : 'Subscribe'}
                  </button>
                </form>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
