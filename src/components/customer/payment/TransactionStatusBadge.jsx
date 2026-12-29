import { getTransactionStatus } from "../../../utils/paymentUtils";

const STATUS_STYLES = {
    Pending: "bg-amber-50 text-amber-700",
    Success: "bg-green-50 text-green-700",
    Failed: "bg-red-50 text-red-700",
    Abandoned: "bg-slate-100 text-slate-600",
    Unknown: "bg-slate-100 text-slate-600",
};

const STATUS_LABELS = {
    Pending: "Pending",
    Success: "Successful",
    Failed: "Failed",
    Abandoned: "Abandoned",
    Unknown: "Unknown",
};

function TransactionStatusBadge({
    status,
    requiresReconciliation = false,
}) {
    if (requiresReconciliation) {
        return (
            <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                Under review
            </span>
        );
    }

    const normalizedStatus = getTransactionStatus(status);

    return (
        <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                STATUS_STYLES[normalizedStatus] ||
                STATUS_STYLES.Unknown
            }`}
        >
            {STATUS_LABELS[normalizedStatus] || "Unknown"}
        </span>
    );
}

export default TransactionStatusBadge;