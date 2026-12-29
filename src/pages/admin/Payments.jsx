
import { useMemo, useState } from "react";

import {
    Search,
    RefreshCw,
    Eye,
    ChevronLeft,
    ChevronRight,
    CreditCard,
    X,
    LoaderCircle,
    AlertCircle,
    CheckCircle2,
    Clock,
    ShieldCheck,
    User,
    Package,
    CalendarDays,
    RefreshCcw,
    AlertTriangle,
    Copy,
} from "lucide-react";

import {
    useAdminPayments,
    useAdminPaymentDetails,
    useVerifyAdminPayment,
} from "../../hooks/admin/useAdminPayments";

const PAGE_SIZE = 10;

const TRANSACTION_STATUSES = [
    { value: "", label: "All transaction statuses" },
    { value: "0", label: "Pending" },
    { value: "1", label: "Successful" },
    { value: "2", label: "Failed" },
    { value: "3", label: "Abandoned" },
];

const INITIALIZATION_STATUSES = [
    { value: "", label: "All initialization statuses" },
    { value: "0", label: "Not started" },
    { value: "1", label: "Initializing" },
    { value: "2", label: "Initialized" },
    { value: "3", label: "Failed" },
    { value: "4", label: "Unknown" },
];

const RECONCILIATION_STATUSES = [
    { value: "", label: "All reconciliation statuses" },
    { value: "0", label: "None" },
    { value: "1", label: "Required" },
    { value: "2", label: "Resolved" },
];

const CLOSED_OPTIONS = [
    { value: "", label: "Open and closed attempts" },
    { value: "false", label: "Open attempts" },
    { value: "true", label: "Closed attempts" },
];

const TRANSACTION_LABELS = {
    0: "Pending",
    1: "Successful",
    2: "Failed",
    3: "Abandoned",
    Pending: "Pending",
    Success: "Successful",
    Failed: "Failed",
    Abandoned: "Abandoned",
};

const INITIALIZATION_LABELS = {
    0: "Not started",
    1: "Initializing",
    2: "Initialized",
    3: "Failed",
    4: "Unknown",
    NotStarted: "Not started",
    Initializing: "Initializing",
    Initialized: "Initialized",
    Failed: "Failed",
    Unknown: "Unknown",
};

const RECONCILIATION_LABELS = {
    0: "None",
    1: "Required",
    2: "Resolved",
    None: "None",
    Required: "Required",
    Resolved: "Resolved",
};

const ORDER_STATUS_LABELS = {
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

const ORDER_PAYMENT_LABELS = {
    0: "Pending",
    1: "Paid",
    2: "Failed",
    Pending: "Pending",
    Paid: "Paid",
    Failed: "Failed",
};

const TRANSACTION_STYLES = {
    Pending: "bg-amber-50 text-amber-700",
    Successful: "bg-green-50 text-green-700",
    Failed: "bg-red-50 text-red-700",
    Abandoned: "bg-gray-100 text-gray-700",
};

const RECONCILIATION_STYLES = {
    None: "bg-gray-100 text-gray-700",
    Required: "bg-red-50 text-red-700",
    Resolved: "bg-green-50 text-green-700",
};

const getLabel = (value, labels) => {
    return labels[value] ?? String(value ?? "Unknown");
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

const getLocalDateBoundary = (date, endOfDay = false) => {
    if (!date) return "";

    const value = new Date(`${date}T${endOfDay ? "23:59:59.999" : "00:00:00"}`);

    return value.toISOString();
};

const StatusBadge = ({ label, styles }) => (
    <span
        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${styles[label] ?? "bg-gray-100 text-gray-700"
            }`}
    >
        {label}
    </span>
);

const DetailRow = ({ label, children }) => (
    <div className="flex flex-col gap-1 border-b border-gray-100 py-3 last:border-0 sm:flex-row sm:justify-between">
        <span className="text-sm text-gray-500">{label}</span>
        <span className="break-words text-sm font-medium text-gray-900 sm:max-w-[65%] sm:text-right">
            {children ?? "—"}
        </span>
    </div>
);

const Section = ({ title, icon: Icon, children }) => (
    <section>
        <h3 className="mb-2 flex items-center gap-2 font-semibold text-gray-900">
            <Icon className="h-4 w-4" />
            {title}
        </h3>
        <div className="rounded-xl border border-gray-200 px-4">
            {children}
        </div>
    </section>
);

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
            <CreditCard className="h-7 w-7 text-gray-400" />
        </div>

        <h3 className="font-semibold text-gray-900">
            No payment transactions found
        </h3>

        <p className="mt-1 max-w-sm text-sm text-gray-500">
            Payment transactions matching your filters will appear here.
        </p>
    </div>
);

function PaymentDetailsModal({ reference, onClose }) {
    const {
        data: payment,
        isLoading,
        isError,
        error,
        refetch,
    } = useAdminPaymentDetails(reference);

    const verifyPayment = useVerifyAdminPayment();

    const copyReference = async () => {
        try {
            await navigator.clipboard.writeText(reference);
        } catch {
            // Clipboard access may be unavailable in an insecure context.
        }
    };

    const handleVerify = () => {
        verifyPayment.mutate(reference);
    };

    const transactionStatus = getLabel(
        payment?.status,
        TRANSACTION_LABELS
    );

    const reconciliationStatus = getLabel(
        payment?.reconciliationStatus,
        RECONCILIATION_LABELS
    );

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:p-6">
            <div className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            Payment details
                        </h2>
                        <p className="mt-0.5 break-all text-sm text-gray-500">
                            {reference}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                        aria-label="Close payment details"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center gap-3 p-12 text-sm text-gray-500">
                        <LoaderCircle className="h-5 w-5 animate-spin" />
                        Loading payment details...
                    </div>
                ) : isError ? (
                    <div className="p-8 text-center">
                        <AlertCircle className="mx-auto mb-3 h-8 w-8 text-red-500" />
                        <p className="text-sm text-gray-600">
                            {error?.response?.data?.message ||
                                "Unable to load payment details."}
                        </p>
                        <button
                            type="button"
                            onClick={() => refetch()}
                            className="mt-4 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white"
                        >
                            Try again
                        </button>
                    </div>
                ) : payment ? (
                    <div className="max-h-[75vh] space-y-6 overflow-y-auto p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap gap-2">
                                <StatusBadge
                                    label={transactionStatus}
                                    styles={TRANSACTION_STYLES}
                                />

                                <StatusBadge
                                    label={reconciliationStatus}
                                    styles={RECONCILIATION_STYLES}
                                />

                                {payment.isAcceptedPayment && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                        Accepted payment
                                    </span>
                                )}
                            </div>

                            <span className="text-sm text-gray-500">
                                <CalendarDays className="mr-1 inline h-4 w-4" />
                                {formatDate(payment.createdAt)}
                            </span>
                        </div>

                        {payment.requiresReconciliation && (
                            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                                <div>
                                    <p className="font-semibold text-red-800">
                                        Reconciliation required
                                    </p>
                                    <p className="mt-1 text-sm text-red-700">
                                        This payment needs attention. Review
                                        the verification and reconciliation
                                        information below.
                                    </p>
                                    {payment.reconciliationReason && (
                                        <p className="mt-2 text-sm text-red-700">
                                            {payment.reconciliationReason}
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}

                        <Section title="Customer information" icon={User}>
                            <DetailRow label="Customer name">
                                {payment.customerName}
                            </DetailRow>
                            <DetailRow label="Customer email">
                                {payment.customerEmail}
                            </DetailRow>
                            <DetailRow label="Customer ID">
                                {payment.customerId}
                            </DetailRow>
                        </Section>

                        <Section title="Order information" icon={Package}>
                            <DetailRow label="Order number">
                                {payment.orderNumber}
                            </DetailRow>
                            <DetailRow label="Order ID">
                                {payment.orderId}
                            </DetailRow>
                            <DetailRow label="Order status">
                                {getLabel(
                                    payment.orderStatus,
                                    ORDER_STATUS_LABELS
                                )}
                            </DetailRow>
                            <DetailRow label="Order payment status">
                                {getLabel(
                                    payment.orderPaymentStatus,
                                    ORDER_PAYMENT_LABELS
                                )}
                            </DetailRow>
                            <DetailRow label="Order total">
                                {formatAmount(
                                    payment.orderTotalAmount,
                                    payment.currency
                                )}
                            </DetailRow>
                            <DetailRow label="Accepted payment reference">
                                {payment.acceptedPaymentReference}
                            </DetailRow>
                        </Section>

                        <Section title="Transaction information" icon={CreditCard}>
                            <DetailRow label="Payment reference">
                                <span className="inline-flex flex-wrap items-center gap-2">
                                    {payment.reference}
                                    <button
                                        type="button"
                                        onClick={copyReference}
                                        className="rounded p-1 text-gray-500 hover:bg-gray-100"
                                        title="Copy reference"
                                    >
                                        <Copy className="h-3.5 w-3.5" />
                                    </button>
                                </span>
                            </DetailRow>
                            <DetailRow label="Transaction amount">
                                {formatAmount(
                                    payment.amount,
                                    payment.currency
                                )}
                            </DetailRow>
                            <DetailRow label="Currency">
                                {payment.currency}
                            </DetailRow>
                            <DetailRow label="Transaction status">
                                {transactionStatus}
                            </DetailRow>
                            <DetailRow label="Provider status">
                                {payment.providerStatus}
                            </DetailRow>
                            <DetailRow label="Provider transaction ID">
                                {payment.providerTransactionId}
                            </DetailRow>
                            <DetailRow label="Created">
                                {formatDate(payment.createdAt)}
                            </DetailRow>
                            <DetailRow label="Paid at">
                                {formatDate(payment.paidAt)}
                            </DetailRow>
                            <DetailRow label="Closed at">
                                {formatDate(payment.closedAt)}
                            </DetailRow>
                        </Section>

                        <Section title="Initialization and verification" icon={RefreshCcw}>
                            <DetailRow label="Initialization status">
                                {getLabel(
                                    payment.initializationStatus,
                                    INITIALIZATION_LABELS
                                )}
                            </DetailRow>
                            <DetailRow label="Initialization started">
                                {formatDate(payment.initializationStartedAt)}
                            </DetailRow>
                            <DetailRow label="Initialized at">
                                {formatDate(payment.initializedAt)}
                            </DetailRow>
                            <DetailRow label="Last verified">
                                {formatDate(payment.lastVerifiedAt)}
                            </DetailRow>
                            <DetailRow label="Next verification">
                                {formatDate(payment.nextVerificationAt)}
                            </DetailRow>
                            <DetailRow label="Last manual verification request">
                                {formatDate(
                                    payment.lastManualVerificationRequestedAt
                                )}
                            </DetailRow>
                            <DetailRow label="Verification attempts">
                                {payment.verificationAttempts}
                            </DetailRow>
                            <DetailRow label="Failed at">
                                {formatDate(payment.failedAt)}
                            </DetailRow>
                            <DetailRow label="Abandoned at">
                                {formatDate(payment.abandonedAt)}
                            </DetailRow>
                        </Section>

                        <Section title="Provider verification" icon={ShieldCheck}>
                            <DetailRow label="Verified amount">
                                {payment.verifiedAmountInKobo != null
                                    ? `${payment.verifiedAmountInKobo.toLocaleString()} kobo`
                                    : "—"}
                            </DetailRow>
                            <DetailRow label="Verified currency">
                                {payment.verifiedCurrency}
                            </DetailRow>
                            <DetailRow label="Verified customer email">
                                {payment.verifiedCustomerEmail}
                            </DetailRow>
                        </Section>

                        <Section title="Reconciliation information" icon={AlertCircle}>
                            <DetailRow label="Reconciliation status">
                                {reconciliationStatus}
                            </DetailRow>
                            <DetailRow label="Reconciliation reason">
                                {payment.reconciliationReason}
                            </DetailRow>
                            <DetailRow label="Required at">
                                {formatDate(payment.reconciliationRequiredAt)}
                            </DetailRow>
                            <DetailRow label="Reconciled at">
                                {formatDate(payment.reconciledAt)}
                            </DetailRow>
                        </Section>

                        <Section title="Stock reservation and cart" icon={Clock}>
                            <DetailRow label="Reservation expires">
                                {formatDate(payment.reservationExpiresAt)}
                            </DetailRow>
                            <DetailRow label="Stock reserved">
                                {formatDate(payment.stockReservedAt)}
                            </DetailRow>
                            <DetailRow label="Stock released">
                                {formatDate(payment.stockReleasedAt)}
                            </DetailRow>
                            <DetailRow label="Cart reconciliation status">
                                {String(payment.cartReconciliationStatus ?? "—")}
                            </DetailRow>
                            <DetailRow label="Cart reconciled at">
                                {formatDate(payment.cartReconciledAt)}
                            </DetailRow>
                            <DetailRow label="Cart reconciliation attempts">
                                {payment.cartReconciliationAttempts}
                            </DetailRow>
                            <DetailRow label="Last cart reconciliation attempt">
                                {formatDate(
                                    payment.lastCartReconciliationAttemptAt
                                )}
                            </DetailRow>
                            <DetailRow label="Next cart reconciliation">
                                {formatDate(payment.nextCartReconciliationAt)}
                            </DetailRow>
                            <DetailRow label="Cart reconciliation reason">
                                {payment.cartReconciliationReason}
                            </DetailRow>
                            <DetailRow label="Cart reconciliation skipped">
                                {formatDate(payment.cartReconciliationSkippedAt)}
                            </DetailRow>
                        </Section>

                        {payment.closedAt && (
                            <Section title="Closure information" icon={ShieldCheck}>
                                <DetailRow label="Closed by">
                                    {payment.closedBy}
                                </DetailRow>
                                <DetailRow label="Closure reason">
                                    {payment.closureReason}
                                </DetailRow>
                            </Section>
                        )}

                        <div className="flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="max-w-md text-xs text-gray-500">
                                Verification requests the backend to reconcile
                                this reference with the payment provider. The
                                returned payment status is authoritative.
                            </p>

                            <button
                                type="button"
                                onClick={handleVerify}
                                disabled={verifyPayment.isPending}
                                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {verifyPayment.isPending ? (
                                    <LoaderCircle className="h-4 w-4 animate-spin" />
                                ) : (
                                    <RefreshCw className="h-4 w-4" />
                                )}
                                Verify payment
                            </button>
                        </div>

                        {payment.canRequestClosure && (
                            <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                                This transaction is marked as eligible for
                                closure by the backend. The current admin API
                                does not expose a closure endpoint, so closure
                                cannot be performed from this page.
                            </p>
                        )}
                    </div>
                ) : null}
            </div>
        </div>
    );
}

export default function AdminPayments() {
    const [searchInput, setSearchInput] = useState("");

    const [filters, setFilters] = useState({
        search: "",
        status: "",
        initializationStatus: "",
        reconciliationStatus: "",
        isClosed: "",
        fromDate: "",
        toDate: "",
    });

    const [pageNumber, setPageNumber] = useState(1);
    const [selectedReference, setSelectedReference] = useState(null);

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

        if (filters.initializationStatus !== "") {
            params.InitializationStatus = Number(
                filters.initializationStatus
            );
        }

        if (filters.reconciliationStatus !== "") {
            params.ReconciliationStatus = Number(
                filters.reconciliationStatus
            );
        }

        if (filters.isClosed !== "") {
            params.IsClosed = filters.isClosed === "true";
        }

        if (filters.fromDate) {
            params.FromDate = getLocalDateBoundary(filters.fromDate);
        }

        if (filters.toDate) {
            params.ToDate = getLocalDateBoundary(
                filters.toDate,
                true
            );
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
    } = useAdminPayments(queryFilters);

    const payments = data?.items ?? [];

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

    const updateFilter = (field, value) => {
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
            initializationStatus: "",
            reconciliationStatus: "",
            isClosed: "",
            fromDate: "",
            toDate: "",
        });
    };

    const hasActiveFilters = Object.values(filters).some(
        (value) => value !== ""
    );

    const firstItem =
        pagination.totalCount === 0
            ? 0
            : (pagination.pageNumber - 1) *
            pagination.pageSize + 1;

    const lastItem = Math.min(
        pagination.pageNumber * pagination.pageSize,
        pagination.totalCount
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Payments
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Monitor transactions, verify payments and review
                        reconciliation issues.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => refetch()}
                    disabled={isFetching}
                    className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60 sm:self-auto"
                >
                    <RefreshCw
                        className={`h-4 w-4 ${isFetching ? "animate-spin" : ""
                            }`}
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
                            maxLength={100}
                            placeholder="Search reference, order number or customer email..."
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

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <select
                        value={filters.status}
                        onChange={(event) =>
                            updateFilter("status", event.target.value)
                        }
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-gray-500"
                    >
                        {TRANSACTION_STATUSES.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filters.initializationStatus}
                        onChange={(event) =>
                            updateFilter(
                                "initializationStatus",
                                event.target.value
                            )
                        }
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-gray-500"
                    >
                        {INITIALIZATION_STATUSES.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filters.reconciliationStatus}
                        onChange={(event) =>
                            updateFilter(
                                "reconciliationStatus",
                                event.target.value
                            )
                        }
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-gray-500"
                    >
                        {RECONCILIATION_STATUSES.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filters.isClosed}
                        onChange={(event) =>
                            updateFilter("isClosed", event.target.value)
                        }
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-gray-500"
                    >
                        {CLOSED_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>

                    <input
                        type="date"
                        aria-label="From date"
                        value={filters.fromDate}
                        onChange={(event) =>
                            updateFilter("fromDate", event.target.value)
                        }
                        max={filters.toDate || undefined}
                        className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-gray-500"
                    />

                    <input
                        type="date"
                        aria-label="To date"
                        value={filters.toDate}
                        onChange={(event) =>
                            updateFilter("toDate", event.target.value)
                        }
                        min={filters.fromDate || undefined}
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
                            All payment transactions
                        </h2>
                        <p className="mt-0.5 text-sm text-gray-500">
                            {pagination.totalCount} transaction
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
                                "Unable to load payment transactions."}
                        </p>
                        <button
                            type="button"
                            onClick={() => refetch()}
                            className="mt-4 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white"
                        >
                            Try again
                        </button>
                    </div>
                ) : payments.length === 0 ? (
                    <EmptyState />
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1050px] text-left">
                                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                                    <tr>
                                        <th className="px-5 py-3 font-medium">
                                            Transaction
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Customer
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Amount
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Transaction status
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Reconciliation
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Date
                                        </th>
                                        <th className="px-5 py-3 text-right font-medium">
                                            Action
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {payments.map((payment) => {
                                        const status = getLabel(
                                            payment.status,
                                            TRANSACTION_LABELS
                                        );

                                        const reconciliation = getLabel(
                                            payment.reconciliationStatus,
                                            RECONCILIATION_LABELS
                                        );

                                        return (
                                            <tr
                                                key={payment.id}
                                                className="hover:bg-gray-50"
                                            >
                                                <td className="px-5 py-4">
                                                    <p className="font-semibold text-gray-900">
                                                        {payment.reference}
                                                    </p>
                                                    <p className="mt-1 text-xs text-gray-500">
                                                        Order: {payment.orderNumber}
                                                    </p>
                                                    {payment.isAcceptedPayment && (
                                                        <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-green-700">
                                                            <CheckCircle2 className="h-3 w-3" />
                                                            Accepted payment
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <p className="text-sm font-medium text-gray-900">
                                                        {payment.customerName}
                                                    </p>
                                                    <p className="mt-1 text-xs text-gray-500">
                                                        {payment.customerEmail}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                                                    {formatAmount(
                                                        payment.amount,
                                                        payment.currency
                                                    )}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <StatusBadge
                                                        label={status}
                                                        styles={TRANSACTION_STYLES}
                                                    />
                                                    <p className="mt-1 text-xs text-gray-500">
                                                        {getLabel(
                                                            payment.initializationStatus,
                                                            INITIALIZATION_LABELS
                                                        )}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <StatusBadge
                                                        label={reconciliation}
                                                        styles={RECONCILIATION_STYLES}
                                                    />
                                                    {payment.requiresReconciliation && (
                                                        <p className="mt-1 text-xs text-red-600">
                                                            Needs attention
                                                        </p>
                                                    )}
                                                </td>

                                                <td className="px-5 py-4 text-sm text-gray-600">
                                                    {formatDate(payment.createdAt)}
                                                </td>

                                                <td className="px-5 py-4 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setSelectedReference(
                                                                payment.reference
                                                            )
                                                        }
                                                        className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                        View
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-gray-500">
                                Showing {firstItem}–{lastItem} of{" "}
                                {pagination.totalCount} transactions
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

            {selectedReference && (
                <PaymentDetailsModal
                    reference={selectedReference}
                    onClose={() => setSelectedReference(null)}
                />
            )}
        </div>
    );
}
