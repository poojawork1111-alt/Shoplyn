import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export default function Drawer({ isOpen, onClose, title, side = 'right', children }) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sideClass = side === 'left' ? 'left-0' : 'right-0';

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex bg-[#171717]/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className={`fixed inset-y-0 ${sideClass} z-[71] flex w-[86vw] max-w-sm flex-col bg-white shadow-drawer sm:max-w-md`}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-[#E8E5E2] bg-white px-5 py-4">
          <div className="text-lg font-bold text-[#171717]">{title}</div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E8E5E2] text-[#303030] transition hover:border-[#F45B18] hover:bg-[#FFF8F3] hover:text-[#F45B18]"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain p-5">{children}</div>
      </aside>
    </div>,
    document.body
  );
}
