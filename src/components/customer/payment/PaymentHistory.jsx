import {
    CreditCard,
    ReceiptText,
    RefreshCw,
    AlertCircle,
    LoaderCircle,
} from "lucide-react";

import { usePaymentDetails } from "../../../hooks/usePayments";

import {
    getApiErrorMessage,
} from "../../../utils/apiError";

import PaymentTransactionCard from "./PaymentTransactionCard";

function PaymentHistory({ orderId }) {
    const {
        data: payment,
        isPending,
        isFetching,
        isError,
        error,
        refetch,
    } = usePaymentDetails(orderId);

    // Convert backend UTC timestamps for sorting.
    function getTimestamp(value) {
        if (!value) return 0;

        const hasTimezone =
            /(?:Z|[+-]\d{2}:\d{2})$/i.test(value);

        const timestamp = Date.parse(
            hasTimezone ? value : `${value}Z`
        );

        return Number.isFinite(timestamp)
            ? timestamp
            : 0;
    }

    // Display the newest payment attempt first.
    const transactions = [
        ...(payment?.transactions ?? []),
    ].sort(
        (first, second) =>
            getTimestamp(second.createdAt) -
            getTimestamp(first.createdAt)
    );

    const totalAttempts =
        payment?.totalAttempts ?? transactions.length;

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">

            {/* Section Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50">
                        <CreditCard
                            size={23}
                            className="text-blue-600"
                        />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Payment History
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            View payment attempts for this order.
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => refetch()}
                    disabled={isFetching}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                    <RefreshCw
                        size={15}
                        className={
                            isFetching ? "animate-spin" : ""
                        }
                    />

                    Refresh
                </button>
            </div>

            {/* Loading State */}
            {isPending ? (
                <div
                    role="status"
                    className="flex items-center justify-center gap-3 py-12"
                >
                    <LoaderCircle
                        size={25}
                        className="animate-spin text-blue-600"
                    />

                    <span className="text-sm text-slate-500">
                        Loading payment history...
                    </span>
                </div>
            ) : isError ? (

                /* Error State */
                <div className="mt-5 rounded-xl border border-red-100 bg-red-50 p-5 text-center">
                    <AlertCircle
                        size={30}
                        className="mx-auto text-red-500"
                    />

                    <p className="mt-3 font-semibold text-red-700">
                        Unable to load payment history
                    </p>

                    <p className="mt-2 text-sm text-red-600">
                        {getApiErrorMessage(
                            error,
                            "Could not retrieve payment history."
                        )}
                    </p>

                    <button
                        type="button"
                        onClick={() => refetch()}
                        disabled={isFetching}
                        className="mt-4 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                    >
                        Try again
                    </button>
                </div>
            ) : transactions.length === 0 ? (

                /* Empty State */
                <div className="mt-5 flex flex-col items-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-5 py-10 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white">
                        <ReceiptText
                            size={30}
                            className="text-slate-400"
                        />
                    </div>

                    <h3 className="mt-4 font-semibold text-slate-900">
                        No payment attempts yet
                    </h3>

                    <p className="mt-2 max-w-sm text-sm text-slate-500">
                        Your payment attempts will appear here
                        once you initiate payment for this order.
                    </p>
                </div>
            ) : (

                /* Transaction List */
                <div className="mt-6">

                    <div className="mb-4 flex items-center justify-between gap-3">
                        <p className="text-sm font-medium text-slate-600">
                            {totalAttempts}{" "}
                            {totalAttempts === 1
                                ? "payment attempt"
                                : "payment attempts"}
                        </p>

                        {isFetching && (
                            <span
                                role="status"
                                className="text-xs text-slate-500"
                            >
                                Updating...
                            </span>
                        )}
                    </div>

                    <div className="space-y-4">
                        {transactions.map(
                            (transaction, index) => (
                                <PaymentTransactionCard
                                    key={transaction.id}
                                    transaction={transaction}
                                    attemptNumber={
                                        transactions.length - index
                                    }
                                />
                            )
                        )}
                    </div>
                </div>
            )}
        </section>
    );
}

export default PaymentHistory;