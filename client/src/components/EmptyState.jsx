import { Link } from 'react-router-dom';
import { PackageOpen } from 'lucide-react';

export default function EmptyState({
  icon: Icon = PackageOpen,
  title = 'Nothing here yet',
  description = 'Try exploring our curated collections.',
  actionLabel = 'Explore Products',
  actionTo = '/products',
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E8E5E2] bg-[#FFF8F3] px-4 py-10 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FCE8DC] text-[#F45B18]">
        <Icon size={30} />
      </div>
      <h3 className="text-xl font-bold text-[#171717]">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-[#777777]">{description}</p>
      {onAction ? (
        <button type="button" onClick={onAction} className="btn-primary mt-6">
          {actionLabel}
        </button>
      ) : (
        actionTo && (
          <Link to={actionTo} className="btn-primary mt-6">
            {actionLabel}
          </Link>
        )
      )}
    </div>
  );
}
