import { Check, Package, Truck, Home, Box, XCircle } from 'lucide-react';
import { formatDate } from '../utils/format';

const ICON_MAP = {
  Processing: Box,
  Packed: Package,
  Shipped: Truck,
  'Out for Delivery': Truck,
  Delivered: Home,
  Cancelled: XCircle,
  Returned: XCircle,
};

export default function OrderTimeline({ timeline = [] }) {
  return (
    <div className="space-y-0">
      {timeline.map((step, idx) => {
        const Icon = ICON_MAP[step.status] || Check;
        const isLast = idx === timeline.length - 1;

        return (
          <div key={`${step.status}-${idx}`} className="relative flex gap-4 pb-7 last:pb-0">
            {!isLast && (
              <div
                className={`absolute left-5 top-10 bottom-0 w-0.5 ${
                  step.completed ? 'bg-[#F45B18]' : 'bg-[#E8E5E2]'
                }`}
              />
            )}

            <div
              className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 ${
                step.completed
                  ? 'border-[#F45B18] bg-[#F45B18] text-white'
                  : 'border-[#E8E5E2] bg-white text-[#777777]'
              }`}
            >
              <Icon size={16} />
            </div>

            <div className="pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <h4
                  className={`text-sm font-bold ${
                    step.completed ? 'text-[#171717]' : 'text-[#777777]'
                  }`}
                >
                  {step.status}
                </h4>
                {step.timestamp && (
                  <span className="text-xs text-[#777777]">
                    {formatDate(step.timestamp)}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-sm text-[#777777]">{step.message}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
