import { Check } from "lucide-react";

import { formatCurrency } from "../../../utils/formatCurrency";

function VariantSelector({
  variants = [],
  selectedVariantId,
  onVariantChange,
}) {
  const activeVariants = variants.filter(
    (variant) => variant.isActive
  );

  if (activeVariants.length === 0) {
    return (
      <p className="text-sm text-red-600">
        No product configurations are available.
      </p>
    );
  }

  return (
    <fieldset>

      <legend className="mb-4 text-sm font-semibold text-slate-900">
        Select Configuration
      </legend>

      <div className="grid gap-3 sm:grid-cols-2">

        {activeVariants.map((variant) => {
          const isSelected =
            selectedVariantId === variant.id;

          const isAvailable =
            variant.inStock &&
            variant.stockQuantity > 0;

          const attributes = [
            variant.color,
            variant.storage,
            variant.ram,
          ].filter(Boolean);

          return (
            <label
              key={variant.id}
              className={`relative cursor-pointer rounded-xl border-2 p-4 transition-colors focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-offset-2 ${
                isSelected
                  ? "border-blue-600 bg-blue-50"
                  : "border-slate-200 bg-white hover:border-blue-300"
              }`}
            >

              <input
                type="radio"
                name="productVariant"
                value={variant.id}
                checked={isSelected}
                onChange={() =>
                  onVariantChange(variant.id)
                }
                className="sr-only"
              />

              {isSelected && (
                <Check
                  size={16}
                  className="absolute right-3 top-3 text-blue-600"
                  aria-hidden="true"
                />
              )}

              <p className="pr-5 text-sm font-semibold text-slate-900">
                {variant.name}
              </p>

              {attributes.length > 0 && (
                <p className="mt-1 text-xs text-slate-500">
                  {attributes.join(" · ")}
                </p>
              )}

              <p className="mt-3 text-sm font-bold text-blue-600">
                {formatCurrency(variant.price)}
              </p>

              <p
                className={`mt-1 text-xs font-medium ${
                  isAvailable
                    ? "text-green-600"
                    : "text-red-500"
                }`}
              >
                {isAvailable
                  ? "In Stock"
                  : "Out of Stock"}
              </p>

            </label>
          );
        })}

      </div>

    </fieldset>
  );
}

export default VariantSelector;