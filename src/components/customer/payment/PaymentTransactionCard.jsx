import {
    Copy,
    CreditCard,
    CheckCircle2,
    AlertCircle,
    Clock,
} from "lucide-react";

import toast from "react-hot-toast";

import TransactionStatusBadge from "./TransactionStatusBadge";

import {
    formatOrderAmount,
    formatOrderDate,
} from "../../../utils/orderUtils";

import {
    getTransactionStatus,
} from "../../../utils/paymentUtils";

function PaymentTransactionCard({
    transaction,
    attemptNumber,
}) {
    const status = getTransactionStatus(
        transaction.status
    );

    const isAcceptedPayment =
        transaction.isAcceptedPayment &&
        status === "Success" &&
        !transaction.requiresReconciliation;

    async function handleCopyReference() {
        try {
            await navigator.clipboard.writeText(
                transaction.reference
            );

            toast.success("Payment reference copied.");
        } catch {
            toast.error("Unable to copy payment reference.");
        }
    }

    function renderTransactionMessage() {
        if (transaction.requiresReconciliation) {
            return (
                <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
                    <AlertCircle
                        size={17}
                        className="mt-0.5 shrink-0"
                    />

                    <p>
                        This payment requires further review.
                        Please avoid making another payment
                        until its status is resolved.
                    </p>
                </div>
            );
        }

        if (isAcceptedPayment) {
            return (
                <div className="flex items-start gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                    <CheckCircle2
                        size={17}
                        className="mt-0.5 shrink-0"
                    />

                    <p>
                        This payment has been confirmed and
                        accepted for your order.
                    </p>
                </div>
            );
        }

        if (status === "Success") {
            return (
                <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
                    <AlertCircle
                        size={17}
                        className="mt-0.5 shrink-0"
                    />

                    <p>
                        This transaction is recorded as successful
                        but has not been confirmed as the accepted
                        payment for this order.
                    </p>
                </div>
            );
        }

        if (status === "Failed") {
            return (
                <div className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    <AlertCircle
                        size={17}
                        className="mt-0.5 shrink-0"
                    />

                    <p>
                        This payment attempt was unsuccessful.
                    </p>
                </div>
            );
        }

        if (status === "Abandoned") {
            return (
                <div className="flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                    <AlertCircle
                        size={17}
                        className="mt-0.5 shrink-0"
                    />

                    <p>
                        This payment attempt was not completed.
                    </p>
                </div>
            );
        }

        if (status === "Pending") {
            return (
                <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
                    <Clock
                        size={17}
                        className="mt-0.5 shrink-0"
                    />

                    <p>
                        The final status of this payment has
                        not been confirmed.
                    </p>
                </div>
            );
        }

        return null;
    }

    return (
        <article className="overflow-hidden rounded-xl border border-slate-200 bg-white">

            {/* Transaction Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-5 py-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50">
                        <CreditCard
                            size={20}
                            className="text-blue-600"
                        />
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-slate-900">
                            Payment attempt {attemptNumber}
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                            {formatOrderDate(
                                transaction.createdAt
                            )}
                        </p>
                    </div>
                </div>

                <TransactionStatusBadge
                    status={transaction.status}
                    requiresReconciliation={
                        transaction.requiresReconciliation
                    }
                />
            </div>

            {/* Transaction Amount */}
            <div className="space-y-5 p-5">
                <div>
                    <p className="text-sm text-slate-500">
                        Transaction amount
                    </p>

                    <p className="mt-1 text-2xl font-bold text-slate-900">
                        {formatOrderAmount(
                            transaction.amount,
                            transaction.currency || "NGN"
                        )}
                    </p>
                </div>

                {/* Payment Reference */}
                <div>
                    <p className="mb-2 text-xs font-medium text-slate-500">
                        Payment reference
                    </p>

                    <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                        <span className="break-all text-xs font-medium text-slate-700 sm:text-sm">
                            {transaction.reference}
                        </span>

                        <button
                            type="button"
                            onClick={handleCopyReference}
                            disabled={!transaction.reference}
                            aria-label="Copy payment reference"
                            title="Copy payment reference"
                            className="shrink-0 rounded-md p-2 text-slate-500 hover:bg-slate-200 hover:text-blue-600 disabled:opacity-50"
                        >
                            <Copy size={16} />
                        </button>
                    </div>
                </div>

                {/* Transaction Information */}
                <div className="space-y-3 border-t border-slate-100 pt-4 text-sm">

                    <div className="flex justify-between gap-4">
                        <span className="text-slate-500">
                            Payment provider
                        </span>

                        <span className="font-medium text-slate-900">
                            Paystack
                        </span>
                    </div>

                    <div className="flex justify-between gap-4">
                        <span className="text-slate-500">
                            Created
                        </span>

                        <span className="text-right font-medium text-slate-900">
                            {formatOrderDate(
                                transaction.createdAt
                            )}
                        </span>
                    </div>

                    {transaction.initializedAt && (
                        <div className="flex justify-between gap-4">
                            <span className="text-slate-500">
                                Initialized
                            </span>

                            <span className="text-right font-medium text-slate-900">
                                {formatOrderDate(
                                    transaction.initializedAt
                                )}
                            </span>
                        </div>
                    )}

                    {transaction.paidAt && (
                        <div className="flex justify-between gap-4">
                            <span className="text-slate-500">
                                Payment date
                            </span>

                            <span className="text-right font-medium text-slate-900">
                                {formatOrderDate(
                                    transaction.paidAt
                                )}
                            </span>
                        </div>
                    )}

                    {transaction.failedAt && (
                        <div className="flex justify-between gap-4">
                            <span className="text-slate-500">
                                Failed at
                            </span>

                            <span className="text-right font-medium text-slate-900">
                                {formatOrderDate(
                                    transaction.failedAt
                                )}
                            </span>
                        </div>
                    )}

                    {transaction.abandonedAt && (
                        <div className="flex justify-between gap-4">
                            <span className="text-slate-500">
                                Abandoned at
                            </span>

                            <span className="text-right font-medium text-slate-900">
                                {formatOrderDate(
                                    transaction.abandonedAt
                                )}
                            </span>
                        </div>
                    )}

                    {transaction.lastVerifiedAt && (
                        <div className="flex justify-between gap-4">
                            <span className="text-slate-500">
                                Last verified
                            </span>

                            <span className="text-right font-medium text-slate-900">
                                {formatOrderDate(
                                    transaction.lastVerifiedAt
                                )}
                            </span>
                        </div>
                    )}
                </div>

                {/* Transaction Message */}
                {renderTransactionMessage()}
            </div>
        </article>
    );
}

export default PaymentTransactionCard;