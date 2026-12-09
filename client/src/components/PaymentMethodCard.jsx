import { CreditCard, Smartphone, Landmark, Wallet, Check, Trash2 } from 'lucide-react';

const ICON_MAP = {
  UPI: Smartphone,
  Card: CreditCard,
  NetBanking: Landmark,
  Wallet: Wallet,
};

export default function PaymentMethodCard({
  method,
  onRemove,
  onSetDefault,
  selected = false,
  onSelect,
}) {
  const Icon = ICON_MAP[method.type] || CreditCard;

  return (
    <div
      onClick={() => onSelect && onSelect(method)}
      className={`flex items-center justify-between gap-4 rounded-2xl border p-5 transition ${
        onSelect ? 'cursor-pointer' : ''
      } ${
        selected
          ? 'border-[#F45B18] bg-[#FFF8F3]'
          : 'border-[#E8E5E2] bg-white hover:border-[#F45B18]/40'
      }`}
    >
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FCE8DC] text-[#F45B18]">
          <Icon size={22} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h4 className="font-bold text-[#171717]">{method.label}</h4>
            {method.isDefault && (
              <span className="rounded bg-[#171717] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                Default
              </span>
            )}
          </div>
          <p className="text-sm text-[#303030]">{method.maskedIdentifier}</p>
          <p className="text-xs text-[#777777]">
            {method.type} {method.provider ? `· ${method.provider}` : ''}{' '}
            {method.expiryMonthYear ? `· Exp ${method.expiryMonthYear}` : ''}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
        {selected && (
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F45B18] text-white">
            <Check size={14} />
          </span>
        )}
        {onSetDefault && !method.isDefault && (
          <button
            type="button"
            onClick={() => onSetDefault(method._id)}
            className="text-xs font-semibold text-[#F45B18] hover:underline"
          >
            Make Default
          </button>
        )}
        {onRemove && (
          <button
            type="button"
            onClick={() => onRemove(method._id)}
            aria-label="Remove payment method"
            className="rounded-lg p-2 text-[#777777] hover:bg-[#FFF8F3] hover:text-[#F45B18]"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
