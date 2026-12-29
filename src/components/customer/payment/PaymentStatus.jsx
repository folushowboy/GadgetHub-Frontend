import {
    CheckCircle2,
    Clock,
    AlertCircle,
    XCircle,
} from "lucide-react";

import {
    getPaymentStatus,
} from "../../../utils/paymentUtils";


function PaymentStatus({
    paymentStatus,
    requiresReconciliation = false,
}) {
    const status =
        getPaymentStatus(paymentStatus);


    if (requiresReconciliation) {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-700">

                <AlertCircle size={15} />

                Payment Under Review

            </span>
        );
    }


    const configurations = {
        Paid: {
            label: "Paid",
            icon: CheckCircle2,
            className:
                "bg-green-100 text-green-700",
        },

        Pending: {
            label: "Awaiting Payment",
            icon: Clock,
            className:
                "bg-amber-100 text-amber-700",
        },

        Failed: {
            label: "Payment Failed",
            icon: XCircle,
            className:
                "bg-red-100 text-red-700",
        },

        Unknown: {
            label: "Status Unavailable",
            icon: AlertCircle,
            className:
                "bg-slate-100 text-slate-600",
        },
    };


    const configuration =
        configurations[status] ??
        configurations.Unknown;

    const Icon = configuration.icon;


    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${configuration.className}`}
        >

            <Icon size={15} />

            {configuration.label}

        </span>
    );
}

export default PaymentStatus;