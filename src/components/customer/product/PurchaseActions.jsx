import {
  ShoppingCart,
  Heart,
  LoaderCircle,
} from "lucide-react";

function PurchaseActions({
  canPurchase,
  onAddToCart,
  onToggleWishlist,
  isInWishlist = false,
  isAddingToCart = false,
  isUpdatingWishlist = false,
}) {
  return (
    <div className="flex items-stretch gap-3">

      {/* Add to cart */}
      <button
        type="button"
        disabled={!canPurchase || isAddingToCart}
        onClick={onAddToCart}
        className="flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
      >

        {isAddingToCart ? (
          <>
            <LoaderCircle
              size={20}
              className="animate-spin"
            />

            Adding to Cart...
          </>
        ) : (
          <>
            <ShoppingCart size={20} />

            {canPurchase
              ? "Add to Cart"
              : "Out of Stock"}
          </>
        )}

      </button>

      {/* Wishlist */}
      <button
        type="button"
        aria-label={
          isInWishlist
            ? "Remove from wishlist"
            : "Add to wishlist"
        }
        aria-pressed={isInWishlist}
        disabled={isUpdatingWishlist}
        onClick={onToggleWishlist}
        className={`flex w-14 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
          isInWishlist
            ? "border-red-200 bg-red-50 text-red-500"
            : "border-slate-300 bg-white text-slate-600 hover:border-red-300 hover:text-red-500"
        }`}
      >

        {isUpdatingWishlist ? (
          <LoaderCircle
            size={22}
            className="animate-spin"
          />
        ) : (
          <Heart
            size={22}
            fill={isInWishlist ? "currentColor" : "none"}
          />
        )}

      </button>

    </div>
  );
}

export default PurchaseActions;