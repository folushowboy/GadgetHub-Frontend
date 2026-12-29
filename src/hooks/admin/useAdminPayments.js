
import {
    useMutation,
    useQuery,
    useQueryClient,
    keepPreviousData,
} from "@tanstack/react-query";

import toast from "react-hot-toast";

import {
    getAdminPayments,
    getAdminPaymentDetails,
    verifyAdminPayment,
} from "../../services/admin/adminPaymentService";

const ADMIN_PAYMENTS_KEY = ["private", "admin", "payments"];

const getErrorMessage = (error) => {
    return (
        error?.response?.data?.message ||
        error?.response?.data?.title ||
        error?.message ||
        "Something went wrong. Please try again."
    );
};

export const useAdminPayments = (filters = {}) => {
    return useQuery({
        queryKey: [...ADMIN_PAYMENTS_KEY, "list", filters],
        queryFn: ({ signal }) => getAdminPayments(filters, signal),
        placeholderData: keepPreviousData,
        retry: false,
    });
};

export const useAdminPaymentDetails = (reference) => {
    return useQuery({
        queryKey: [
            ...ADMIN_PAYMENTS_KEY,
            "details",
            reference,
        ],
        queryFn: ({ signal }) =>
            getAdminPaymentDetails(reference, signal),
        enabled: Boolean(reference),
        retry: false,
    });
};

export const useVerifyAdminPayment = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (reference) =>
            verifyAdminPayment(reference),

        onSuccess: async (response) => {
            toast.success(
                response?.message ||
                "Payment verification request completed."
            );

            // One invalidation refreshes both the payment list
            // and any currently active payment details query.
            await queryClient.invalidateQueries({
                queryKey: ADMIN_PAYMENTS_KEY,
            });
        },

        onError: (error) => {
            toast.error(getErrorMessage(error));
        },
    });
};
