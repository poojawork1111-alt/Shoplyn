import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page = 1, pages = 1, onPageChange }) {
  if (pages <= 1) return null;

  const pageNumbers = Array.from({ length: pages }, (_, i) => i + 1);

  return (
    <div className="mt-6 flex items-center justify-center gap-1.5">
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E8E5E2] bg-white text-[#171717] transition hover:border-[#F45B18] hover:text-[#F45B18] disabled:opacity-40"
        aria-label="Previous page"
      >
        <ChevronLeft size={16} />
      </button>

      {pageNumbers.map((num) => (
        <button
          key={num}
          type="button"
          onClick={() => onPageChange(num)}
          className={`h-10 min-w-[2.5rem] rounded-lg px-3 text-sm font-semibold transition ${
            num === page
              ? 'bg-[#F45B18] text-white'
              : 'border border-[#E8E5E2] bg-white text-[#303030] hover:border-[#F45B18] hover:text-[#F45B18]'
          }`}
        >
          {num}
        </button>
      ))}

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= pages}
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E8E5E2] bg-white text-[#171717] transition hover:border-[#F45B18] hover:text-[#F45B18] disabled:opacity-40"
        aria-label="Next page"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
