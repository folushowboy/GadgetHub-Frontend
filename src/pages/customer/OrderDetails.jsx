
import { useState, useRef } from "react";
import { Link, useParams } from "react-router-dom";

import {
    Package,
    LoaderCircle,
    AlertCircle,
    MapPin,
    XCircle,
    RefreshCw,
    ArrowLeft,
} from "lucide-react";

// Hooks
import {
    useCustomerOrderById,
    useCancelCustomerOrder,
} from "../../hooks/useOrders";

// Utilities
import { getApiErrorMessage } from "../../utils/apiError";
import { getOrderStatus } from "../../utils/paymentUtils";
import { formatOrderAmount } from "../../utils/orderUtils";

// Components
import CheckoutSteps from "../../components/customer/checkout/CheckoutSteps";
import PaymentActions from "../../components/customer/payment/PaymentActions";
import OrderStatusBadge from "../../components/customer/orders/OrderStatusBadge";
import OrderTimeline from "../../components/customer/orders/OrderTimeline";
import OrderTracking from "../../components/customer/orders/OrderTracking";
import CancelOrderModal from "../../components/customer/orders/CancelOrderModal";
import PaymentHistory from "../../components/customer/payment/PaymentHistory";

function OrderDetails() {
    const { orderId } = useParams();

    const [showCancelModal, setShowCancelModal] = useState(false);

    const cancellationLock = useRef(false);

    // Order query
    const {
        data: order,
        isPending,
        isFetching,
        isError,
        error,
        refetch,
    } = useCustomerOrderById(orderId);

    // Cancellation mutation
    const cancelMutation = useCancelCustomerOrder();

    const isCancelling = cancelMutation.isPending;

    // Currency formatting
    function formatAmount(amount) {
        return formatOrderAmount(
            amount,
            order?.currency || "NGN"
        );
    }

    // Cancel order
    async function handleCancelOrder() {
        if (
            !order?.canCancel ||
            isFetching ||
            isCancelling ||
            cancellationLock.current
        ) {
            return;
        }

        cancellationLock.current = true;

        try {
            await cancelMutation.mutateAsync(order.orderId);

            setShowCancelModal(false);
        } catch {
            // The mutation hook displays the error message.
        } finally {
            cancellationLock.current = false;
        }
    }

    // Loading state
    if (isPending) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <LoaderCircle
                    size={36}
                    className="animate-spin text-blue-600"
                />
            </div>
        );
    }

    // Error state
    if (isError || !order) {
        return (
            <section className="mx-auto max-w-7xl px-4 py-16 text-center">
                <AlertCircle
                    size={40}
                    className="mx-auto text-red-500"
                />

                <p className="mt-4 text-slate-600">
                    {getApiErrorMessage(
                        error,
                        "Unable to retrieve order details."
                    )}
                </p>

                <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <button
                        type="button"
                        onClick={() => refetch()}
                        disabled={isFetching}
                        className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        Try Again
                    </button>

                    <Link
                        to="/orders"
                        className="rounded-lg border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        Back to my orders
                    </Link>
                </div>
            </section>
        );
    }

    const orderStatus = getOrderStatus(order.status);

    const showCheckoutSteps =
        order.canPay && orderStatus === "Placed";

    return (
        <section className="min-h-[60vh] bg-slate-50">
            <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">

                {/* Navigation */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <Link
                        to="/orders"
                        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
                    >
                        <ArrowLeft size={17} />
                        Back to my orders
                    </Link>

                    <button
                        type="button"
                        onClick={() => refetch()}
                        disabled={isFetching || isCancelling}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={isFetching ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>

                {/* Checkout Progress */}
                {showCheckoutSteps && (
                    <CheckoutSteps currentStep={3} />
                )}

                {/* Order Header */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center sm:p-8">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                        <Package size={32} />
                    </div>

                    <h1 className="mt-5 text-2xl font-bold text-slate-900">
                        Order Details
                    </h1>

                    <p className="mt-2 break-all text-sm text-slate-500">
                        Order #{order.orderNumber}
                    </p>

                    <div className="mt-4 flex justify-center">
                        <OrderStatusBadge status={order.status} />
                    </div>

                    <p className="mt-5 text-sm text-slate-500">
                        Total amount
                    </p>

                    <p className="mt-1 text-3xl font-bold text-slate-900">
                        {formatAmount(order.totalAmount)}
                    </p>
                </div>

                {/* Payment Information */}
                <div className="mt-6">
                    <PaymentActions
                        key={order.orderId}
                        order={order}
                        disabled={isCancelling || showCancelModal}
                    />
                </div>

                {/* Payment Transaction History */}
                <div className="mt-6">
                    <PaymentHistory orderId={order.orderId} />
                </div>

                {/* Order Timeline */}
                <div className="mt-6">
                    <OrderTimeline order={order} />
                </div>

                {/* Delivery Tracking Number */}
                {order.trackingNumber && (
                    <div className="mt-6">
                        <OrderTracking
                            trackingNumber={order.trackingNumber}
                        />
                    </div>
                )}

                {/* Order Items */}
                <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
                    <div className="flex items-center gap-2">
                        <Package
                            size={20}
                            className="text-blue-600"
                        />

                        <h2 className="text-lg font-bold text-slate-900">
                            Order Items
                        </h2>
                    </div>

                    <div className="mt-5 divide-y divide-slate-100">
                        {order.items.map((item) => (
                            <div
                                key={item.id}
                                className="flex flex-wrap items-center gap-4 py-4 sm:flex-nowrap"
                            >
                                {/* Product Image */}
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-50">
                                    {item.imageUrl ? (
                                        <img
                                            src={item.imageUrl}
                                            alt={item.productName}
                                            loading="lazy"
                                            className="h-full w-full object-contain"
                                        />
                                    ) : (
                                        <Package
                                            size={24}
                                            className="text-slate-400"
                                        />
                                    )}
                                </div>

                                {/* Product Information */}
                                <div className="min-w-0 flex-1">
                                    <h3 className="break-words font-semibold text-slate-900">
                                        {item.productName}
                                    </h3>

                                    <p className="mt-1 text-sm text-slate-500">
                                        {item.variantName}
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                        Quantity: {item.quantity}
                                    </p>
                                </div>

                                {/* Item Subtotal */}
                                <p className="shrink-0 text-sm font-semibold text-slate-900">
                                    {formatAmount(item.subTotal)}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Order Summary */}
                <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
                    <h2 className="text-lg font-bold text-slate-900">
                        Order Summary
                    </h2>

                    <div className="mt-5 space-y-4 text-sm">
                        <div className="flex items-center justify-between gap-4">
                            <span className="text-slate-500">
                                Subtotal
                            </span>

                            <span className="font-medium text-slate-900">
                                {formatAmount(order.subTotal)}
                            </span>
                        </div>

                        <div className="flex items-center justify-between gap-4">
                            <span className="text-slate-500">
                                Delivery fee
                            </span>

                            <span className="font-medium text-slate-900">
                                {formatAmount(order.deliveryFee)}
                            </span>
                        </div>

                        {order.discountAmount > 0 && (
                            <div className="flex items-center justify-between gap-4">
                                <span className="text-slate-500">
                                    Discount
                                </span>

                                <span className="font-medium text-green-600">
                                    -{formatAmount(order.discountAmount)}
                                </span>
                            </div>
                        )}

                        <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-4">
                            <span className="font-bold text-slate-900">
                                Total
                            </span>

                            <span className="text-xl font-bold text-slate-900">
                                {formatAmount(order.totalAmount)}
                            </span>
                        </div>
                    </div>
                </section>

                {/* Delivery Information */}
                <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
                    <div className="flex items-center gap-2">
                        <MapPin
                            size={20}
                            className="text-blue-600"
                        />

                        <h2 className="text-lg font-bold text-slate-900">
                            Delivery Information
                        </h2>
                    </div>

                    <div className="mt-4 space-y-2 text-sm text-slate-600">
                        <p className="font-semibold text-slate-900">
                            {order.customerName}
                        </p>

                        <p>{order.phoneNumber}</p>

                        <p>
                            {[
                                order.address,
                                order.city,
                                order.state,
                                order.postalCode,
                                order.country,
                            ]
                                .filter(Boolean)
                                .join(", ")}
                        </p>

                        {order.deliveryInstructions && (
                            <div className="mt-3 rounded-lg bg-slate-50 p-3">
                                <p className="font-medium text-slate-700">
                                    Delivery instructions
                                </p>

                                <p className="mt-1">
                                    {order.deliveryInstructions}
                                </p>
                            </div>
                        )}
                    </div>
                </section>

                {/* Order Cancellation */}
                {order.canCancel && (
                    <section className="mt-6 rounded-2xl border border-red-100 bg-white p-6">
                        <h2 className="font-semibold text-slate-900">
                            Order cancellation
                        </h2>

                        <p className="mt-2 text-sm text-slate-500">
                            If you no longer need this order,
                            you can request cancellation.
                        </p>

                        <button
                            type="button"
                            onClick={() => setShowCancelModal(true)}
                            disabled={isCancelling || isFetching}
                            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                            <XCircle size={17} />
                            Cancel order
                        </button>
                    </section>
                )}

                {/* Continue Shopping */}
                <div className="mt-6">
                    <Link
                        to="/shop"
                        className="inline-block rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                    >
                        Continue Shopping
                    </Link>
                </div>

                {/* Cancellation Confirmation Modal */}
                {showCancelModal && (
                    <CancelOrderModal
                        key={order.orderId}
                        orderNumber={order.orderNumber}
                        isCancelling={isCancelling}
                        onClose={() => setShowCancelModal(false)}
                        onConfirm={handleCancelOrder}
                    />
                )}
            </div>
        </section>
    );
}

export default OrderDetails;
