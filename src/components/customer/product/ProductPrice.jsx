import { formatCurrency } from "../../../utils/formatCurrency";
import { calculateDiscount } from "../../../utils/productUtils";

function ProductPrice({
  price,
  compareAtPrice,
}) {
  if (price == null) {
    return (
      <p className="text-lg font-semibold text-slate-500">
        Price unavailable
      </p>
    );
  }

  const hasDiscount =
    compareAtPrice != null &&
    compareAtPrice > price;

  const discount = calculateDiscount(
    price,
    compareAtPrice
  );

  return (
    <div className="space-y-2">

      <div className="flex flex-wrap items-center gap-3">

        <span className="text-3xl font-bold tracking-tight text-blue-600 sm:text-4xl">
          {formatCurrency(price)}
        </span>

        {hasDiscount && (
          <>
            <span className="text-lg text-slate-400 line-through">
              {formatCurrency(compareAtPrice)}
            </span>

            {discount > 0 && (
              <span className="rounded-md bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700">
                {discount}% OFF
              </span>
            )}
          </>
        )}

      </div>

      {hasDiscount && (
        <p className="text-sm font-medium text-green-600">
          You save{" "}
          {formatCurrency(compareAtPrice - price)}
        </p>
      )}

    </div>
  );
}

export default ProductPrice;