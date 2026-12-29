
import { useState } from "react";

import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  ImageOff,
  CircleCheck,
  CircleX,
  ArrowRight,
  Heart,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

import {
  useWishlist,
  useAddToWishlist,
  useRemoveFromWishlist,
} from "../../hooks/useWishlist";

import { formatCurrency } from "../../utils/formatCurrency";

import toast from "react-hot-toast";


function ProductCard({ product }) {
  const [failedImageUrl, setFailedImageUrl] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  const {
    isAuthenticated,
    isCustomer,
  } = useAuth();

  const {
    data: wishlist = [],
  } = useWishlist();

  const {
    mutate: addItem,
    isPending: isAdding,
  } = useAddToWishlist();

  const {
    mutate: removeItem,
    isPending: isRemoving,
  } = useRemoveFromWishlist();

  const isUpdatingWishlist = isAdding || isRemoving;

  const isInWishlist = wishlist.some(
    (item) => item.productId === product.id
  );

  const productLink =
    `/products/${encodeURIComponent(product.slug)}`;

  const showImage =
    product.imageUrl &&
    failedImageUrl !== product.imageUrl;

  const hasPrice = product.minPrice != null;

  const hasPriceRange =
    hasPrice &&
    product.maxPrice != null &&
    product.maxPrice > product.minPrice;


  function handleToggleWishlist(event) {
    event.preventDefault();
    event.stopPropagation();

    if (!isAuthenticated) {
      toast.error("Please log in to use your wishlist.");

      navigate("/login", {
        state: { from: location },
      });

      return;
    }

    if (!isCustomer) {
      toast.error("Only customers can use the wishlist.");
      return;
    }

    if (isUpdatingWishlist) return;

    if (isInWishlist) {
      removeItem(product.id);
    } else {
      addItem(product.id);
    }
  }


  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-300 hover:border-blue-200 hover:shadow-lg">

      {/* Product image */}
      <div className="relative">

        <Link
          to={productLink}
          className="relative flex aspect-square items-center justify-center overflow-hidden bg-slate-50 p-5"
        >

          {product.isFeatured && (
            <span className="absolute left-3 top-3 z-10 rounded-md bg-blue-600 px-2.5 py-1 text-xs font-medium text-white">
              Featured
            </span>
          )}

          {showImage ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              loading="lazy"
              onError={() => setFailedImageUrl(product.imageUrl)}
              className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <ImageOff
              size={48}
              className="text-slate-300"
              aria-hidden="true"
            />
          )}

        </Link>


        {/* Wishlist button */}
        <button
          type="button"
          aria-label={
            isInWishlist
              ? "Remove from wishlist"
              : "Add to wishlist"
          }
          aria-pressed={isInWishlist}
          disabled={isUpdatingWishlist}
          onClick={handleToggleWishlist}
          className={`absolute right-3 top-3 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border bg-white shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
            isInWishlist
              ? "border-red-200 text-red-500"
              : "border-slate-200 text-slate-600 hover:border-red-300 hover:text-red-500"
          }`}
        >
          {isUpdatingWishlist ? (
            <LoaderCircle
              size={19}
              className="animate-spin"
            />
          ) : (
            <Heart
              size={19}
              fill={isInWishlist ? "currentColor" : "none"}
            />
          )}
        </button>

      </div>


      {/* Product information */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">

        <p className="text-xs text-slate-500">
          {product.brandName} · {product.categoryName}
        </p>

        <Link
          to={productLink}
          className="mt-2"
        >
          <h3 className="line-clamp-2 min-h-12 text-base font-semibold text-slate-900 transition-colors hover:text-blue-600">
            {product.name}
          </h3>
        </Link>


        {/* Price */}
        <div className="mt-3">

          {hasPriceRange && (
            <p className="text-xs text-slate-500">
              Starting from
            </p>
          )}

          <p className="text-lg font-bold text-blue-600 sm:text-xl">
            {hasPrice
              ? formatCurrency(product.minPrice)
              : "Price unavailable"}
          </p>

        </div>


        {/* Stock availability */}
        <div className="mt-3 flex items-center gap-1.5">

          {product.inStock ? (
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


        {/* Product details button */}
        <div className="mt-auto pt-5">

          <Link
            to={productLink}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            View Product
            <ArrowRight size={16} />
          </Link>

        </div>

      </div>

    </article>
  );
}

export default ProductCard;
