
import { Link } from "react-router-dom";

import {
  Heart,
  ShoppingBag,
  Trash2,
  ImageOff,
  CircleCheck,
  CircleX,
  LoaderCircle,
} from "lucide-react";

import {
  useWishlist,
  useRemoveFromWishlist,
  useClearWishlist,
} from "../../hooks/useWishlist";

import { formatCurrency } from "../../utils/formatCurrency";

import LoadingSpinner from "../../components/common/LoadingSpinner";
import ErrorState from "../../components/common/ErrorState";
import EmptyState from "../../components/common/EmptyState";


function Wishlist() {
  const {
    data: wishlist = [],
    isPending,
    isError,
    refetch,
  } = useWishlist();

  const {
    mutate: removeItem,
    isPending: isRemoving,
    variables: removingProductId,
  } = useRemoveFromWishlist();

  const {
    mutate: clearItems,
    isPending: isClearing,
  } = useClearWishlist();


  if (isPending) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16">
        <LoadingSpinner message="Loading your wishlist..." />
      </div>
    );
  }


  if (isError) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16">
        <ErrorState
          message="Unable to load your wishlist."
          onRetry={() => refetch()}
        />
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-slate-50">

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">

        {/* Heading */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>
            <div className="flex items-center gap-3">

              <Heart
                size={28}
                className="text-red-500"
              />

              <h1 className="text-3xl font-bold text-slate-900">
                My Wishlist
              </h1>

            </div>

            <p className="mt-2 text-sm text-slate-500">
              Your favourite products, all in one place.
            </p>

            <p className="mt-2 text-sm font-medium text-slate-600">
              {wishlist.length} {wishlist.length === 1 ? "item" : "items"}
            </p>
          </div>


          {wishlist.length > 0 && (
            <button
              type="button"
              disabled={isClearing || isRemoving}
              onClick={() => {
                if (
                  window.confirm(
                    "Are you sure you want to clear your wishlist?"
                  )
                ) {
                  clearItems();
                }
              }}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isClearing ? (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <Trash2 size={17} />
              )}

              Clear Wishlist
            </button>
          )}

        </div>


        {/* Empty wishlist */}
        {wishlist.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 sm:p-12">

            <EmptyState
              icon={Heart}
              title="Your wishlist is empty"
              message="Save products you love and they will appear here."
            />

            <div className="mt-6 flex justify-center">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <ShoppingBag size={18} />
                Explore Products
              </Link>
            </div>

          </div>
        ) : (

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

            {wishlist.map((item) => {
              const hasPrice = item.minPrice != null;

              const hasPriceRange =
                hasPrice &&
                item.maxPrice != null &&
                item.maxPrice > item.minPrice;

              const isRemovingThisItem =
                isRemoving &&
                removingProductId === item.productId;

              return (
                <article
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
                >

                  {/* Product image */}
                  <div className="relative flex aspect-[4/3] items-center justify-center bg-slate-50 p-6">

                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.productName}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <ImageOff
                        size={48}
                        className="text-slate-300"
                      />
                    )}

                  </div>


                  {/* Product details */}
                  <div className="flex flex-1 flex-col p-5">

                    <p className="text-xs text-slate-500">
                      {item.brandName || "Brand unavailable"}
                      {item.categoryName
                        ? ` · ${item.categoryName}`
                        : ""}
                    </p>

                    <h2 className="mt-2 line-clamp-2 min-h-12 font-semibold text-slate-900">
                      {item.productName}
                    </h2>


                    {/* Price */}
                    <div className="mt-3">

                      {hasPriceRange && (
                        <p className="text-xs text-slate-500">
                          Starting from
                        </p>
                      )}

                      <p className="text-lg font-bold text-blue-600">
                        {hasPrice
                          ? formatCurrency(item.minPrice)
                          : "Price unavailable"}
                      </p>

                    </div>


                    {/* Availability */}
                    <div className="mt-3 flex items-center gap-2">

                      {!item.isAvailable ? (
                        <span className="text-xs font-medium text-red-500">
                          Product unavailable
                        </span>
                      ) : item.inStock ? (
                        <>
                          <CircleCheck
                            size={16}
                            className="text-green-600"
                          />

                          <span className="text-xs font-medium text-green-600">
                            In Stock
                          </span>
                        </>
                      ) : (
                        <>
                          <CircleX
                            size={16}
                            className="text-red-500"
                          />

                          <span className="text-xs font-medium text-red-500">
                            Out of Stock
                          </span>
                        </>
                      )}

                    </div>


                    {/* Actions */}
                    <div className="mt-auto flex gap-3 pt-5">

                      {item.isAvailable && item.slug ? (
                        <Link
                          to={`/products/${encodeURIComponent(item.slug)}`}
                          className="flex flex-1 items-center justify-center rounded-lg bg-blue-600 px-3 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                        >
                          View Product
                        </Link>
                      ) : (
                        <div className="flex flex-1 items-center justify-center rounded-lg bg-slate-100 px-3 py-3 text-xs font-medium text-slate-500">
                          No longer available
                        </div>
                      )}

                      <button
                        type="button"
                        aria-label={`Remove ${item.productName} from wishlist`}
                        disabled={isRemoving || isClearing}
                        onClick={() => removeItem(item.productId)}
                        className="flex w-12 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-red-200 text-red-500 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isRemovingThisItem ? (
                          <LoaderCircle
                            size={19}
                            className="animate-spin"
                          />
                        ) : (
                          <Trash2 size={19} />
                        )}
                      </button>

                    </div>

                  </div>

                </article>
              );
            })}

          </div>
        )}

      </section>

    </div>
  );
}

export default Wishlist;
