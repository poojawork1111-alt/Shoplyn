import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export default function Breadcrumb({ items = [] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#777777] sm:mb-4">
      <Link to="/" className="inline-flex items-center gap-1 hover:text-[#F45B18]">
        <Home size={13} />
        <span>Home</span>
      </Link>
      {items.map((item, idx) => (
        <span key={idx} className="inline-flex items-center gap-2">
          <ChevronRight size={13} className="text-[#C7C2BD]" />
          {item.to && idx < items.length - 1 ? (
            <Link to={item.to} className="hover:text-[#F45B18]">
              {item.label}
            </Link>
          ) : (
            <span className="text-[#171717] font-semibold">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
