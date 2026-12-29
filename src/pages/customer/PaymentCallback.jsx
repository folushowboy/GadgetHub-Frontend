import {
    useState,
    useRef,
    useEffect,
} from "react";

import {
    Link,
    useSearchParams,
} from "react-router-dom";

import {
    CheckCircle2,
    AlertCircle,
    LoaderCircle,
    RefreshCw,
    CreditCard,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

import {
    useVerifyPayment,
} from "../../hooks/usePayments";

import {
    getAccessToken,
} from "../../utils/authStorage";

import {
    getPaymentAttempt,
    clearPaymentAttempt,
} from "../../utils/paymentUtils";


function PaymentCallback() {
    const [searchParams] = useSearchParams();

    const { user } = useAuth();


    const reference =
        searchParams.get("reference") ||
        searchParams.get("trxref");


    const attempt = getPaymentAttempt(
        user?.userId,
        reference
    );


    const verifyMutation =
        useVerifyPayment();


    const [result, setResult] =
        useState(null);

    const [cooldownUntil, setCooldownUntil] =
        useState(0);

    const [now, setNow] =
        useState(Date.now());

    const actionLock = useRef(false);


    useEffect(() => {
        if (cooldownUntil <= Date.now()) {
            return;
        }

        const interval = setInterval(() => {
            setNow(Date.now());
        }, 1000);

        return () => clearInterval(interval);

    }, [cooldownUntil]);


    const cooldownSeconds = Math.max(
        0,
        Math.ceil(
            (cooldownUntil - now) / 1000
        )
    );


    const isConfirmed =
        result?.isPaymentConfirmed === true;


    const requiresReconciliation =
        result?.requiresReconciliation === true;


    async function handleVerifyPayment() {
        if (
            !attempt?.orderId ||
            verifyMutation.isPending ||
            cooldownSeconds > 0 ||
            actionLock.current
        ) {
            return;
        }

        actionLock.current = true;

        const sessionToken = getAccessToken();

        setNow(Date.now());

        setCooldownUntil(
            Date.now() + 30000
        );


        try {
            const response =
                await verifyMutation.mutateAsync({
                    orderId: attempt.orderId,
                    sessionToken,
                });


            if (
                !sessionToken ||
                sessionToken !== getAccessToken()
            ) {
                return;
            }


            setResult(response);


            if (response.isPaymentConfirmed) {
                clearPaymentAttempt(
                    user.userId,
                    reference
                );
            }

        } catch {
            // The mutation hook displays the error.

        } finally {
            actionLock.current = false;
        }
    }


    const orderId =
        result?.orderId || attempt?.orderId;


    return (
        <section className="flex min-h-[65vh] items-center justify-center bg-slate-50 px-4 py-12">

            <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center sm:p-10">

                <div
                    className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${isConfirmed
                        ? "bg-green-100 text-green-600"
                        : requiresReconciliation ||
                            !orderId
                            ? "bg-amber-100 text-amber-600"
                            : "bg-blue-100 text-blue-600"
                        }`}
                >

                    {isConfirmed
                        ? <CheckCircle2 size={42} />
                        : requiresReconciliation ||
                            !orderId
                            ? <AlertCircle size={42} />
                            : <CreditCard size={42} />}

                </div>


                <h1 className="mt-6 text-2xl font-bold text-slate-900">

                    {isConfirmed
                        ? "Payment Successful"
                        : requiresReconciliation
                            ? "Payment Under Review"
                            : !orderId
                                ? "Payment Session Not Found"
                                : "Confirm Your Payment"}

                </h1>


                <p className="mt-3 text-sm leading-relaxed text-slate-500">

                    {isConfirmed
                        ? "Your payment has been verified successfully."
                        : requiresReconciliation
                            ? "Your payment requires further confirmation. Please do not make another payment."
                            : !orderId
                                ? "We could not recover your payment session. Return to your order details to verify your payment."
                                : result?.message ||
                                "Verify your payment to confirm the outcome of your transaction."}

                </p>


                {result?.orderNumber && (
                    <p className="mt-4 font-semibold text-slate-900">
                        Order #{result.orderNumber}
                    </p>
                )}


                {isConfirmed &&
                    !result.isCartReconciled && (

                        <p className="mt-4 rounded-lg bg-blue-50 p-3 text-xs text-blue-700">
                            Your payment is confirmed.
                            Your shopping cart may take
                            a moment to synchronize.
                        </p>
                    )}


                {!isConfirmed && orderId && (
                    <button
                        type="button"
                        onClick={handleVerifyPayment}
                        disabled={
                            verifyMutation.isPending ||
                            cooldownSeconds > 0
                        }
                        className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3.5 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >

                        {verifyMutation.isPending
                            ? (
                                <LoaderCircle
                                    size={19}
                                    className="animate-spin"
                                />
                            )
                            : <RefreshCw size={18} />}

                        {verifyMutation.isPending
                            ? "Verifying Payment..."
                            : cooldownSeconds > 0
                                ? `Verify Again (${cooldownSeconds}s)`
                                : "Verify Payment"}

                    </button>
                )}


                {orderId && (
                    <Link
                        to={`/orders/${orderId}`}
                        className="mt-4 block w-full rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        View Order Details
                    </Link>

                )}

                <Link
                    to="/orders"
                    className="inline-flex items-center justify-center
    rounded-lg border border-gray-200 px-5 py-3
    text-sm font-semibold text-gray-700
    transition hover:bg-gray-50"
                >
                    View my orders
                </Link>


                <Link
                    to="/account"
                    className="mt-5 inline-block text-sm font-semibold text-blue-600 hover:underline"
                >
                    Return to My Account
                </Link>

            </div>

        </section>
    );
}

export default PaymentCallback;