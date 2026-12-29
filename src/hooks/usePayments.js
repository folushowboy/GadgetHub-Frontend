import {
    useQuery,
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";

import toast from "react-hot-toast";

import { useAuth } from "./useAuth";

import {
    getAccessToken,
} from "../utils/authStorage";

import {
    getApiErrorMessage,
} from "../utils/apiError";

import {
    initializePayment,
    verifyPayment,
    getPaymentDetails,
} from "../services/paymentService";

import {
    isPaymentPaid,
} from "../utils/paymentUtils";


// Payment query key
const paymentQueryKey = (userId, orderId) => [
    "private",
    "payments",
    userId,
    orderId,
];


// Retrieve payment details
export function usePaymentDetails(orderId) {
    const {
        user,
        isAuthenticated,
        isCustomer,
    } = useAuth();

    return useQuery({
        queryKey: paymentQueryKey(
            user?.userId,
            orderId
        ),

        queryFn: ({ signal }) =>
            getPaymentDetails(
                orderId,
                signal
            ),

        enabled: Boolean(
            isAuthenticated &&
            isCustomer &&
            user?.userId &&
            orderId
        ),

        staleTime: 0,

        retry: false,

        refetchOnMount: "always",

        refetchOnWindowFocus: true,

        refetchInterval: (query) => {
            const payment = query.state.data;

            if (!payment) return false;

            if (
                payment.requiresReconciliation ||
                (
                    isPaymentPaid(payment.paymentStatus) &&
                    !payment.isCartReconciled
                )
            ) {
                return 15000;
            }

            return false;
        },
    });
}


// Shared payment mutation
function usePaymentMutation(
    mutationFn,
    fallbackMessage
) {
    const queryClient = useQueryClient();

    const {
        user,
        isAuthenticated,
        isCustomer,
    } = useAuth();

    const userId = user?.userId;


    return useMutation({
        mutationKey: [
            "private",
            "payment-mutation",
            userId,
        ],

        scope: {
            id: `payment-${userId}`,
        },

        retry: false,


        mutationFn: ({
            orderId,
            sessionToken,
        }) => {
            if (
                !isAuthenticated ||
                !isCustomer ||
                !sessionToken ||
                sessionToken !== getAccessToken()
            ) {
                throw new Error(
                    "Your session is no longer valid."
                );
            }

            return mutationFn(orderId);
        },


        onError: (error, variables) => {
            if (
                variables.sessionToken !==
                getAccessToken()
            ) {
                return;
            }

            toast.error(
                getApiErrorMessage(
                    error,
                    fallbackMessage
                )
            );
        },


        onSettled: async (
            data,
            error,
            variables
        ) => {
            if (
                !variables.sessionToken ||
                variables.sessionToken !==
                getAccessToken()
            ) {
                return;
            }

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: paymentQueryKey(
                        userId,
                        variables.orderId
                    ),
                }),

                queryClient.invalidateQueries({
                    queryKey: [
                        "private",
                        "orders",
                        userId,
                    ],
                }),

                queryClient.invalidateQueries({
                    queryKey: [
                        "private",
                        "cart",
                        userId,
                    ],
                }),
            ]);
        },
    });
}


// Initialize payment
export function useInitializePayment() {
    return usePaymentMutation(
        initializePayment,
        "Unable to initialize payment."
    );
}


// Verify payment
export function useVerifyPayment() {
    return usePaymentMutation(
        verifyPayment,
        "Unable to verify payment."
    );
}