
import { useState, useEffect } from "react";

import {
  Link,
  useParams,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";
import { useAddToCart } from "../../hooks/useCart";

import {
  useWishlist,
  useAddToWishlist,
  useRemoveFromWishlist,
} from "../../hooks/useWishlist";

import {
  ChevronRight,
  Truck,
  ShieldCheck,
  PackageCheck,
} from "lucide-react";

import toast from "react-hot-toast";

import { useProductBySlug } from "../../hooks/useCatalogue";

import {
  getDefaultVariant,
} from "../../utils/productUtils";

import { formatCurrency } from "../../utils/formatCurrency";

import ProductGallery from "../../components/customer/product/ProductGallery";
import ProductInformation from "../../components/customer/product/ProductInformation";
import VariantSelector from "../../components/customer/product/VariantSelector";
import QuantitySelector from "../../components/customer/product/QuantitySelector";
import PurchaseActions from "../../components/customer/product/PurchaseActions";
import ProductSpecifications from "../../components/customer/product/ProductSpecifications";
import RelatedProducts from "../../components/customer/product/RelatedProducts";

import LoadingSpinner from "../../components/common/LoadingSpinner";
import ErrorState from "../../components/common/ErrorState";
import EmptyState from "../../components/common/EmptyState";


function ProductDetailsContent({ product }) {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    isAuthenticated,
    isCustomer,
  } = useAuth();

  const {
    mutate: addItemToCart,
    isPending: isAddingToCart,
  } = useAddToCart();

  const {
    data: wishlist = [],
  } = useWishlist();

  const {
    mutate: addItemToWishlist,
    isPending: isAddingToWishlist,
  } = useAddToWishlist();

  const {
    mutate: removeItemFromWishlist,
    isPending: isRemovingFromWishlist,
  } = useRemoveFromWishlist();

  const isInWishlist = wishlist.some(
    (item) => item.productId === product.id
  );

  const isUpdatingWishlist =
    isAddingToWishlist || isRemovingFromWishlist;


  const variants = product.variants ?? [];

  const defaultVariant = getDefaultVariant(variants);

  const [selectedVariantId, setSelectedVariantId] =
    useState(defaultVariant?.id ?? null);

  const [quantity, setQuantity] = useState(1);


  // Retrieve the selected active variant
  const selectedVariant =
    variants.find(
      (variant) =>
        variant.id === selectedVariantId &&
        variant.isActive
    ) ?? defaultVariant;


  // Determine whether the selected variant is available
  const isAvailable = Boolean(
    selectedVariant?.isActive &&
    selectedVariant?.inStock &&
    selectedVariant.stockQuantity > 0 &&
    selectedVariant.price > 0
  );


  // Backend allows a maximum of 100 units per cart item
  const maxQuantity = isAvailable
    ? Math.min(selectedVariant.stockQuantity, 100)
    : 0;


  // Protect against stock changes after a refetch
  const effectiveQuantity = Math.min(
    quantity,
    Math.max(maxQuantity, 1)
  );

  const canPurchase =
    isAvailable &&
    effectiveQuantity >= 1 &&
    effectiveQuantity <= maxQuantity;

  const subtotal = canPurchase
    ? selectedVariant.price * effectiveQuantity
    : 0;


  // Handle variant selection
  function handleVariantChange(variantId) {
    setSelectedVariantId(variantId);
    setQuantity(1);
  }


  // Handle quantity changes
  function handleQuantityChange(newQuantity) {
    if (
      !Number.isInteger(newQuantity) ||
      newQuantity < 1 ||
      newQuantity > maxQuantity
    ) {
      return;
    }

    setQuantity(newQuantity);
  }


  // Add the selected product variant to the cart
  function handleAddToCart() {
    if (!canPurchase) {
      toast.error(
        "This configuration is unavailable."
      );

      return;
    }

    if (!isAuthenticated) {
      toast.error(
        "Please log in to add items to your cart."
      );

      navigate("/login", {
        state: {
          from: location,
        },
      });

      return;
    }

    if (!isCustomer) {
      toast.error(
        "Only customers can add items to the cart."
      );

      return;
    }

    if (isAddingToCart) return;

    addItemToCart({
      productVariantId: selectedVariant.id,
      quantity: effectiveQuantity,
    });
  }


  // Add or remove the product from the wishlist
  function handleToggleWishlist() {
    if (!isAuthenticated) {
      toast.error(
        "Please log in to use your wishlist."
      );

      navigate("/login", {
        state: {
          from: location,
        },
      });

      return;
    }

    if (!isCustomer) {
      toast.error(
        "Only customers can use the wishlist."
      );

      return;
    }

    if (isUpdatingWishlist) return;

    if (isInWishlist) {
      removeItemFromWishlist(product.id);
    } else {
      addItemToWishlist(product.id);
    }
  }


  return (
    <div className="min-h-screen bg-slate-50">

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">

        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 text-sm text-slate-500"
        >

          <Link
            to="/"
            className="hover:text-blue-600"
          >
            Home
          </Link>

          <ChevronRight size={15} />

          <Link
            to="/shop"
            className="hover:text-blue-600"
          >
            Shop
          </Link>

          <ChevronRight size={15} />

          <span className="font-medium text-slate-900">
            {product.name}
          </span>

        </nav>


        {/* Product details layout */}
        <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">

          {/* Left side: product images */}
          <ProductGallery
            images={product.images ?? []}
            productName={product.name}
          />


          {/* Right side: product information */}
          <div className="min-w-0 space-y-6">

            <ProductInformation
              product={product}
              selectedVariant={selectedVariant}
            />

            <div className="border-t border-slate-200" />


            {/* Product configurations */}
            <VariantSelector
              variants={variants}
              selectedVariantId={selectedVariant?.id}
              onVariantChange={handleVariantChange}
            />


            {/* Quantity and subtotal */}
            <div className="flex flex-wrap items-end justify-between gap-4">

              <QuantitySelector
                quantity={effectiveQuantity}
                maxQuantity={maxQuantity}
                onQuantityChange={handleQuantityChange}
                disabled={!isAvailable}
              />

              {canPurchase && (
                <div className="text-right">

                  <p className="text-sm text-slate-500">
                    Subtotal
                  </p>

                  <p className="mt-1 text-xl font-bold text-slate-900">
                    {formatCurrency(subtotal)}
                  </p>

                </div>
              )}

            </div>


            {/* Purchase buttons */}
            <PurchaseActions
              canPurchase={canPurchase}
              onAddToCart={handleAddToCart}
              onToggleWishlist={handleToggleWishlist}
              isInWishlist={isInWishlist}
              isAddingToCart={isAddingToCart}
              isUpdatingWishlist={isUpdatingWishlist}
            />

            <p className="text-xs text-slate-500">
              Delivery charges are calculated during checkout.
            </p>


            {/* Shopping benefits */}
            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">

              <div className="flex items-center gap-3">

                <Truck
                  size={22}
                  className="shrink-0 text-blue-600"
                />

                <div>

                  <p className="text-sm font-semibold text-slate-900">
                    Convenient Delivery
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Delivery information provided at checkout.
                  </p>

                </div>

              </div>


              <div className="flex items-center gap-3">

                <ShieldCheck
                  size={22}
                  className="shrink-0 text-blue-600"
                />

                <div>

                  <p className="text-sm font-semibold text-slate-900">
                    Secure Payments
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Payments powered by Paystack.
                  </p>

                </div>

              </div>


              <div className="flex items-center gap-3">

                <PackageCheck
                  size={22}
                  className="shrink-0 text-blue-600"
                />

                <div>

                  <p className="text-sm font-semibold text-slate-900">
                    Product Availability
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Stock is confirmed during checkout.
                  </p>

                </div>

              </div>

            </div>

          </div>

        </div>


        {/* Description and specifications */}
        <div className="mt-12">

          <ProductSpecifications
            description={product.description}
            specifications={
              product.specifications ?? []
            }
          />

        </div>


        {/* Related products */}
        <div className="mt-12">

          <RelatedProducts
            productId={product.id}
            categoryId={product.categoryId}
          />

        </div>

      </div>

    </div>
  );
}


function ProductDetails() {
  const { slug } = useParams();

  const {
    data: product,
    isPending,
    isError,
    error,
    refetch,
  } = useProductBySlug(slug);


  // Scroll to the top when navigating to another product
  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  }, [slug]);


  if (isPending) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16">

        <LoadingSpinner
          message="Loading product details..."
        />

      </div>
    );
  }


  if (isError) {
    const isNotFound =
      error?.response?.status === 404;

    return (
      <div className="mx-auto max-w-7xl px-4 py-16">

        {isNotFound ? (
          <>
            <EmptyState
              title="Product not found"
              message="This product may no longer be available."
            />

            <div className="flex justify-center">

              <Link
                to="/shop"
                className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Continue Shopping
              </Link>

            </div>
          </>
        ) : (
          <ErrorState
            message="Unable to load product details."
            onRetry={() => refetch()}
          />
        )}

      </div>
    );
  }


  if (!product) {
    return (
      <EmptyState
        title="Product unavailable"
        message="Unable to retrieve this product."
      />
    );
  }


  return (
    <ProductDetailsContent
      key={product.id}
      product={product}
    />
  );
}

export default ProductDetails;
