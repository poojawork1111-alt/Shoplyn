import { MapPin, Check, Pencil, Trash2 } from 'lucide-react';

export default function AddressCard({
  address,
  selected = false,
  onSelect,
  onEdit,
  onDelete,
  onSetDefault,
}) {
  return (
    <div
      onClick={() => onSelect && onSelect(address)}
      className={`rounded-2xl border p-5 transition-all ${
        onSelect ? 'cursor-pointer' : ''
      } ${
        selected
          ? 'border-[#F45B18] bg-[#FFF8F3] shadow-card'
          : 'border-[#E8E5E2] bg-white hover:border-[#F45B18]/40'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-md bg-[#FCE8DC] px-2.5 py-0.5 text-xs font-bold text-[#F45B18]">
            <MapPin size={12} />
            {address.addressType}
          </span>
          {address.isDefault && (
            <span className="rounded-md bg-[#171717] px-2.5 py-0.5 text-[11px] font-semibold text-white">
              Default
            </span>
          )}
        </div>

        {selected && (
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F45B18] text-white">
            <Check size={14} />
          </span>
        )}
      </div>

      <h4 className="mt-3 text-base font-bold text-[#171717]">{address.fullName}</h4>
      <p className="mt-1 text-sm text-[#303030]">
        {address.addressLine}
        {address.landmark ? `, ${address.landmark}` : ''}
      </p>
      <p className="text-sm text-[#303030]">
        {address.city}, {address.state} — {address.pinCode}
      </p>
      <p className="mt-2 text-xs font-semibold text-[#777777]">
        Mobile: +91 {address.mobile}
      </p>

      {(onEdit || onDelete || (onSetDefault && !address.isDefault)) && (
        <div
          className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#E8E5E2] pt-3 text-xs font-semibold"
          onClick={(e) => e.stopPropagation()}
        >
          {onSetDefault && !address.isDefault && (
            <button
              type="button"
              onClick={() => onSetDefault(address._id)}
              className="text-[#F45B18] hover:underline"
            >
              Set as Default
            </button>
          )}
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(address)}
              className="inline-flex items-center gap-1 text-[#303030] hover:text-[#F45B18]"
            >
              <Pencil size={12} />
              Edit
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(address._id)}
              className="inline-flex items-center gap-1 text-[#777777] hover:text-[#F45B18]"
            >
              <Trash2 size={12} />
              Remove
            </button>
          )}
        </div>
      )}
    </div>
  );
}
