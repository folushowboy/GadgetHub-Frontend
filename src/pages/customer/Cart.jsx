import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  ArrowLeft,
  ChevronRight,
  ShoppingCart,
  Trash2,
  LoaderCircle,
  LogIn,
  RefreshCw,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../hooks/useAuth";

import {
  useCart,
  useUpdateCartItem,
  useRemoveCartItem,
  useClearCart,
  useIsCartUpdating,
} from "../../hooks/useCart";

import CartItem from "../../components/customer/cart/CartItem";

import CartSummary from "../../components/customer/cart/CartSummary";

import EmptyCart from "../../components/customer/cart/EmptyCart";

import CartSkeleton from "../../components/customer/cart/CartSkeleton";

import ErrorState from "../../components/common/ErrorState";


function Cart() {
  const navigate = useNavigate();

  const location = useLocation();

  const {
    isAuthenticated,
    isCustomer,
  } = useAuth();


  // Retrieve the customer's cart
  const {
    data: cart,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useCart();


  // Cart mutations
  const updateCartMutation = useUpdateCartItem();

  const removeCartMutation = useRemoveCartItem();

  const clearCartMutation = useClearCart();

  const isCartUpdating = useIsCartUpdating();


  // Update an item's quantity
  function handleUpdateQuantity(
    productVariantId,
    quantity
  ) {
    if (isCartUpdating) return;

    if (!cart?.version) {
      toast.error(
        "Unable to retrieve the cart version."
      );

      refetch();

      return;
    }

    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 100
    ) {
      return;
    }

    updateCartMutation.mutate({
      productVariantId,
      quantity,
      expectedCartVersion: cart.version,
    });
  }


  // Remove a product variant
  function handleRemoveItem(productVariantId) {
    if (isCartUpdating) return;

    removeCartMutation.mutate(
      productVariantId
    );
  }


  // Clear the entire cart
  function handleClearCart() {
    if (isCartUpdating) return;

    const confirmed = window.confirm(
      "Are you sure you want to remove all items from your cart?"
    );

    if (!confirmed) return;

    clearCartMutation.mutate();
  }


  // Proceed to checkout
  function handleCheckout() {
    if (
      !cart?.canCheckout ||
      isCartUpdating
    ) {
      return;
    }

    navigate("/checkout");
  }


  // Guest cart
  if (!isAuthenticated) {
    return (
      <section className="min-h-screen bg-slate-50">

        <div className="mx-auto max-w-7xl px-4 py-16">

          <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white px-6 py-20 text-center">

            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-50">

              <ShoppingCart
                size={44}
                strokeWidth={1.5}
                className="text-blue-600"
              />

            </div>


            <h1 className="mt-6 text-2xl font-bold text-slate-900">
              Your Shopping Cart
            </h1>


            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-500">
              Sign in to your account to view
              and manage your shopping cart.
            </p>


            <Link
              to="/login"
              state={{ from: location }}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <LogIn size={18} />

              Sign In

            </Link>


            <Link
              to="/shop"
              className="mt-4 text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              Continue Shopping
            </Link>

          </div>

        </div>

      </section>
    );
  }


  // Administrators cannot access customer carts
  if (!isCustomer) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-16">

        <ErrorState
          message="Shopping carts are only available to customer accounts."
        />

        <div className="mt-6 flex justify-center">

          <Link
            to="/admin"
            className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Return to Dashboard
          </Link>

        </div>

      </section>
    );
  }


  return (
    <section className="min-h-screen bg-slate-50">

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">

        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex items-center gap-2 text-sm text-slate-500"
        >

          <Link
            to="/"
            className="hover:text-blue-600"
          >
            Home
          </Link>

          <ChevronRight size={15} />

          <span className="font-medium text-slate-900">
            Shopping Cart
          </span>

        </nav>


        {/* Page heading */}
        <div className="mb-8">

          <h1 className="text-3xl font-bold text-slate-900">
            Shopping Cart
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            View and manage your selected products.
          </p>

        </div>


        {/* Loading state */}
        {isPending ? (
          <CartSkeleton />

        ) : isError || !cart ? (
          <ErrorState
            message="Unable to load your shopping cart."
            onRetry={() => refetch()}
          />

        ) : cart.items.length === 0 ? (
          <EmptyCart />

        ) : (

          <>

            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">

              {/* Cart items */}
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">

                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-4 sm:p-6">

                  <div>

                    <h2 className="font-semibold text-slate-900">
                      Cart Items ({cart.totalItems})
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                      {cart.totalQuantity}{" "}
                      {cart.totalQuantity === 1
                        ? "unit"
                        : "units"}{" "}
                      in your cart
                    </p>

                  </div>


                  <div className="flex items-center gap-4">

                    {/* Refresh cart */}
                    <button
                      type="button"
                      disabled={
                        isFetching ||
                        isCartUpdating
                      }
                      onClick={() => refetch()}
                      aria-label="Refresh cart"
                      className="cursor-pointer text-slate-500 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >

                      <RefreshCw
                        size={18}
                        className={
                          isFetching
                            ? "animate-spin"
                            : ""
                        }
                      />

                    </button>


                    {/* Clear cart */}
                    <button
                      type="button"
                      disabled={isCartUpdating}
                      onClick={handleClearCart}
                      className="flex cursor-pointer items-center gap-2 text-xs font-medium text-red-600 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                    >

                      {clearCartMutation.isPending ? (
                        <LoaderCircle
                          size={17}
                          className="animate-spin"
                        />
                      ) : (
                        <Trash2 size={17} />
                      )}

                      Clear Cart

                    </button>

                  </div>

                </div>


                {/* Cart item list */}
                <div className="divide-y divide-slate-200">

                  {cart.items.map((item) => (
                    <CartItem
                      key={item.id}
                      item={item}
                      onUpdateQuantity={
                        handleUpdateQuantity
                      }
                      onRemove={handleRemoveItem}
                      disabled={isCartUpdating}
                      isUpdating={
                        updateCartMutation.isPending &&
                        updateCartMutation.variables
                          ?.productVariantId ===
                          item.productVariantId
                      }
                      isRemoving={
                        removeCartMutation.isPending &&
                        removeCartMutation.variables ===
                          item.productVariantId
                      }
                    />
                  ))}

                </div>

              </div>


              {/* Order summary */}
              <CartSummary
                cart={cart}
                onCheckout={handleCheckout}
                disabled={
                  isCartUpdating ||
                  isFetching
                }
              />

            </div>


            {/* Continue shopping */}
            <Link
              to="/shop"
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              <ArrowLeft size={18} />

              Continue Shopping

            </Link>

          </>

        )}

      </div>

    </section>
  );
}

export default Cart;