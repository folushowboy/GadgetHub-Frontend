import {
    useState,
    useRef,
    useEffect,
} from "react";

import {
    CreditCard,
    ShieldCheck,
    RefreshCw,
    LoaderCircle,
    AlertCircle,
    CheckCircle2,
} from "lucide-react";

import { useQueryClient } from "@tanstack/react-query";

import toast from "react-hot-toast";

import {
    useAuth,
} from "../../../hooks/useAuth";

import {
    usePaymentDetails,
    useInitializePayment,
    useVerifyPayment,
} from "../../../hooks/usePayments";

import {
    getAccessToken,
} from "../../../utils/authStorage";

import {
    getApiErrorMessage,
} from "../../../utils/apiError";

import {
    isPaymentPaid,
    isValidPaymentUrl,
    savePaymentAttempt,
    getRemainingSeconds,
} from "../../../utils/paymentUtils";

import ReservationCountdown from "./ReservationCountdown";

import PaymentStatus from "./PaymentStatus";


function PaymentActions({
    order,
    disabled = false,
}) {
    const { user } = useAuth();

    const queryClient = useQueryClient();

    const paymentQuery =
        usePaymentDetails(order.orderId);

    const payment = paymentQuery.data;


    const initializeMutation =
        useInitializePayment();

    const verifyMutation =
        useVerifyPayment();


    const actionLock = useRef(false);

    const [cooldownUntil, setCooldownUntil] =
        useState(0);

    const [now, setNow] =
        useState(Date.now());


    useEffect(() => {
        if (cooldownUntil <= Date.now()) {
            return;
        }

        const interval = setInterval(() => {
            setNow(Date.now());
        }, 1000);

        return () => clearInterval(interval);

    }, [cooldownUntil]);


    // Refresh cart after backend reconciliation
    useEffect(() => {
        if (
            payment?.isCartReconciled &&
            isPaymentPaid(payment.paymentStatus)
        ) {
            queryClient.invalidateQueries({
                queryKey: [
                    "private",
                    "cart",
                    user?.userId,
                ],
            });
        }

    }, [
        payment?.isCartReconciled,
        payment?.paymentStatus,
        queryClient,
        user?.userId,
    ]);


    const isBusy =
        disabled ||
        initializeMutation.isPending ||
        verifyMutation.isPending;


    const isPaid = isPaymentPaid(
        payment?.paymentStatus
    );


    const requiresReconciliation =
        payment?.requiresReconciliation === true;


    const expiresAt =
        payment?.reservationExpiresAt;


    const hasActiveReservation =
        getRemainingSeconds(expiresAt) > 0;




    const canStartPayment = Boolean(
        payment &&
        !isPaid &&
        !requiresReconciliation &&
        hasActiveReservation &&
        (
            payment.canInitializePayment ||
            payment.canResumePayment ||
            payment.canRetryPayment
        )
    );


    const cooldownSeconds = Math.max(
        0,
        Math.ceil(
            (cooldownUntil - now) / 1000
        )
    );


    const canVerifyPayment = Boolean(
        payment &&
        payment.totalAttempts > 0 &&
        !isPaid &&
        cooldownSeconds === 0
    );


    const paymentButtonLabel =
        payment?.canResumePayment
            ? "Resume Payment"
            : payment?.canRetryPayment
                ? "Retry Payment"
                : "Pay Now";


    // Refresh order and payment information
    async function refreshPaymentInformation() {
        await Promise.all([
            paymentQuery.refetch(),

            queryClient.invalidateQueries({
                queryKey: [
                    "private",
                    "orders",
                    user?.userId,
                ],
            }),
        ]);
    }


    // Initialize or resume Paystack payment
    async function handleInitializePayment() {
        if (
            !canStartPayment ||
            isBusy ||
            actionLock.current
        ) {
            return;
        }

        actionLock.current = true;

        const sessionToken = getAccessToken();

        try {
            const result =
                await initializeMutation.mutateAsync({
                    orderId: order.orderId,
                    sessionToken,
                });


            if (
                !sessionToken ||
                sessionToken !== getAccessToken()
            ) {
                return;
            }


            if (
                result?.orderId !== order.orderId ||
                !result?.reference ||
                !isValidPaymentUrl(
                    result?.authorizationUrl
                )
            ) {
                toast.error(
                    "A valid payment session could not be confirmed. Check your payment status before trying again."
                );

                return;
            }


            if (
                isPaymentPaid(result.paymentStatus)
            ) {
                await refreshPaymentInformation();

                return;
            }


            if (
                getRemainingSeconds(
                    result.reservationExpiresAt
                ) === 0
            ) {
                toast.error(
                    "Your reservation time has elapsed. Check your order status."
                );

                await refreshPaymentInformation();

                return;
            }


            savePaymentAttempt(
                user.userId,
                result
            );


            window.location.assign(
                result.authorizationUrl
            );

        } catch (error) {
            if (!error?.response &&
                !initializeMutation.isError) {
                // A local storage or redirect failure
                // must not create another payment.
                await refreshPaymentInformation();
            }

        } finally {
            actionLock.current = false;
        }
    }


    // Manually verify payment
    async function handleVerifyPayment() {
        if (
            !canVerifyPayment ||
            isBusy ||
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
            const result =
                await verifyMutation.mutateAsync({
                    orderId: order.orderId,
                    sessionToken,
                });


            if (
                !sessionToken ||
                sessionToken !== getAccessToken()
            ) {
                return;
            }


            if (result.isPaymentConfirmed) {
                toast.success(
                    "Payment confirmed successfully."
                );

            } else if (
                result.requiresReconciliation
            ) {
                toast(
                    "Your payment is under review."
                );

            } else {
                toast(
                    result.message ||
                    "Payment has not been confirmed."
                );
            }

        } catch {
            // The mutation hook displays API errors.

        } finally {
            actionLock.current = false;
        }
    }


    if (paymentQuery.isPending) {
        return (
            <div className="flex items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white p-8">

                <LoaderCircle
                    size={24}
                    className="animate-spin text-blue-600"
                />

                <p className="text-sm text-slate-500">
                    Retrieving payment information...
                </p>

            </div>
        );
    }


    if (paymentQuery.isError || !payment) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5">

                <p className="text-sm text-red-700">

                    {getApiErrorMessage(
                        paymentQuery.error,
                        "Unable to retrieve payment information."
                    )}

                </p>

                <button
                    type="button"
                    onClick={refreshPaymentInformation}
                    className="mt-3 text-sm font-semibold text-red-700"
                >
                    Refresh Payment Details
                </button>

            </div>
        );
    }


    return (
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">

            <div className="flex flex-wrap items-center justify-between gap-3">

                <h2 className="text-lg font-bold text-slate-900">
                    Payment Information
                </h2>

                <PaymentStatus
                    paymentStatus={
                        payment.paymentStatus
                    }
                    requiresReconciliation={
                        requiresReconciliation
                    }
                />

            </div>


            {/* Successful payment */}
            {isPaid && (
                <div className="mt-5 rounded-lg bg-green-50 p-4">

                    <div className="flex items-center gap-2 font-semibold text-green-700">

                        <CheckCircle2 size={21} />

                        Payment Confirmed

                    </div>

                    <p className="mt-2 text-sm text-green-700">
                        Your payment has been accepted.
                    </p>

                </div>
            )}


            {/* Unresolved payment */}
            {requiresReconciliation && (
                <div className="mt-5 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">

                    <AlertCircle
                        size={21}
                        className="shrink-0 text-amber-600"
                    />

                    <div>

                        <p className="font-semibold text-amber-800">
                            Payment Under Review
                        </p>

                        <p className="mt-2 text-sm leading-relaxed text-amber-700">
                            We are checking an existing
                            payment attempt. Do not make
                            another payment until its
                            outcome has been confirmed.
                        </p>

                    </div>

                </div>
            )}


            {/* Reservation countdown */}
            {!isPaid && expiresAt && (
                <div className="mt-5">

                    <ReservationCountdown
                        expiresAt={expiresAt}
                        onExpired={
                            refreshPaymentInformation
                        }
                    />

                </div>
            )}


            {/* Payment button */}
            {canStartPayment && (
                <button
                    type="button"
                    onClick={
                        handleInitializePayment
                    }
                    disabled={
                        isBusy ||
                        paymentQuery.isFetching
                    }
                    className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3.5 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >

                    {initializeMutation.isPending
                        ? (
                            <LoaderCircle
                                size={19}
                                className="animate-spin"
                            />
                        )
                        : <CreditCard size={20} />}

                    {initializeMutation.isPending
                        ? "Preparing Payment..."
                        : paymentButtonLabel}

                </button>
            )}


            {/* Manual payment verification */}
            {!isPaid &&
                payment.totalAttempts > 0 && (

                    <button
                        type="button"
                        onClick={handleVerifyPayment}
                        disabled={
                            !canVerifyPayment ||
                            isBusy ||
                            paymentQuery.isFetching
                        }
                        className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >

                        <RefreshCw
                            size={18}
                            className={
                                verifyMutation.isPending
                                    ? "animate-spin"
                                    : ""
                            }
                        />

                        {verifyMutation.isPending
                            ? "Verifying Payment..."
                            : cooldownSeconds > 0
                                ? `Verify Again (${cooldownSeconds}s)`
                                : "Verify Payment"}

                    </button>
                )}


            {!isPaid &&
                !canStartPayment &&
                !requiresReconciliation && (

                    <p className="mt-5 text-sm text-slate-500">
                        Payment is currently unavailable
                        for this order. Refresh your order
                        information to check its status.
                    </p>
                )}


            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">

                <ShieldCheck
                    size={17}
                    className="text-green-600"
                />

                Secure payment powered by Paystack

            </div>

        </section>
    );
}

export default PaymentActions;