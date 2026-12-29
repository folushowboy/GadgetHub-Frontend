import {
    useState,
    useRef,
} from "react";

import {
    Link,
    useNavigate,
} from "react-router-dom";

import {
    ArrowLeft,
    ShoppingCart,
    AlertCircle,
    LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../hooks/useAuth";

import { useCart } from "../../hooks/useCart";

import {
    useDeliveryAddresses,
    useIsAddressUpdating,
} from "../../hooks/useDeliveryAddresses";

import {
    useCheckoutPreview,
    useCheckout,
} from "../../hooks/useOrders";

import {
    getCheckoutAttempt,
    getOrCreateCheckoutAttempt,
    clearCheckoutAttempt,
} from "../../utils/checkoutStorage";

import {
    getAccessToken,
} from "../../utils/authStorage";

import {
    getApiErrorMessage,
} from "../../utils/apiError";

import AddressList from "../../components/customer/address/AddressList";

import CheckoutSteps from "../../components/customer/checkout/CheckoutSteps";

import CheckoutSummary from "../../components/customer/checkout/CheckoutSummary";

import PaymentMethod from "../../components/customer/checkout/PaymentMethod";


function Checkout() {
    const navigate = useNavigate();

    const { user } = useAuth();

    const userId = user?.userId;


    const [selectedAddressId, setSelectedAddressId] =
        useState(null);

    const [pendingAttempt, setPendingAttempt] =
        useState(() => getCheckoutAttempt(userId));

    const submittingRef = useRef(false);


    // Retrieve cart
    const cartQuery = useCart();

    const cart = cartQuery.data;


    // Retrieve saved delivery addresses
    const addressQuery = useDeliveryAddresses();

    const addresses = addressQuery.data ?? [];

    const isAddressUpdating =
        useIsAddressUpdating();


    // Use selected address or default address
    const selectedAddress =
        addresses.find(
            (address) =>
                address.id === selectedAddressId
        ) ||

        addresses.find(
            (address) => address.isDefault
        ) ||

        addresses[0] ||

        null;


    const effectiveAddressId =
        selectedAddress?.id ?? null;


    // Retrieve checkout preview
    const previewQuery = useCheckoutPreview({
        deliveryAddressId: effectiveAddressId,

        cartVersion: cart?.version,

        addressSnapshot: selectedAddress,

        enabled: Boolean(
            cart?.canCheckout &&
            !cartQuery.isFetching &&
            !cartQuery.isError &&
            !addressQuery.isFetching &&
            !addressQuery.isError &&
            !isAddressUpdating &&
            !pendingAttempt
        ),
    });


    const preview = previewQuery.data;


    // Order creation mutation
    const checkoutMutation = useCheckout();

    const isPlacingOrder =
        checkoutMutation.isPending;


    const canPlaceOrder = Boolean(
        cart?.canCheckout &&
        preview &&
        effectiveAddressId &&
        preview.cartVersion === cart.version &&
        preview.deliveryAddress?.id ===
        effectiveAddressId &&
        !cartQuery.isFetching &&
        !cartQuery.isError &&
        !addressQuery.isFetching &&
        !addressQuery.isError &&
        !previewQuery.isFetching &&
        !previewQuery.isError &&
        !isAddressUpdating &&
        !isPlacingOrder &&
        !pendingAttempt
    );


    // Refresh checkout information
    async function handleRefreshCheckout() {
        await Promise.all([
            cartQuery.refetch(),
            addressQuery.refetch(),
        ]);

        // Changed cart or address data will generate
        // a new checkout preview query key.
        await previewQuery.refetch();
    }


    // Check whether the cart version has changed
    function isCartVersionConflict(error) {
        return (
            error?.response?.status === 409 &&
            error?.response?.data?.message ===
            "Your cart has changed. Refresh your cart and try again."
        );
    }


    // Submit or retry an existing checkout attempt
    async function submitCheckout(attempt) {
        if (submittingRef.current) return;

        submittingRef.current = true;

        const sessionToken = getAccessToken();

        try {
            const response =
                await checkoutMutation.mutateAsync(
                    attempt
                );

            if (
                !sessionToken ||
                sessionToken !== getAccessToken()
            ) {
                return;
            }

            const order = response?.data;

            if (!order?.orderId) {
                toast.error(
                    "The order response could not be confirmed. Retry the existing checkout request."
                );

                return;
            }

            clearCheckoutAttempt(userId);

            setPendingAttempt(null);

            navigate(
                `/orders/${order.orderId}`,
                { replace: true }
            );

        } catch (error) {

            if (
                !sessionToken ||
                sessionToken !== getAccessToken()
            ) {
                return;
            }

            // Handle outdated cart version
            if (isCartVersionConflict(error)) {

                // Remove the rejected checkout attempt
                clearCheckoutAttempt(userId);

                try {
                    // Retrieve the latest cart and addresses
                    await Promise.all([
                        cartQuery.refetch(),
                        addressQuery.refetch(),
                    ]);

                } finally {

                    // Re-enable checkout preview
                    if (sessionToken === getAccessToken()) {
                        setPendingAttempt(null);
                    }
                }

                return;
            }

            // Preserve the original checkout request
            // for uncertain errors, such as network
            // failures or request timeouts.
            // The backend may already have created the order.
            // The mutation hook displays the API error.

        } finally {
            submittingRef.current = false;
        }
    }


    // Place a new order
    async function handlePlaceOrder() {
        if (
            !canPlaceOrder ||
            submittingRef.current
        ) {
            return;
        }

        try {
            const attempt =
                getOrCreateCheckoutAttempt(
                    userId,
                    {
                        deliveryAddressId:
                            effectiveAddressId,

                        expectedCartVersion:
                            preview.cartVersion,

                        expectedTotalAmount:
                            preview.totalAmount,
                    }
                );

            setPendingAttempt(attempt);

            await submitCheckout(attempt);

        } catch {
            toast.error(
                "Unable to prepare checkout. Please check your existing checkout attempt."
            );
        }
    }


    // Retry the exact same checkout request
    function handleRetryCheckout() {
        if (!pendingAttempt) return;

        submitCheckout(pendingAttempt);
    }


    // Loading state
    if (cartQuery.isPending && !pendingAttempt) {
        return (
            <section className="flex min-h-[60vh] items-center justify-center">

                <LoaderCircle
                    size={36}
                    className="animate-spin text-blue-600"
                />

            </section>
        );
    }


    // Cart error state
    if (cartQuery.isError && !pendingAttempt) {
        return (
            <section className="mx-auto max-w-7xl px-4 py-16 text-center">

                <AlertCircle
                    size={40}
                    className="mx-auto text-red-500"
                />

                <p className="mt-4 text-slate-600">
                    {getApiErrorMessage(cartQuery.error)}
                </p>

                <button
                    type="button"
                    onClick={() => cartQuery.refetch()}
                    className="mt-5 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
                >
                    Try Again
                </button>

            </section>
        );
    }


    // Empty cart
    if (!cart?.items?.length && !pendingAttempt) {
        return (
            <section className="mx-auto max-w-7xl px-4 py-20 text-center">

                <ShoppingCart
                    size={52}
                    className="mx-auto text-slate-300"
                />

                <h1 className="mt-5 text-2xl font-bold text-slate-900">
                    Your cart is empty
                </h1>

                <p className="mt-2 text-slate-500">
                    Add products before proceeding
                    to checkout.
                </p>

                <Link
                    to="/shop"
                    className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white"
                >
                    Continue Shopping
                </Link>

            </section>
        );
    }


    // Cart contains unavailable products
    if (!cart?.canCheckout && !pendingAttempt) {
        return (
            <section className="mx-auto max-w-7xl px-4 py-20 text-center">

                <AlertCircle
                    size={44}
                    className="mx-auto text-amber-500"
                />

                <h1 className="mt-5 text-2xl font-bold text-slate-900">
                    Your cart requires attention
                </h1>

                <p className="mt-2 text-slate-500">
                    Review unavailable products or
                    quantities before checking out.
                </p>

                <Link
                    to="/cart"
                    className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white"
                >
                    Return to Cart
                </Link>

            </section>
        );
    }


    return (
        <section className="min-h-[60vh] bg-slate-50">

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">

                <Link
                    to="/cart"
                    className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
                >

                    <ArrowLeft size={17} />

                    Back to Cart

                </Link>


                <div className="mb-8">

                    <h1 className="text-3xl font-bold text-slate-900">
                        Checkout
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Review your delivery details and
                        complete your order.
                    </p>

                </div>


                <CheckoutSteps currentStep={2} />


                {/* Unresolved checkout attempt */}
                {pendingAttempt && (
                    <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-5">

                        <h2 className="font-semibold text-amber-900">

                            {isPlacingOrder
                                ? "Processing your order"
                                : "Previous checkout requires confirmation"}

                        </h2>

                        <p className="mt-2 text-sm leading-relaxed text-amber-800">
                            We need to confirm the outcome of
                            your existing checkout request before
                            starting another order.
                        </p>

                        <button
                            type="button"
                            onClick={handleRetryCheckout}
                            disabled={isPlacingOrder}
                            className="mt-4 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
                        >

                            {isPlacingOrder
                                ? "Processing..."
                                : "Retry Existing Checkout"}

                        </button>

                    </div>
                )}


                <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">

                    {/* Delivery and payment information */}
                    <div className="space-y-6">

                        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">

                            <AddressList
                                selectable={true}

                                selectedAddressId={
                                    effectiveAddressId
                                }

                                onSelectAddress={
                                    setSelectedAddressId
                                }

                                disabled={
                                    isPlacingOrder ||
                                    Boolean(pendingAttempt)
                                }
                            />

                        </div>


                        <PaymentMethod />

                    </div>


                    {/* Checkout summary */}
                    <CheckoutSummary
                        preview={
                            pendingAttempt
                                ? null
                                : preview
                        }

                        isLoading={
                            !pendingAttempt &&
                            previewQuery.isPending &&
                            Boolean(effectiveAddressId) &&
                            !addressQuery.isError
                        }

                        isRefreshing={
                            previewQuery.isFetching
                        }

                        isPlacingOrder={
                            isPlacingOrder
                        }

                        errorMessage={
                            !pendingAttempt &&
                                previewQuery.isError

                                ? getApiErrorMessage(
                                    previewQuery.error,
                                    "Unable to preview checkout."
                                )

                                : null
                        }

                        onRetry={
                            handleRefreshCheckout
                        }

                        onPlaceOrder={
                            handlePlaceOrder
                        }

                        canPlaceOrder={
                            canPlaceOrder
                        }
                    />

                </div>

            </div>

        </section>
    );
}

export default Checkout;