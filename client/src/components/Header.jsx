import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Heart,
  ShoppingBag,
  User,
  Bell,
  ChevronDown,
  LogOut,
  Package,
  CreditCard,
  Menu,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import AnnouncementBar from './AnnouncementBar';
import SearchBar from './SearchBar';
import NavigationBar from './NavigationBar';
import { logoutUser } from '../redux/authSlice';

export default function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const cartItems = useSelector((s) => s.cart.items);
  const wishlistProducts = useSelector((s) => s.wishlist.products);

  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const accountRef = useRef(null);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const close = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    setAccountOpen(false);
    toast.success('Signed out');
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E8E5E2] bg-white/95 backdrop-blur-md">
      <AnnouncementBar />

      <div className="shoplyn-container py-2 lg:flex lg:items-center lg:justify-between lg:gap-6 lg:py-2.5">
        <div className="flex items-center justify-between gap-2 lg:contents">
          {/* Left: Brand Logo */}
          <div className="flex items-center gap-2 shrink-0 lg:order-1">
            <Link to="/" className="group flex items-center gap-2 shrink-0 sm:gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F45B18] text-sm font-extrabold tracking-tight text-white shadow-sm transition-transform duration-200 group-hover:scale-105 sm:h-10 sm:w-10 sm:text-lg">
                S
              </div>
              <span className="text-[19px] font-extrabold tracking-tight text-[#171717] sm:text-[22px]">
                Shoplyn<span className="text-[#F45B18]">.</span>
              </span>
            </Link>
          </div>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-1.5 shrink-0 sm:gap-2.5 lg:order-3">
            {user && (
              <Link
                to="/notifications"
                aria-label="Notifications"
                className="relative hidden h-10 w-10 items-center justify-center rounded-full border border-[#E8E5E2] bg-white text-[#303030] transition hover:border-[#F45B18] hover:bg-[#FFF8F3] hover:text-[#F45B18] sm:flex"
              >
                <Bell size={18} strokeWidth={1.9} />
              </Link>
            )}

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E5E2] bg-white text-[#303030] transition hover:border-[#F45B18] hover:bg-[#FFF8F3] hover:text-[#F45B18] sm:h-10 sm:w-10"
            >
              <Heart size={16} strokeWidth={1.9} />
              {wishlistProducts.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#171717] px-1 text-[10px] font-bold text-white ring-2 ring-white sm:h-[18px] sm:min-w-[18px]">
                  {wishlistProducts.length}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label={`Shopping Bag (${cartCount} items)`}
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E5E2] bg-[#FFF8F3] text-[#171717] transition hover:border-[#F45B18] hover:bg-[#FCE8DC] hover:text-[#F45B18] sm:h-10 sm:w-10"
            >
              <ShoppingBag size={16} strokeWidth={1.9} className={cartCount > 0 ? 'text-[#F45B18]' : ''} />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#F45B18] px-1 text-[10px] font-bold text-white ring-2 ring-white sm:h-[18px] sm:min-w-[18px]">
                  {cartCount}
                </span>
              )}
            </Link>

            <div className="hidden h-6 w-px bg-[#E8E5E2] sm:block" />

            {/* Account Menu / Login */}
            {user ? (
              <div ref={accountRef} className="relative">
                <button
                  type="button"
                  onClick={() => setAccountOpen((p) => !p)}
                  className="flex h-9 items-center gap-1 rounded-full border border-[#E8E5E2] bg-white p-1 text-xs font-bold text-[#171717] transition hover:border-[#F45B18] hover:bg-[#FFF8F3] sm:h-10 sm:gap-2 sm:pl-1.5 sm:pr-3"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#171717] text-[11px] font-bold text-white">
                    {user.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <span className="hidden max-w-[96px] truncate md:inline">
                    {user.name?.split(' ')[0]}
                  </span>
                  <ChevronDown
                    size={14}
                    className={`hidden text-[#777777] transition-transform sm:block ${accountOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {accountOpen && (
                  <div className="absolute right-0 top-full z-50 mt-2.5 w-64 overflow-hidden rounded-2xl border border-[#E8E5E2] bg-white p-2 shadow-drawer">
                    <div className="rounded-xl bg-[#FFF8F3] px-3.5 py-3">
                      <p className="truncate text-sm font-bold text-[#171717]">{user.name}</p>
                      <p className="truncate text-xs text-[#777777]">{user.email}</p>
                    </div>
                    <div className="py-1.5">
                      <Link
                        to="/profile"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#303030] hover:bg-[#FFF8F3] hover:text-[#F45B18]"
                      >
                        <User size={15} /> My Profile
                      </Link>
                      <Link
                        to="/my-orders"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#303030] hover:bg-[#FFF8F3] hover:text-[#F45B18]"
                      >
                        <Package size={15} /> My Orders
                      </Link>
                      <Link
                        to="/notifications"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#303030] hover:bg-[#FFF8F3] hover:text-[#F45B18] sm:hidden"
                      >
                        <Bell size={15} /> Notifications
                      </Link>
                      <Link
                        to="/addresses"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#303030] hover:bg-[#FFF8F3] hover:text-[#F45B18]"
                      >
                        <MapPin size={15} /> Saved Addresses
                      </Link>
                      <Link
                        to="/payment-methods"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#303030] hover:bg-[#FFF8F3] hover:text-[#F45B18]"
                      >
                        <CreditCard size={15} /> Payment Methods
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl border-t border-[#E8E5E2] px-3 py-2.5 text-sm font-semibold text-[#171717] hover:bg-[#FCE8DC] hover:text-[#F45B18]"
                    >
                      <LogOut size={15} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="flex h-9 items-center gap-1.5 rounded-full bg-[#171717] px-3 text-xs font-bold text-white transition hover:bg-[#F45B18] sm:h-10 sm:gap-2 sm:px-5"
              >
                <User size={14} />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Menu Trigger + Search Bar */}
        <div className="mt-2 flex w-full items-center gap-2 lg:order-2 lg:mt-0 lg:mx-auto lg:block lg:flex-1 lg:max-w-2xl">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E8E5E2] bg-[#FFF8F3] text-[#171717] transition hover:border-[#F45B18] hover:text-[#F45B18] lg:hidden"
          >
            <Menu size={18} />
          </button>
          <SearchBar className="min-w-0 flex-1" />
        </div>
      </div>

      <NavigationBar
        mobileOpen={mobileMenuOpen}
        setMobileOpen={setMobileMenuOpen}
      />
    </header>
  );
}
