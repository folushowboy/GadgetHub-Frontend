import {
    useState,
    useEffect,
    useRef,
} from "react";

import { Clock } from "lucide-react";

import {
    getRemainingSeconds,
} from "../../../utils/paymentUtils";


function ReservationCountdown({
    expiresAt,
    onExpired,
}) {
    const [remaining, setRemaining] =
        useState(
            () => getRemainingSeconds(expiresAt)
        );

    const notifiedRef = useRef(false);

    const onExpiredRef = useRef(onExpired);


    useEffect(() => {
        onExpiredRef.current = onExpired;
    }, [onExpired]);


    useEffect(() => {
        notifiedRef.current = false;

        function updateCountdown() {
            const seconds =
                getRemainingSeconds(expiresAt);

            setRemaining(seconds);

            if (
                seconds === 0 &&
                !notifiedRef.current
            ) {
                notifiedRef.current = true;

                onExpiredRef.current?.();
            }
        }

        updateCountdown();

        const interval = setInterval(
            updateCountdown,
            1000
        );

        return () => clearInterval(interval);

    }, [expiresAt]);


    if (!expiresAt) return null;


    const minutes = Math.floor(
        remaining / 60
    );

    const seconds = remaining % 60;


    const formattedTime =
        `${String(minutes).padStart(2, "0")}:` +
        `${String(seconds).padStart(2, "0")}`;


    const isExpired = remaining === 0;

    const isUrgent = remaining <= 120;


    return (
        <div
            className={`rounded-xl border p-4 ${
                isUrgent
                    ? "border-red-200 bg-red-50"
                    : "border-amber-200 bg-amber-50"
            }`}
        >

            <div className="flex items-center gap-3">

                <Clock
                    size={25}
                    className={
                        isUrgent
                            ? "text-red-600"
                            : "text-amber-600"
                    }
                />

                <div>

                    <p className="text-sm font-medium text-slate-700">

                        {isExpired
                            ? "Reservation time elapsed"
                            : "Reservation expires in"}

                    </p>

                    <p
                        className={`mt-1 text-2xl font-bold tabular-nums ${
                            isUrgent
                                ? "text-red-600"
                                : "text-amber-700"
                        }`}
                    >
                        {formattedTime}
                    </p>

                </div>

            </div>


            <p className="mt-3 text-xs leading-relaxed text-slate-600">

                {isExpired
                    ? "Checking the latest order and payment status."
                    : "Complete payment before your reservation expires."}

            </p>

        </div>
    );
}

export default ReservationCountdown;