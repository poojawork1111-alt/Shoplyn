import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ErrorState({
  title = 'Something went wrong',
  message = 'We could not load this content right now. Please try again.',
  onRetry,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E8E5E2] bg-white px-4 py-10 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FCE8DC] text-[#F45B18]">
        <AlertTriangle size={28} />
      </div>
      <h3 className="text-xl font-bold text-[#171717]">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-[#777777]">{message}</p>
      <div className="mt-6 flex items-center gap-3">
        {onRetry && (
          <button type="button" onClick={onRetry} className="btn-primary">
            <RefreshCw size={16} />
            <span>Try Again</span>
          </button>
        )}
        <Link to="/" className="btn-secondary">
          Back to Home
        </Link>
      </div>
    </div>
  );
}
