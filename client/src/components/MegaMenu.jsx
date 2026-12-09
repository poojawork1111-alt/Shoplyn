import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { handleImageError } from '../utils/format';

export default function MegaMenu({ categories = [], onClose }) {
  if (!categories.length) return null;

  return (
    <div className="absolute left-0 right-0 top-full z-40 border-b border-[#E8E5E2] bg-white shadow-drawer">
      <div className="shoplyn-container py-5">
        <div className="grid grid-cols-4 gap-4">
          {categories.slice(0, 8).map((cat) => (
            <div key={cat._id} className="space-y-2.5">
              <Link
                to={`/category/${cat.slug}`}
                onClick={onClose}
                className="group flex items-center gap-3"
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  onError={handleImageError}
                  className="h-11 w-11 rounded-lg object-cover bg-[#FCE8DC]"
                />
                <div>
                  <h4 className="text-sm font-bold text-[#171717] group-hover:text-[#F45B18]">
                    {cat.name}
                  </h4>
                  <span className="text-[11px] text-[#777777]">Explore all</span>
                </div>
              </Link>

              {cat.subcategories?.length > 0 && (
                <ul className="space-y-1 pl-14">
                  {cat.subcategories.map((sub) => (
                    <li key={sub.slug}>
                      <Link
                        to={`/category/${cat.slug}/${sub.slug}`}
                        onClick={onClose}
                        className="text-xs text-[#777777] transition hover:text-[#F45B18]"
                      >
                        {sub.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between rounded-xl bg-[#FFF8F3] px-5 py-3">
          <p className="text-xs font-medium text-[#303030]">
            Discover curated seasonal drops across all 8 departments.
          </p>
          <Link
            to="/categories"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F45B18] hover:text-[#D9480F]"
          >
            View All Categories
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
