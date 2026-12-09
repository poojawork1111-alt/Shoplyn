import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  Menu,
  Tag,
  HelpCircle,
  LayoutGrid,
  Flame,
  Sparkles,
  TrendingUp,
  Award,
  Package,
  Heart,
  Bell,
  User,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { MAIN_NAV_LINKS } from '../constants/storeData';
import MegaMenu from './MegaMenu';
import Drawer from './Drawer';

const FEATURED_MOBILE_LINKS = [
  { label: 'All Categories', to: '/categories', icon: LayoutGrid },
  { label: 'Deals & Drops', to: '/products?deals=true', icon: Flame, badge: 'Hot' },
  { label: 'New Arrivals', to: '/products?newArrival=true', icon: Sparkles },
  { label: 'Best Sellers', to: '/products?bestSeller=true', icon: TrendingUp },
  { label: 'Featured Brands', to: '/products#brands', icon: Award },
];

const DEPARTMENT_LINKS = [
  { label: 'Fashion', to: '/category/fashion' },
  { label: 'Electronics', to: '/category/electronics' },
  { label: 'Home & Living', to: '/category/home-living' },
  { label: 'Beauty', to: '/category/beauty' },
  { label: 'Sports', to: '/category/sports' },
  { label: 'All Products', to: '/products' },
];

export default function NavigationBar({ mobileOpen = false, setMobileOpen = () => {} }) {
  const categories = useSelector((s) => s.catalog.categories);
  const user = useSelector((s) => s.auth.user);
  const [megaOpen, setMegaOpen] = useState(false);

  return (
    <>
      <div
        className="relative hidden border-t border-[#E8E5E2]/80 bg-white lg:block"
        onMouseLeave={() => setMegaOpen(false)}
      >
        <div className="shoplyn-container flex h-12 items-center justify-between gap-4">
          {/* Desktop Nav */}
          <nav className="flex items-center gap-5 xl:gap-7">
            {MAIN_NAV_LINKS.map((item) =>
              item.hasMegaMenu ? (
                <button
                  key={item.label}
                  type="button"
                  onMouseEnter={() => setMegaOpen(true)}
                  onClick={() => setMegaOpen((p) => !p)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF8F3] border border-[#E8E5E2] px-3.5 py-1.5 text-xs font-bold text-[#171717] transition hover:border-[#F45B18] hover:bg-[#FCE8DC] hover:text-[#F45B18]"
                >
                  <Menu size={13} className="text-[#F45B18]" />
                  <span>{item.label}</span>
                  <ChevronDown
                    size={13}
                    className={`transition-transform ${megaOpen ? 'rotate-180 text-[#F45B18]' : ''}`}
                  />
                </button>
              ) : (
                <NavLink
                  key={item.label}
                  to={item.to}
                  className={({ isActive }) =>
                    `relative py-3 text-[13px] font-semibold tracking-tight transition hover:text-[#F45B18] ${
                      isActive
                        ? 'text-[#F45B18] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:rounded-full after:bg-[#F45B18]'
                        : 'text-[#303030]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              )
            )}
          </nav>

          <div className="flex items-center gap-3 text-xs font-semibold">
            <Link
              to="/offers"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FCE8DC] px-3 py-1 text-xs font-bold text-[#F45B18] transition hover:bg-[#F45B18] hover:text-white"
            >
              <Tag size={12} />
              Offers
            </Link>
            <Link
              to="/help"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#777777] transition hover:text-[#171717]"
            >
              <HelpCircle size={13} />
              Help
            </Link>
          </div>
        </div>

        {megaOpen && <MegaMenu categories={categories} onClose={() => setMegaOpen(false)} />}
      </div>

      {/* Mobile Drawer */}
      <Drawer
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        title={
          <span className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F45B18] text-xs font-extrabold text-white">
              S
            </span>
            <span className="text-lg font-extrabold tracking-tight text-[#171717]">
              Shoplyn<span className="text-[#F45B18]">.</span>
            </span>
          </span>
        }
        side="left"
      >
        <div className="space-y-5">
          {/* Account Banner */}
          {user ? (
            <Link
              to="/profile"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-2xl border border-[#E8E5E2] bg-[#FFF8F3] p-3.5 transition hover:border-[#F45B18]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#171717] text-sm font-bold text-white">
                  {user.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#171717]">{user.name}</p>
                  <p className="truncate text-xs text-[#777777]">{user.email}</p>
                </div>
              </div>
              <ChevronRight size={16} className="shrink-0 text-[#777777]" />
            </Link>
          ) : (
            <div className="rounded-2xl border border-[#E8E5E2] bg-[#FFF8F3] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#F45B18]">
                Welcome to Shoplyn
              </p>
              <p className="mt-0.5 text-xs text-[#777777]">
                Sign in to track orders, save wishlist &amp; unlock member offers.
              </p>
              <div className="mt-3 flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary flex-1 py-2 text-xs"
                >
                  <User size={14} /> Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary flex-1 py-2 text-xs"
                >
                  Join Free
                </Link>
              </div>
            </div>
          )}

          {/* Featured Browse */}
          <div>
            <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#777777]">
              Explore Store
            </p>
            <div className="space-y-1">
              {FEATURED_MOBILE_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-[#171717] transition hover:bg-[#FFF8F3] hover:text-[#F45B18]"
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF8F3] text-[#F45B18]">
                        <Icon size={15} />
                      </span>
                      <span>{item.label}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      {item.badge && (
                        <span className="rounded-full bg-[#F45B18] px-2 py-0.5 text-[10px] font-bold text-white">
                          {item.badge}
                        </span>
                      )}
                      <ChevronRight size={15} className="text-[#777777]" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Departments 2-col grid */}
          <div>
            <p className="mb-2.5 px-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#777777]">
              Departments
            </p>
            <div className="grid grid-cols-2 gap-2">
              {DEPARTMENT_LINKS.map((dept) => (
                <Link
                  key={dept.label}
                  to={dept.to}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between rounded-xl border border-[#E8E5E2] bg-white px-3 py-2.5 text-xs font-bold text-[#171717] transition hover:border-[#F45B18] hover:bg-[#FFF8F3] hover:text-[#F45B18]"
                >
                  <span className="truncate">{dept.label}</span>
                  <ChevronRight size={13} className="shrink-0 text-[#777777]" />
                </Link>
              ))}
            </div>
          </div>

          {/* Account & Care */}
          <div className="border-t border-[#E8E5E2] pt-4">
            <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#777777]">
              Quick Links
            </p>
            <div className="space-y-1">
              <Link
                to="/offers"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-xl bg-[#FCE8DC]/70 px-3 py-2.5 text-sm font-bold text-[#F45B18] transition hover:bg-[#FCE8DC]"
              >
                <span className="flex items-center gap-2.5">
                  <Tag size={15} /> Coupons &amp; Offers
                </span>
                <ChevronRight size={15} />
              </Link>
              <Link
                to="/my-orders"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-[#303030] transition hover:bg-[#FFF8F3] hover:text-[#F45B18]"
              >
                <span className="flex items-center gap-2.5">
                  <Package size={15} className="text-[#777777]" /> My Orders
                </span>
                <ChevronRight size={15} className="text-[#777777]" />
              </Link>
              <Link
                to="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-[#303030] transition hover:bg-[#FFF8F3] hover:text-[#F45B18]"
              >
                <span className="flex items-center gap-2.5">
                  <Heart size={15} className="text-[#777777]" /> Saved Wishlist
                </span>
                <ChevronRight size={15} className="text-[#777777]" />
              </Link>
              <Link
                to="/notifications"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-[#303030] transition hover:bg-[#FFF8F3] hover:text-[#F45B18]"
              >
                <span className="flex items-center gap-2.5">
                  <Bell size={15} className="text-[#777777]" /> Notifications
                </span>
                <ChevronRight size={15} className="text-[#777777]" />
              </Link>
              <Link
                to="/help"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-[#303030] transition hover:bg-[#FFF8F3] hover:text-[#F45B18]"
              >
                <span className="flex items-center gap-2.5">
                  <HelpCircle size={15} className="text-[#777777]" /> Help &amp; Support
                </span>
                <ChevronRight size={15} className="text-[#777777]" />
              </Link>
            </div>
          </div>
        </div>
      </Drawer>
    </>
  );
}
