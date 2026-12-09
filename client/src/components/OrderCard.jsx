import { Link } from 'react-router-dom';
import { Truck, Eye, RotateCcw, XCircle } from 'lucide-react';
import { formatCurrency, formatDate, handleImageError } from '../utils/format';

export function StatusBadge({ status }) {
  const dark = ['Delivered', 'Paid'].includes(status);
  const cancelled = ['Cancelled', 'Returned', 'Failed'].includes(status);

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${
        dark
          ? 'bg-[#171717] text-white'
          : cancelled
          ? 'bg-[#F5F5F5] text-[#303030] border border-[#E8E5E2]'
          : 'bg-[#FCE8DC] text-[#F45B18]'
      }`}
    >
      {status}
    </span>
  );
}

export default function OrderCard({ order, onCancel, onReturn }) {
  const canCancel = ['Processing', 'Packed', 'Shipped'].includes(order.orderStatus);
  const canReturn = order.orderStatus === 'Delivered';

  return (
    <div className="rounded-2xl border border-[#E8E5E2] bg-white p-5 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8E5E2] pb-4">
        <div className="flex flex-wrap items-center gap-6 text-sm">
          <div>
            <p className="text-xs text-[#777777]">Order ID</p>
            <p className="font-bold text-[#171717]">{order.orderNumber}</p>
          </div>
          <div>
            <p className="text-xs text-[#777777]">Placed on</p>
            <p className="font-semibold text-[#303030]">{formatDate(order.createdAt)}</p>
          </div>
          <div>
            <p className="text-xs text-[#777777]">Total</p>
            <p className="font-extrabold text-[#171717]">
              {formatCurrency(order.totalAmount)}
            </p>
          </div>
        </div>

        <StatusBadge status={order.orderStatus} />
      </div>

      <div className="my-4 space-y-3">
        {order.items.map((item) => (
          <div key={item._id} className="flex items-center gap-4">
            <img
              src={item.image}
              alt={item.name}
              onError={handleImageError}
              className="h-16 w-16 rounded-xl bg-[#FFF8F3] object-cover"
            />
            <div className="flex-1 min-w-0">
              <Link
                to={`/product/${item.slug}`}
                className="truncate block font-semibold text-[#171717] hover:text-[#F45B18]"
              >
                {item.name}
              </Link>
              <p className="text-xs text-[#777777]">
                Qty: {item.quantity}
                {item.selectedColor ? ` · ${item.selectedColor}` : ''}
                {item.selectedSize ? ` · ${item.selectedSize}` : ''}
              </p>
            </div>
            <p className="text-sm font-bold text-[#171717]">
              {formatCurrency(item.price * item.quantity)}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E8E5E2] pt-4">
        <div className="flex flex-wrap items-center gap-3">
          <Link to={`/order/${order.orderNumber}`} className="btn-secondary py-2 px-4 text-xs">
            <Eye size={14} />
            View Details
          </Link>
          <Link
            to={`/track-order/${order.orderNumber}`}
            className="btn-soft py-2 px-4 text-xs"
          >
            <Truck size={14} />
            Track Order
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {canCancel && onCancel && (
            <button
              type="button"
              onClick={() => onCancel(order.orderNumber)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#777777] hover:text-[#F45B18]"
            >
              <XCircle size={14} />
              Cancel Order
            </button>
          )}
          {canReturn && onReturn && (
            <button
              type="button"
              onClick={() => onReturn(order.orderNumber)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#303030] hover:text-[#F45B18]"
            >
              <RotateCcw size={14} />
              Return Order
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
