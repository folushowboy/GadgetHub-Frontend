
import { useMemo, useState } from "react";

import {
    Search,
    RefreshCw,
    Eye,
    ChevronLeft,
    ChevronRight,
    Package,
    X,
    LoaderCircle,
    MapPin,
    User,
    CreditCard,
    Truck,
    CalendarDays,
    AlertCircle,
    CheckCircle2,
} from "lucide-react";

import {
    useAdminOrders,
    useAdminOrderById,
    useUpdateAdminOrderStatus,
    useCancelAdminOrder,

} from "../../hooks/admin/useAdminOrders.js";

const PAGE_SIZE = 10;

const ORDER_STATUSES = [
    { value: "", label: "All order statuses" },
    { value: "0", label: "Placed" },
    { value: "1", label: "Processing" },
    { value: "2", label: "Shipped" },
    { value: "3", label: "Out for delivery" },
    { value: "4", label: "Delivered" },
    { value: "5", label: "Cancelled" },
];

const PAYMENT_STATUSES = [
    { value: "", label: "All payment statuses" },
    { value: "0", label: "Pending" },
    { value: "1", label: "Paid" },
    { value: "2", label: "Failed" },
];

const STATUS_LABELS = {
    0: "Placed",
    1: "Processing",
    2: "Shipped",
    3: "Out for delivery",
    4: "Delivered",
    5: "Cancelled",
    Placed: "Placed",
    Processing: "Processing",
    Shipped: "Shipped",
    OutForDelivery: "Out for delivery",
    Delivered: "Delivered",
    Cancelled: "Cancelled",
};

const PAYMENT_LABELS = {
    0: "Pending",
    1: "Paid",
    2: "Failed",
    Pending: "Pending",
    Paid: "Paid",
    Failed: "Failed",
};

const STATUS_STYLES = {
    Placed: "bg-blue-50 text-blue-700",
    Processing: "bg-amber-50 text-amber-700",
    Shipped: "bg-purple-50 text-purple-700",
    "Out for delivery": "bg-indigo-50 text-indigo-700",
    Delivered: "bg-green-50 text-green-700",
    Cancelled: "bg-red-50 text-red-700",
};

const PAYMENT_STYLES = {
    Pending: "bg-amber-50 text-amber-700",
    Paid: "bg-green-50 text-green-700",
    Failed: "bg-red-50 text-red-700",
};

const STATUS_NEXT_STEP = {
    0: { value: 1, label: "Processing" },
    1: { value: 2, label: "Shipped" },
    2: { value: 3, label: "Out for delivery" },
    3: { value: 4, label: "Delivered" },
};

const getStatusLabel = (status) => {
    return STATUS_LABELS[status] ?? String(status ?? "Unknown");
};

const getPaymentLabel = (status) => {
    return PAYMENT_LABELS[status] ?? String(status ?? "Unknown");
};

const getEnumNumber = (value) => {
    if (typeof value === "number") return value;

    const values = {
        Placed: 0,
        Processing: 1,
        Shipped: 2,
        OutForDelivery: 3,
        Delivered: 4,
        Cancelled: 5,
        Pending: 0,
        Paid: 1,
        Failed: 2,
    };

    return values[value] ?? Number(value);
};

const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat("en-NG", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(date);
};

const formatAmount = (amount, currency = "NGN") => {
    return new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
    }).format(amount ?? 0);
};

const StatusBadge = ({ status }) => {
    const label = getStatusLabel(status);

    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                STATUS_STYLES[label] ?? "bg-gray-100 text-gray-700"
            }`}
        >
            {label}
        </span>
    );
};

const PaymentBadge = ({ status }) => {
    const label = getPaymentLabel(status);

    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                PAYMENT_STYLES[label] ?? "bg-gray-100 text-gray-700"
            }`}
        >
            {label}
        </span>
    );
};

const TableSkeleton = () => (
    <div className="animate-pulse space-y-4 p-5">
        {Array.from({ length: 6 }).map((_, index) => (
            <div
                key={index}
                className="h-14 rounded-lg bg-gray-100"
            />
        ))}
    </div>
);

const EmptyState = () => (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="mb-4 rounded-full bg-gray-100 p-4">
            <Package className="h-7 w-7 text-gray-400" />
        </div>

        <h3 className="font-semibold text-gray-900">
            No orders found
        </h3>

        <p className="mt-1 max-w-sm text-sm text-gray-500">
            Orders matching your filters will appear here.
        </p>
    </div>
);

const DetailRow = ({ label, children }) => (
    <div className="flex flex-col gap-1 border-b border-gray-100 py-3 last:border-0 sm:flex-row sm:justify-between">
        <span className="text-sm text-gray-500">{label}</span>
        <span className="break-words text-sm font-medium text-gray-900 sm:max-w-[65%] sm:text-right">
            {children || "—"}
        </span>
    </div>
);

function OrderDetailsModal({ orderId, onClose }) {
    const { data: order, isLoading, isError, error, refetch } =
        useAdminOrderById(orderId);

    const updateStatus = useUpdateAdminOrderStatus();
    const cancelOrder = useCancelAdminOrder();

    const [trackingNumber, setTrackingNumber] = useState("");
    const [showStatusForm, setShowStatusForm] = useState(false);
    const [showCancelConfirmation, setShowCancelConfirmation] =
        useState(false);

    const currentStatus = getEnumNumber(order?.status);
    const paymentStatus = getEnumNumber(order?.paymentStatus);

    const nextStep = STATUS_NEXT_STEP[currentStatus];

    const canUpdateStatus =
        paymentStatus === 1 &&
        Boolean(nextStep) &&
        currentStatus !== 5;

    const canCancel =
        order?.canCancel === true ||
        (
            order?.canCancel !== false &&
            currentStatus === 0 &&
            paymentStatus === 0
        );

    const handleStatusUpdate = async (event) => {
        event.preventDefault();

        if (!nextStep) return;

        if (
            nextStep.value === 2 &&
            !trackingNumber.trim()
        ) {
            return;
        }

        await updateStatus.mutateAsync({
            orderId,
            payload: {
                status: nextStep.value,
                trackingNumber: trackingNumber.trim() || null,
            },
        });

        setShowStatusForm(false);
        setTrackingNumber("");
        refetch();
    };

    const handleCancel = async () => {
        await cancelOrder.mutateAsync(orderId);
        setShowCancelConfirmation(false);
        refetch();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:p-6">
            <div className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            Order details
                        </h2>
                        {order?.orderNumber && (
                            <p className="mt-0.5 text-sm text-gray-500">
                                {order.orderNumber}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                        aria-label="Close order details"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center gap-3 p-12 text-sm text-gray-500">
                        <LoaderCircle className="h-5 w-5 animate-spin" />
                        Loading order details...
                    </div>
                ) : isError ? (
                    <div className="p-8 text-center">
                        <AlertCircle className="mx-auto mb-3 h-8 w-8 text-red-500" />
                        <p className="text-sm text-gray-600">
                            {error?.response?.data?.message ||
                                "Unable to load this order."}
                        </p>
                        <button
                            type="button"
                            onClick={() => refetch()}
                            className="mt-4 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white"
                        >
                            Try again
                        </button>
                    </div>
                ) : order ? (
                    <div className="max-h-[75vh] space-y-6 overflow-y-auto p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap gap-2">
                                <StatusBadge status={order.status} />
                                <PaymentBadge status={order.paymentStatus} />
                            </div>

                            <span className="text-sm text-gray-500">
                                <CalendarDays className="mr-1 inline h-4 w-4" />
                                {formatDate(order.orderDate)}
                            </span>
                        </div>

                        <section>
                            <h3 className="mb-2 flex items-center gap-2 font-semibold text-gray-900">
                                <User className="h-4 w-4" />
                                Customer information
                            </h3>

                            <div className="rounded-xl border border-gray-200 px-4">
                                <DetailRow label="Name">
                                    {order.customerName}
                                </DetailRow>
                                <DetailRow label="Email">
                                    {order.customerEmail}
                                </DetailRow>
                                <DetailRow label="Phone">
                                    {order.phoneNumber}
                                </DetailRow>
                            </div>
                        </section>

                        <section>
                            <h3 className="mb-2 flex items-center gap-2 font-semibold text-gray-900">
                                <MapPin className="h-4 w-4" />
                                Delivery information
                            </h3>

                            <div className="rounded-xl border border-gray-200 px-4">
                                <DetailRow label="Address">
                                    {order.address}
                                </DetailRow>
                                <DetailRow label="City">
                                    {order.city}
                                </DetailRow>
                                <DetailRow label="State">
                                    {order.state}
                                </DetailRow>
                                <DetailRow label="Country">
                                    {order.country}
                                </DetailRow>
                                <DetailRow label="Postal code">
                                    {order.postalCode}
                                </DetailRow>
                                <DetailRow label="Instructions">
                                    {order.deliveryInstructions}
                                </DetailRow>
                            </div>
                        </section>

                        <section>
                            <h3 className="mb-2 flex items-center gap-2 font-semibold text-gray-900">
                                <Package className="h-4 w-4" />
                                Ordered items ({order.totalItems ?? order.items?.length ?? 0})
                            </h3>

                            <div className="overflow-hidden rounded-xl border border-gray-200">
                                {order.items?.length ? (
                                    <div className="divide-y divide-gray-100">
                                        {order.items.map((item) => (
                                            <div
                                                key={item.id}
                                                className="flex gap-3 p-4"
                                            >
                                                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                                                    {item.imageUrl ? (
                                                        <img
                                                            src={item.imageUrl}
                                                            alt={item.productName}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full items-center justify-center">
                                                            <Package className="h-6 w-6 text-gray-400" />
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="font-medium text-gray-900">
                                                        {item.productName}
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-gray-500">
                                                        {item.variantName || "Standard"} · SKU: {item.sku || "—"}
                                                    </p>
                                                    <p className="mt-1 text-sm text-gray-600">
                                                        Qty: {item.quantity} × {formatAmount(item.unitPrice, order.currency)}
                                                    </p>
                                                </div>

                                                <p className="shrink-0 text-sm font-semibold text-gray-900">
                                                    {formatAmount(item.subTotal, order.currency)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="p-4 text-sm text-gray-500">
                                        No item details available.
                                    </p>
                                )}
                            </div>
                        </section>

                        <section>
                            <h3 className="mb-2 flex items-center gap-2 font-semibold text-gray-900">
                                <CreditCard className="h-4 w-4" />
                                Payment and totals
                            </h3>

                            <div className="rounded-xl border border-gray-200 px-4">
                                <DetailRow label="Payment reference">
                                    {order.paymentReference}
                                </DetailRow>
                                <DetailRow label="Subtotal">
                                    {formatAmount(order.subTotal, order.currency)}
                                </DetailRow>
                                <DetailRow label="Delivery fee">
                                    {formatAmount(order.deliveryFee, order.currency)}
                                </DetailRow>
                                <DetailRow label="Discount">
                                    {formatAmount(order.discountAmount, order.currency)}
                                </DetailRow>
                                <DetailRow label="Total">
                                    <span className="text-base font-bold">
                                        {formatAmount(order.totalAmount, order.currency)}
                                    </span>
                                </DetailRow>
                            </div>
                        </section>

                        <section>
                            <h3 className="mb-2 flex items-center gap-2 font-semibold text-gray-900">
                                <Truck className="h-4 w-4" />
                                Fulfilment information
                            </h3>

                            <div className="rounded-xl border border-gray-200 px-4">
                                <DetailRow label="Tracking number">
                                    {order.trackingNumber}
                                </DetailRow>
                                <DetailRow label="Processing">
                                    {formatDate(order.processingAt)}
                                </DetailRow>
                                <DetailRow label="Shipped">
                                    {formatDate(order.shippedAt)}
                                </DetailRow>
                                <DetailRow label="Out for delivery">
                                    {formatDate(order.outForDeliveryAt)}
                                </DetailRow>
                                <DetailRow label="Delivered">
                                    {formatDate(order.deliveredAt)}
                                </DetailRow>
                                <DetailRow label="Cancelled">
                                    {formatDate(order.cancelledAt)}
                                </DetailRow>
                            </div>
                        </section>

                        {showStatusForm && nextStep && (
                            <form
                                onSubmit={handleStatusUpdate}
                                className="rounded-xl border border-blue-200 bg-blue-50 p-4"
                            >
                                <h3 className="font-semibold text-gray-900">
                                    Update order status
                                </h3>

                                <p className="mt-1 text-sm text-gray-600">
                                    Change this order to{" "}
                                    <strong>{nextStep.label}</strong>.
                                </p>

                                {nextStep.value === 2 && (
                                    <div className="mt-4">
                                        <label
                                            htmlFor="trackingNumber"
                                            className="mb-1 block text-sm font-medium text-gray-700"
                                        >
                                            Tracking number
                                        </label>
                                        <input
                                            id="trackingNumber"
                                            value={trackingNumber}
                                            onChange={(event) =>
                                                setTrackingNumber(event.target.value)
                                            }
                                            required
                                            maxLength={100}
                                            placeholder="Enter shipment tracking number"
                                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                        />
                                    </div>
                                )}

                                <div className="mt-4 flex flex-wrap gap-2">
                                    <button
                                        type="submit"
                                        disabled={
                                            updateStatus.isPending ||
                                            (
                                                nextStep.value === 2 &&
                                                !trackingNumber.trim()
                                            )
                                        }
                                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {updateStatus.isPending && (
                                            <LoaderCircle className="h-4 w-4 animate-spin" />
                                        )}
                                        Confirm update
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setShowStatusForm(false)}
                                        className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        )}

                        {showCancelConfirmation && (
                            <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                                <p className="font-semibold text-red-800">
                                    Cancel this order?
                                </p>
                                <p className="mt-1 text-sm text-red-700">
                                    This action cannot be undone. The backend will
                                    validate the order's payment and stock-reservation
                                    state before cancelling it.
                                </p>

                                <div className="mt-4 flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        onClick={handleCancel}
                                        disabled={cancelOrder.isPending}
                                        className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
                                    >
                                        {cancelOrder.isPending && (
                                            <LoaderCircle className="h-4 w-4 animate-spin" />
                                        )}
                                        Confirm cancellation
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setShowCancelConfirmation(false)}
                                        className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700"
                                    >
                                        Keep order
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="flex flex-wrap justify-end gap-2 border-t border-gray-100 pt-4">
                            {canCancel && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowStatusForm(false);
                                        setShowCancelConfirmation(true);
                                    }}
                                    className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                                >
                                    Cancel order
                                </button>
                            )}

                            {canUpdateStatus && !showStatusForm && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowCancelConfirmation(false);
                                        setShowStatusForm(true);
                                    }}
                                    className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
                                >
                                    Mark as {nextStep.label}
                                </button>
                            )}
                        </div>

                        {paymentStatus !== 1 &&
                            currentStatus !== 5 &&
                            currentStatus < 4 && (
                                <p className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                                    Order status progression is available only after
                                    the payment has been confirmed as paid.
                                </p>
                            )}

                        {currentStatus === 4 && (
                            <p className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                                <CheckCircle2 className="h-4 w-4" />
                                This order has been delivered.
                            </p>
                        )}
                    </div>
                ) : null}
            </div>
        </div>
    );
}

export default function AdminOrders() {
    const [searchInput, setSearchInput] = useState("");
    const [filters, setFilters] = useState({
        search: "",
        status: "",
        paymentStatus: "",
        startDate: "",
        endDate: "",
    });

    const [pageNumber, setPageNumber] = useState(1);
    const [selectedOrderId, setSelectedOrderId] = useState(null);

    const queryFilters = useMemo(() => {
        const params = {
            PageNumber: pageNumber,
            PageSize: PAGE_SIZE,
        };

        if (filters.search.trim()) {
            params.Search = filters.search.trim();
        }

        if (filters.status !== "") {
            params.Status = Number(filters.status);
        }

        if (filters.paymentStatus !== "") {
            params.PaymentStatus = Number(filters.paymentStatus);
        }

        if (filters.startDate) {
            params.StartDate = filters.startDate;
        }

        if (filters.endDate) {
            params.EndDate = filters.endDate;
        }

        return params;
    }, [filters, pageNumber]);

    const {
        data,
        isLoading,
        isError,
        error,
        isFetching,
        refetch,
    } = useAdminOrders(queryFilters);

    const orders = data?.items ?? [];

    const pagination = {
        pageNumber: data?.pageNumber ?? pageNumber,
        pageSize: data?.pageSize ?? PAGE_SIZE,
        totalCount: data?.totalCount ?? 0,
        totalPages: data?.totalPages ?? 0,
        hasPreviousPage: data?.hasPreviousPage ?? pageNumber > 1,
        hasNextPage: data?.hasNextPage ?? false,
    };

    const applySearch = (event) => {
        event.preventDefault();

        setPageNumber(1);
        setFilters((current) => ({
            ...current,
            search: searchInput,
        }));
    };

    const applySelectFilter = (field, value) => {
        setPageNumber(1);
        setFilters((current) => ({
            ...current,
            [field]: value,
        }));
    };

    const clearFilters = () => {
        setSearchInput("");
        setPageNumber(1);
        setFilters({
            search: "",
            status: "",
            paymentStatus: "",
            startDate: "",
            endDate: "",
        });
    };

    const hasActiveFilters = Boolean(
        filters.search ||
        filters.status ||
        filters.paymentStatus ||
        filters.startDate ||
        filters.endDate
    );

    const firstItem =
        pagination.totalCount === 0
            ? 0
            : (pagination.pageNumber - 1) * pagination.pageSize + 1;

    const lastItem = Math.min(
        pagination.pageNumber * pagination.pageSize,
        pagination.totalCount
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Orders
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        View customer orders and manage order fulfilment.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => refetch()}
                    disabled={isFetching}
                    className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60 sm:self-auto"
                >
                    <RefreshCw
                        className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
                    />
                    Refresh
                </button>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <form
                    onSubmit={applySearch}
                    className="flex flex-col gap-3 md:flex-row"
                >
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <input
                            value={searchInput}
                            onChange={(event) =>
                                setSearchInput(event.target.value)
                            }
                            placeholder="Search order number or customer..."
                            className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
                        />
                    </div>

                    <button
                        type="submit"
                        className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
                    >
                        Search
                    </button>
                </form>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <select
                        value={filters.status}
                        onChange={(event) =>
                            applySelectFilter("status", event.target.value)
                        }
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-gray-500"
                    >
                        {ORDER_STATUSES.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filters.paymentStatus}
                        onChange={(event) =>
                            applySelectFilter(
                                "paymentStatus",
                                event.target.value
                            )
                        }
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-gray-500"
                    >
                        {PAYMENT_STATUSES.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>

                    <input
                        type="date"
                        aria-label="Start date"
                        value={filters.startDate}
                        onChange={(event) =>
                            applySelectFilter("startDate", event.target.value)
                        }
                        className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-gray-500"
                    />

                    <input
                        type="date"
                        aria-label="End date"
                        value={filters.endDate}
                        min={filters.startDate || undefined}
                        onChange={(event) =>
                            applySelectFilter("endDate", event.target.value)
                        }
                        className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-gray-500"
                    />
                </div>

                {hasActiveFilters && (
                    <div className="mt-3 flex justify-end">
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="text-sm font-medium text-gray-600 hover:text-gray-900"
                        >
                            Clear filters
                        </button>
                    </div>
                )}
            </div>

            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="flex flex-col gap-2 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="font-semibold text-gray-900">
                            All orders
                        </h2>
                        <p className="mt-0.5 text-sm text-gray-500">
                            {pagination.totalCount} order
                            {pagination.totalCount === 1 ? "" : "s"} found
                        </p>
                    </div>

                    {isFetching && !isLoading && (
                        <span className="text-xs text-gray-500">
                            Updating results...
                        </span>
                    )}
                </div>

                {isLoading ? (
                    <TableSkeleton />
                ) : isError ? (
                    <div className="p-10 text-center">
                        <AlertCircle className="mx-auto mb-3 h-8 w-8 text-red-500" />
                        <p className="text-sm text-gray-600">
                            {error?.response?.data?.message ||
                                "Unable to load orders. Please try again."}
                        </p>
                        <button
                            type="button"
                            onClick={() => refetch()}
                            className="mt-4 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white"
                        >
                            Try again
                        </button>
                    </div>
                ) : orders.length === 0 ? (
                    <EmptyState />
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[850px] text-left">
                                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                                    <tr>
                                        <th className="px-5 py-3 font-medium">
                                            Order
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Date
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Items
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Total
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Payment
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Status
                                        </th>
                                        <th className="px-5 py-3 text-right font-medium">
                                            Action
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {orders.map((order) => (
                                        <tr
                                            key={order.orderId}
                                            className="hover:bg-gray-50"
                                        >
                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-gray-900">
                                                    {order.orderNumber}
                                                </p>
                                                {order.trackingNumber && (
                                                    <p className="mt-1 text-xs text-gray-500">
                                                        Tracking: {order.trackingNumber}
                                                    </p>
                                                )}
                                            </td>

                                            <td className="px-5 py-4 text-sm text-gray-600">
                                                {formatDate(order.orderDate)}
                                            </td>

                                            <td className="px-5 py-4 text-sm text-gray-600">
                                                {order.totalItems ?? 0} item(s)
                                                <span className="block text-xs text-gray-400">
                                                    Qty: {order.totalQuantity ?? 0}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                                                {formatAmount(
                                                    order.totalAmount,
                                                    order.currency
                                                )}
                                            </td>

                                            <td className="px-5 py-4">
                                                <PaymentBadge
                                                    status={order.paymentStatus}
                                                />
                                            </td>

                                            <td className="px-5 py-4">
                                                <StatusBadge
                                                    status={order.status}
                                                />
                                            </td>

                                            <td className="px-5 py-4 text-right">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedOrderId(
                                                            order.orderId
                                                        )
                                                    }
                                                    className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                                                >
                                                    <Eye className="h-4 w-4" />
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-gray-500">
                                Showing {firstItem}–{lastItem} of{" "}
                                {pagination.totalCount} orders
                            </p>

                            <div className="flex items-center justify-between gap-3 sm:justify-end">
                                <span className="text-sm text-gray-500">
                                    Page {pagination.pageNumber} of{" "}
                                    {Math.max(pagination.totalPages, 1)}
                                </span>

                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        disabled={
                                            !pagination.hasPreviousPage ||
                                            isFetching
                                        }
                                        onClick={() =>
                                            setPageNumber((page) =>
                                                Math.max(1, page - 1)
                                            )
                                        }
                                        className="rounded-lg border border-gray-300 p-2 text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                        aria-label="Previous page"
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </button>

                                    <button
                                        type="button"
                                        disabled={
                                            !pagination.hasNextPage ||
                                            isFetching
                                        }
                                        onClick={() =>
                                            setPageNumber((page) => page + 1)
                                        }
                                        className="rounded-lg border border-gray-300 p-2 text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                        aria-label="Next page"
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {selectedOrderId && (
                <OrderDetailsModal
                    orderId={selectedOrderId}
                    onClose={() => setSelectedOrderId(null)}
                />
            )}
        </div>
    );
}
