const PAYMENT_STATUSES = [
    "Pending",
    "Paid",
    "Failed",
];


const ORDER_STATUSES = [
    "Placed",
    "Processing",
    "Shipped",
    "OutForDelivery",
    "Delivered",
    "Cancelled",
];


const TRANSACTION_STATUSES = [
    "Pending",
    "Success",
    "Failed",
    "Abandoned",
];


// Normalize numeric and string enums
function normalizeStatus(value, statuses) {
    if (typeof value === "number") {
        return statuses[value] ?? "Unknown";
    }

    if (typeof value === "string") {
        return statuses.find(
            (status) =>
                status.toLowerCase() ===
                value.toLowerCase()
        ) ?? "Unknown";
    }

    return "Unknown";
}


export function getPaymentStatus(value) {
    return normalizeStatus(
        value,
        PAYMENT_STATUSES
    );
}


export function getOrderStatus(value) {
    return normalizeStatus(
        value,
        ORDER_STATUSES
    );
}


export function getTransactionStatus(value) {
    return normalizeStatus(
        value,
        TRANSACTION_STATUSES
    );
}


// Check whether payment has been accepted
export function isPaymentPaid(status) {
    return getPaymentStatus(status) === "Paid";
}


// Calculate remaining reservation time
export function getRemainingSeconds(expiresAt) {
    if (!expiresAt) return 0;

    // Check whether the timestamp already contains
    // UTC or timezone offset information
    const hasTimezone =
        /(?:Z|[+-]\d{2}:\d{2})$/i.test(expiresAt);

    // Backend reservation timestamps are stored in UTC
    const utcDate = hasTimezone
        ? expiresAt
        : `${expiresAt}Z`;

    const expiryTime = Date.parse(utcDate);

    if (!Number.isFinite(expiryTime)) {
        return 0;
    }

    return Math.max(
        0,
        Math.ceil(
            (expiryTime - Date.now()) / 1000
        )
    );
}


// Validate Paystack authorization URL
export function isValidPaymentUrl(value) {
    try {
        const url = new URL(value);

        return (
            url.protocol === "https:" &&
            url.hostname === "checkout.paystack.com" &&
            !url.username &&
            !url.password &&
            !url.port
        );

    } catch {
        return false;
    }
}


// Payment callback storage key
function getPaymentStorageKey(userId, reference) {
    return `gadgethub:payment:${userId}:${reference}`;
}


// Preserve payment attempt before redirecting
export function savePaymentAttempt(
    userId,
    payment
) {
    if (
        !userId ||
        !payment?.orderId ||
        !payment?.reference
    ) {
        throw new Error(
            "Invalid payment information."
        );
    }

    sessionStorage.setItem(
        getPaymentStorageKey(
            userId,
            payment.reference
        ),
        JSON.stringify({
            orderId: payment.orderId,
            reference: payment.reference,
        })
    );
}


// Retrieve payment attempt after callback
export function getPaymentAttempt(
    userId,
    reference
) {
    if (!userId || !reference) return null;

    try {
        const value = sessionStorage.getItem(
            getPaymentStorageKey(
                userId,
                reference
            )
        );

        return value
            ? JSON.parse(value)
            : null;

    } catch {
        return null;
    }
}


// Remove a confirmed payment attempt
export function clearPaymentAttempt(
    userId,
    reference
) {
    sessionStorage.removeItem(
        getPaymentStorageKey(
            userId,
            reference
        )
    );
}