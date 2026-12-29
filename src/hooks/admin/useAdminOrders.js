
import {
    useMutation,
    useQuery,
    useQueryClient,
    keepPreviousData,
} from "@tanstack/react-query";

import toast from "react-hot-toast";

import {
    getAdminOrders,
    getAdminOrderById,
    updateAdminOrderStatus,
    cancelAdminOrder,
} from "../../services/admin/adminOrderService.js";

const ADMIN_ORDERS_KEY = ["private", "admin", "orders"];

const getErrorMessage = (error) => {
    return (
        error?.response?.data?.message ||
        error?.response?.data?.title ||
        error?.message ||
        "Something went wrong. Please try again."
    );
};

export const useAdminOrders = (filters = {}) => {
    return useQuery({
        queryKey: [...ADMIN_ORDERS_KEY, "list", filters],
        queryFn: ({ signal }) => getAdminOrders(filters, signal),
        placeholderData: keepPreviousData,
        retry: false,
    });
};

export const useAdminOrderById = (orderId) => {
    return useQuery({
        queryKey: [...ADMIN_ORDERS_KEY, "details", orderId],
        queryFn: ({ signal }) => getAdminOrderById(orderId, signal),
        enabled: Boolean(orderId),
        retry: false,
    });
};

export const useUpdateAdminOrderStatus = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ orderId, payload }) =>
            updateAdminOrderStatus(orderId, payload),

        onSuccess: (_, variables) => {
            toast.success("Order status updated successfully.");

            queryClient.invalidateQueries({
                queryKey: ADMIN_ORDERS_KEY,
            });

            queryClient.invalidateQueries({
                queryKey: [
                    ...ADMIN_ORDERS_KEY,
                    "details",
                    variables.orderId,
                ],
            });
        },

        onError: (error) => {
            toast.error(getErrorMessage(error));
        },
    });
};

export const useCancelAdminOrder = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (orderId) => cancelAdminOrder(orderId),

        onSuccess: (_, orderId) => {
            toast.success("Order cancelled successfully.");

            queryClient.invalidateQueries({
                queryKey: ADMIN_ORDERS_KEY,
            });

            queryClient.invalidateQueries({
                queryKey: [
                    ...ADMIN_ORDERS_KEY,
                    "details",
                    orderId,
                ],
            });
        },

        onError: (error) => {
            toast.error(getErrorMessage(error));
        },
    });
};
