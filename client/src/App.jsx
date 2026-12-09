import { useEffect, useRef, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store } from './redux/store';
import {
  fetchCurrentAdmin,
  fetchCurrentUser,
  forceAdminLogout,
  forceLogout,
} from './redux/authSlice';
import { fetchStoreMetadata } from './redux/catalogSlice';
import { fetchCart } from './redux/cartSlice';
import { fetchWishlist } from './redux/wishlistSlice';
import { useStoreSync } from './hooks/useStoreSync';

import Toast from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';

// Storefront pages
import HomePage from './pages/HomePage';
import CategoriesPage from './pages/CategoriesPage';
import CategoryDetailPage from './pages/CategoryDetailPage';
import ProductListingPage from './pages/ProductListingPage';
import SearchResultsPage from './pages/SearchResultsPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import WishlistPage from './pages/WishlistPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import MyOrdersPage from './pages/MyOrdersPage';
import OrderDetailsPage from './pages/OrderDetailsPage';
import OrderTrackingPage from './pages/OrderTrackingPage';

// Auth pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import VerifyOtpPage from './pages/VerifyOtpPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';

// Account & Support pages
import ProfilePage from './pages/ProfilePage';
import AddressesPage from './pages/AddressesPage';
import PaymentMethodsPage from './pages/PaymentMethodsPage';
import OffersPage from './pages/OffersPage';
import NotificationsPage from './pages/NotificationsPage';
import HelpPage from './pages/HelpPage';
import ContactPage from './pages/ContactPage';
import AboutPage from './pages/AboutPage';
import LegalPage from './pages/LegalPage';
import {
  NoInternetPage,
  NotFoundPage,
  OutOfStockPage,
  PaymentFailedPage,
  ServerErrorPage,
  SessionExpiredPage,
} from './pages/UtilityPages';

// Admin pages
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminBrandsPage from './pages/admin/AdminBrandsPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminCustomersPage from './pages/admin/AdminCustomersPage';
import AdminCouponsPage from './pages/admin/AdminCouponsPage';
import AdminReviewsPage from './pages/admin/AdminReviewsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

function AppRoutes() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;
  const { user, initialized } = useSelector((s) => s.auth);
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    dispatch(fetchStoreMetadata());
    dispatch(fetchCurrentUser());
    dispatch(fetchCurrentAdmin());

    const onOffline = () => setOnline(false);
    const onOnline = () => setOnline(true);
    const onSessionExpired = () => {
      dispatch(forceLogout());
      navigateRef.current('/session-expired');
    };
    const onAdminSessionExpired = () => {
      dispatch(forceAdminLogout());
      navigateRef.current('/admin/login');
    };

    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    window.addEventListener('shoplyn:session-expired', onSessionExpired);
    window.addEventListener('shoplyn:admin-session-expired', onAdminSessionExpired);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('shoplyn:session-expired', onSessionExpired);
      window.removeEventListener('shoplyn:admin-session-expired', onAdminSessionExpired);
    };
  }, [dispatch]);

  useEffect(() => {
    if (!initialized) return;
    dispatch(fetchCart());
    dispatch(fetchWishlist());
  }, [dispatch, initialized, user?._id]);

  useStoreSync(() => {
    dispatch(fetchStoreMetadata());
  });

  if (!online) {
    return <NoInternetPage />;
  }

  return (
    <Routes>
      {/* Main Storefront */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/category/:slug" element={<CategoryDetailPage />} />
        <Route path="/category/:slug/:subCategory" element={<CategoryDetailPage />} />
        <Route path="/products" element={<ProductListingPage />} />
        <Route path="/search" element={<SearchResultsPage />} />
        <Route path="/product/:slug" element={<ProductDetailsPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/cart" element={<CartPage />} />

        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <CheckoutPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/order-success/:orderId"
          element={
            <ProtectedRoute>
              <OrderSuccessPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-orders"
          element={
            <ProtectedRoute>
              <MyOrdersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/order/:orderId"
          element={
            <ProtectedRoute>
              <OrderDetailsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/track-order/:orderId"
          element={
            <ProtectedRoute>
              <OrderTrackingPage />
            </ProtectedRoute>
          }
        />

        {/* Auth */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Account */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/addresses"
          element={
            <ProtectedRoute>
              <AddressesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/payment-methods"
          element={
            <ProtectedRoute>
              <PaymentMethodsPage />
            </ProtectedRoute>
          }
        />
        <Route path="/offers" element={<OffersPage />} />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <NotificationsPage />
            </ProtectedRoute>
          }
        />

        {/* Info & Legal */}
        <Route path="/help" element={<HelpPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/privacy-policy" element={<LegalPage type="privacy" />} />
        <Route path="/terms-and-conditions" element={<LegalPage type="terms" />} />
        <Route path="/return-policy" element={<LegalPage type="returns" />} />
        <Route path="/shipping-policy" element={<LegalPage type="shipping" />} />

        {/* Utility / Error Pages */}
        <Route path="/500" element={<ServerErrorPage />} />
        <Route path="/no-internet" element={<NoInternetPage />} />
        <Route path="/payment-failed" element={<PaymentFailedPage />} />
        <Route path="/session-expired" element={<SessionExpiredPage />} />
        <Route path="/out-of-stock" element={<OutOfStockPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Admin Portal */}
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="products" element={<AdminProductsPage />} />
        <Route path="categories" element={<AdminCategoriesPage />} />
        <Route path="brands" element={<AdminBrandsPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="customers" element={<AdminCustomersPage />} />
        <Route path="coupons" element={<AdminCouponsPage />} />
        <Route path="reviews" element={<AdminReviewsPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>
    </Routes>
  );
}

function ScrollToTop() {
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, search, hash]);

  return null;
}

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <ScrollToTop />
        <AppRoutes />
        <Toast />
      </BrowserRouter>
    </Provider>
  );
}
