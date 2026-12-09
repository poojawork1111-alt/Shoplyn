import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Award,
  ShoppingCart,
  Users,
  Tag,
  MessageSquare,
  Settings,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { logoutAdmin } from '../redux/authSlice';

const ADMIN_LINKS = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Products', to: '/admin/products', icon: Package },
  { label: 'Categories', to: '/admin/categories', icon: FolderTree },
  { label: 'Brands', to: '/admin/brands', icon: Award },
  { label: 'Orders', to: '/admin/orders', icon: ShoppingCart },
  { label: 'Customers', to: '/admin/customers', icon: Users },
  { label: 'Coupons', to: '/admin/coupons', icon: Tag },
  { label: 'Reviews', to: '/admin/reviews', icon: MessageSquare },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export default function AdminLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { adminUser: user } = useSelector((s) => s.auth);

  const handleLogout = async () => {
    await dispatch(logoutAdmin());
    toast.success('Admin signed out');
    navigate('/admin/login');
  };

  return (
    <div className="flex min-h-screen bg-[#FFF8F3]">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#E8E5E2] bg-[#171717] text-white lg:flex">
        <div className="flex items-center gap-2.5 border-b border-[#303030] px-6 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F45B18] font-extrabold text-white">
            S
          </div>
          <div>
            <span className="text-base font-extrabold tracking-tight">Shoplyn</span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-[#F45B18]">
              Admin Console
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#F45B18] text-white'
                      : 'text-[#E8E5E2]/80 hover:bg-[#303030] hover:text-white'
                  }`
                }
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-[#303030] p-4 space-y-2">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-[#E8E5E2]/80 hover:bg-[#303030] hover:text-white"
          >
            <ExternalLink size={15} />
            View Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-[#FCE8DC] hover:bg-[#303030]"
          >
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex flex-col gap-3 border-b border-[#E8E5E2] bg-white px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:py-4">
          <div className="flex items-center justify-between lg:hidden">
            <Link to="/admin/dashboard" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F45B18] text-sm font-extrabold text-white">
                S
              </div>
              <span className="text-sm font-extrabold text-[#171717]">Shoplyn Admin</span>
            </Link>
            <div className="flex items-center gap-2">
              <Link to="/" className="text-xs font-semibold text-[#777777] hover:text-[#F45B18]">
                Storefront
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg bg-[#FCE8DC] px-2.5 py-1 text-xs font-bold text-[#F45B18]"
              >
                Sign Out
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:hidden">
            {ADMIN_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    isActive ? 'bg-[#F45B18] text-white' : 'bg-[#FFF8F3] text-[#303030]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <h2 className="hidden text-sm font-semibold text-[#777777] lg:block">
            Shoplyn Operations & Merchandising
          </h2>

          <div className="hidden items-center gap-3 lg:flex">
            <div className="text-right">
              <p className="text-xs font-bold text-[#171717]">{user?.name || 'Admin'}</p>
              <p className="text-[11px] text-[#777777]">{user?.email}</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FCE8DC] text-xs font-bold text-[#F45B18]">
              {user?.name?.charAt(0) || 'A'}
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
