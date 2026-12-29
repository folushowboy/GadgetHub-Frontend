import { Link } from "react-router-dom";

import {
  Minus,
  Plus,
  Trash2,
  ImageOff,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { formatCurrency } from "../../../utils/formatCurrency";


function CartItem({
  item,
  onUpdateQuantity,
  onRemove,
  disabled = false,
  isUpdating = false,
  isRemoving = false,
}) {
  const maxQuantity = Math.min(
    item.stockQuantity,
    100
  );

  const canUpdateQuantity =
    item.isAvailable &&
    item.inStock &&
    !disabled;

  const canIncrease =
    canUpdateQuantity &&
    item.quantity < maxQuantity;

  const canDecrease =
    canUpdateQuantity &&
    item.quantity > 1;

  const configuration = [
    item.color,
    item.storage,
    item.ram,
  ]
    .filter(Boolean)
    .join(" · ");


  function handleDecrease() {
    if (!canDecrease) return;

    const newQuantity = Math.min(
      item.quantity - 1,
      maxQuantity
    );

    onUpdateQuantity(
      item.productVariantId,
      newQuantity
    );
  }


  function handleIncrease() {
    if (!canIncrease) return;

    onUpdateQuantity(
      item.productVariantId,
      item.quantity + 1
    );
  }


  return (
    <article className="p-4 sm:p-6">

      <div className="flex items-start gap-4">

        {/* Product image */}
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 sm:h-32 sm:w-32">

          {item.imageUrl ? (
            <img
              src={item.imageUrl}
              alt={item.productName}
              loading="lazy"
              className="h-full w-full object-contain p-2"
            />
          ) : (
            <ImageOff
              size={30}
              className="text-slate-400"
            />
          )}

        </div>


        {/* Product information */}
        <div className="min-w-0 flex-1">

          <div className="flex items-start justify-between gap-3">

            <div className="min-w-0">

              {item.isAvailable &&
              item.productSlug ? (
                <Link
                  to={`/products/${item.productSlug}`}
                  className="font-semibold text-slate-900 hover:text-blue-600"
                >
                  {item.productName}
                </Link>
              ) : (
                <h2 className="font-semibold text-slate-900">
                  {item.productName}
                </h2>
              )}

              {item.variantName && (
                <p className="mt-1 text-sm text-slate-600">
                  {item.variantName}
                </p>
              )}

              {configuration && (
                <p className="mt-1 text-xs text-slate-500">
                  {configuration}
                </p>
              )}

              {item.sku && (
                <p className="mt-1 text-xs text-slate-400">
                  SKU: {item.sku}
                </p>
              )}

            </div>


            {/* Remove button */}
            <button
              type="button"
              disabled={disabled}
              onClick={() =>
                onRemove(item.productVariantId)
              }
              aria-label={`Remove ${item.productName}`}
              className="cursor-pointer rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
            >

              {isRemoving ? (
                <LoaderCircle
                  size={19}
                  className="animate-spin"
                />
              ) : (
                <Trash2 size={19} />
              )}

            </button>

          </div>


          {/* Availability */}
          <div className="mt-3">

            {!item.isAvailable ? (
              <span className="text-xs font-medium text-red-600">
                Unavailable
              </span>
            ) : !item.inStock ? (
              <span className="text-xs font-medium text-red-600">
                Out of stock
              </span>
            ) : !item.hasSufficientStock ? (
              <span className="text-xs font-medium text-amber-600">
                Insufficient stock
              </span>
            ) : (
              <span className="text-xs font-medium text-green-600">
                In stock
              </span>
            )}

          </div>


          {/* Unit price */}
          <div className="mt-3 flex flex-wrap items-center gap-2">

            {item.price != null ? (
              <span className="font-semibold text-slate-900">
                {formatCurrency(item.price)}
              </span>
            ) : (
              <span className="text-sm text-slate-500">
                Price unavailable
              </span>
            )}

            {item.price != null &&
              item.compareAtPrice != null &&
              item.compareAtPrice > item.price && (
                <span className="text-xs text-slate-400 line-through">
                  {formatCurrency(
                    item.compareAtPrice
                  )}
                </span>
              )}

          </div>


          {/* Quantity and subtotal */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">

            <div className="flex items-center overflow-hidden rounded-lg border border-slate-300">

              <button
                type="button"
                disabled={!canDecrease}
                onClick={handleDecrease}
                aria-label="Decrease quantity"
                className="cursor-pointer p-2 text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300"
              >
                <Minus size={16} />
              </button>

              <span className="flex min-w-10 items-center justify-center px-2 text-sm font-semibold text-slate-900">

                {isUpdating ? (
                  <LoaderCircle
                    size={16}
                    className="animate-spin text-blue-600"
                  />
                ) : (
                  item.quantity
                )}

              </span>

              <button
                type="button"
                disabled={!canIncrease}
                onClick={handleIncrease}
                aria-label="Increase quantity"
                className="cursor-pointer p-2 text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300"
              >
                <Plus size={16} />
              </button>

            </div>


            <div className="text-right">

              <p className="text-xs text-slate-500">
                Subtotal
              </p>

              <p className="mt-1 font-bold text-slate-900">
                {item.price != null
                  ? formatCurrency(item.subTotal)
                  : "—"}
              </p>

            </div>

          </div>

        </div>

      </div>


      {/* Backend availability warning */}
      {!item.canCheckout &&
        item.unavailabilityReason && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3">

            <AlertCircle
              size={17}
              className="mt-0.5 shrink-0 text-amber-600"
            />

            <p className="text-xs leading-relaxed text-amber-800">
              {item.unavailabilityReason}
            </p>

          </div>
        )}

    </article>
  );
}

export default CartItem;