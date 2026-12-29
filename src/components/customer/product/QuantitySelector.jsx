import { Minus, Plus } from "lucide-react";

function QuantitySelector({
  quantity,
  maxQuantity,
  onQuantityChange,
  disabled = false,
}) {
  const isDisabled =
    disabled || maxQuantity < 1;

  const buttonClass =
    "flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div>

      <p className="mb-2 text-sm font-semibold text-slate-900">
        Quantity
      </p>

      <div className="inline-flex items-center overflow-hidden rounded-lg border border-slate-300 bg-white">

        <button
          type="button"
          aria-label="Decrease quantity"
          disabled={
            isDisabled || quantity <= 1
          }
          onClick={() =>
            onQuantityChange(quantity - 1)
          }
          className={buttonClass}
        >
          <Minus size={18} />
        </button>

        <span
          aria-live="polite"
          className="flex h-11 min-w-12 items-center justify-center border-x border-slate-200 px-3 text-sm font-semibold text-slate-900"
        >
          {quantity}
        </span>

        <button
          type="button"
          aria-label="Increase quantity"
          disabled={
            isDisabled ||
            quantity >= maxQuantity
          }
          onClick={() =>
            onQuantityChange(quantity + 1)
          }
          className={buttonClass}
        >
          <Plus size={18} />
        </button>

      </div>

    </div>
  );
}

export default QuantitySelector;