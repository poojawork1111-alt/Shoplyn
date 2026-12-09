import { Link } from 'react-router-dom';
import {
  FileQuestion,
  ServerCrash,
  WifiOff,
  CreditCard,
  Clock,
  PackageX,
} from 'lucide-react';

function UtilityShell({ icon: Icon, code, title, message, primaryLabel, primaryTo, onRetry }) {
  return (
    <div className="shoplyn-container py-10">
      <div className="mx-auto max-w-xl rounded-2xl border border-[#E8E5E2] bg-[#FFF8F3] p-6 text-center sm:rounded-3xl sm:p-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FCE8DC] text-[#F45B18]">
          <Icon size={30} />
        </div>
        {code && (
          <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.25em] text-[#F45B18]">
            {code}
          </p>
        )}
        <h1 className="mt-2 text-3xl font-extrabold text-[#171717]">{title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#777777]">{message}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {onRetry && (
            <button type="button" onClick={onRetry} className="btn-primary px-6">
              Try Again
            </button>
          )}
          {primaryTo && (
            <Link to={primaryTo} className="btn-primary px-6">
              {primaryLabel}
            </Link>
          )}
          <Link to="/" className="btn-secondary px-6">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <UtilityShell
      icon={FileQuestion}
      code="404 Not Found"
      title="We couldn't find that page"
      message="The page you're looking for may have moved or been archived. Explore our curated collections below."
      primaryLabel="Browse Products"
      primaryTo="/products"
    />
  );
}

export function ServerErrorPage() {
  return (
    <UtilityShell
      icon={ServerCrash}
      code="500 Server Error"
      title="Something went wrong on our end"
      message="Our servers encountered an unexpected interruption. Please refresh or return home."
      onRetry={() => window.location.reload()}
    />
  );
}

export function NoInternetPage() {
  return (
    <UtilityShell
      icon={WifiOff}
      code="Offline"
      title="No Internet Connection"
      message="Please check your Wi-Fi or cellular connection and try refreshing the storefront."
      onRetry={() => window.location.reload()}
    />
  );
}

export function PaymentFailedPage() {
  return (
    <UtilityShell
      icon={CreditCard}
      code="Payment Interrupted"
      title="Payment Could Not Be Completed"
      message="No funds were captured. If any amount was debited, it will automatically reverse within 24–48 hours."
      primaryLabel="Return to Checkout"
      primaryTo="/checkout"
    />
  );
}

export function SessionExpiredPage() {
  return (
    <UtilityShell
      icon={Clock}
      code="Session Expired"
      title="Your session timed out"
      message="For your account security, please sign in again to continue."
      primaryLabel="Sign In Again"
      primaryTo="/login"
    />
  );
}

export function OutOfStockPage() {
  return (
    <UtilityShell
      icon={PackageX}
      code="Sold Out"
      title="This piece is currently out of stock"
      message="Explore similar curated pieces or check back soon for restocks."
      primaryLabel="Discover Similar Items"
      primaryTo="/products"
    />
  );
}
