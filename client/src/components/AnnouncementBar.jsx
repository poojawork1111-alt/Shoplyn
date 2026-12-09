import { useState, useEffect } from 'react';
import { Sparkles, Truck, ShieldCheck, RotateCcw } from 'lucide-react';
import { ANNOUNCEMENTS } from '../constants/storeData';

export default function AnnouncementBar() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-[#171717] text-white">
      <div className="shoplyn-container flex h-9 items-center justify-between text-xs font-medium">
        <div className="hidden items-center gap-5 text-[#E8E5E2] lg:flex">
          <span className="inline-flex items-center gap-1.5">
            <Truck size={13} className="text-[#F45B18]" /> Free Delivery ₹999+
          </span>
          <span className="inline-flex items-center gap-1.5">
            <RotateCcw size={13} className="text-[#F45B18]" /> 14-Day Easy Returns
          </span>
        </div>

        <div className="mx-auto flex min-w-0 max-w-full items-center gap-2 text-center lg:mx-0">
          <Sparkles size={13} className="text-[#F45B18] shrink-0" />
          <span className="truncate">{ANNOUNCEMENTS[index]}</span>
        </div>

        <div className="hidden items-center gap-4 text-[#E8E5E2] lg:flex">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={13} className="text-[#F45B18]" /> Secure Payments
          </span>
        </div>
      </div>
    </div>
  );
}
