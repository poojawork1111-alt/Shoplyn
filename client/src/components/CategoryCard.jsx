import { Link } from 'react-router-dom';
import { handleImageError } from '../utils/format';

export default function CategoryCard({ category }) {
  return (
    <Link
      to={`/category/${category.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#E8E5E2] bg-[#FFF8F3] transition-all duration-300 hover:-translate-y-1 hover:border-[#F45B18]/40 hover:shadow-card-hover"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FCE8DC]">
        <img
          src={category.image}
          alt={category.name}
          onError={handleImageError}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/40 via-transparent to-transparent opacity-60 transition-opacity group-hover:opacity-80" />
      </div>
      <div className="p-4">
        <h3 className="text-base font-bold text-[#171717] transition-colors group-hover:text-[#F45B18]">
          {category.name}
        </h3>
        {category.subcategories?.length > 0 && (
          <p className="mt-1 line-clamp-1 text-xs text-[#777777]">
            {category.subcategories.map((s) => s.name).join(' · ')}
          </p>
        )}
      </div>
    </Link>
  );
}
