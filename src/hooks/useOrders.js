import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import toast from "react-hot-toast";

import { useAuth } from "./useAuth";

import { getAccessToken } from "../utils/authStorage";

import { getApiErrorMessage } from "../utils/apiError";

import {
  previewCheckout,
  checkout,
  getCustomerOrders,
  getCustomerOrderById,
  cancelCustomerOrder,
} from "../services/orderService";


// Customer-specific order query key
const orderQueryKey = (userId) => [
  "private",
  "orders",
  userId,
];


// Checkout preview
export function useCheckoutPreview({
  deliveryAddressId,
  cartVersion,
  addressSnapshot,
  enabled = true,
}) {
  const {
    user,
    isAuthenticated,
    isCustomer,
  } = useAuth();

  return useQuery({
    queryKey: [
      "private",
      "checkout-preview",
      user?.userId,
      deliveryAddressId,
      cartVersion,
      addressSnapshot,
    ],

    queryFn: ({ signal }) =>
      previewCheckout(
        {
          deliveryAddressId,

          expectedCartVersion: cartVersion,
        },
        signal
      ),

    enabled: Boolean(
      enabled &&
      isAuthenticated &&
      isCustomer &&
      user?.userId &&
      deliveryAddressId &&
      cartVersion
    ),

    staleTime: 0,

    retry: false,

    refetchOnWindowFocus: false,

    refetchOnMount: "always",
  });
}


// Create an order
export function useCheckout() {
  const queryClient = useQueryClient();

  const {
    user,
    isAuthenticated,
    isCustomer,
  } = useAuth();

  const sessionToken = getAccessToken();

  return useMutation({
    mutationKey: [
      "private",
      "checkout",
      user?.userId,
    ],

    retry: false,

    scope: {
      id: `checkout-${user?.userId}`,
    },

    mutationFn: (payload) => {
      if (
        !isAuthenticated ||
        !isCustomer ||
        !sessionToken ||
        sessionToken !== getAccessToken()
      ) {
        throw new Error(
          "Please sign in as a customer."
        );
      }

      return checkout(payload);
    },

    onSuccess: async (response) => {
      if (sessionToken !== getAccessToken()) {
        return;
      }

      const order = response.data;

      if (order?.orderId) {
        queryClient.setQueryData(
          [
            ...orderQueryKey(user?.userId),
            "details",
            order.orderId,
          ],
          order
        );
      }

      toast.success(
        response.message ||
        "Order created successfully."
      );

      await queryClient.invalidateQueries({
        queryKey: orderQueryKey(user?.userId),
      });
    },

    onError: (error) => {
      if (sessionToken !== getAccessToken()) {
        return;
      }

      toast.error(
        getApiErrorMessage(
          error,
          "Unable to complete checkout."
        )
      );
    },
  });
}


// Retrieve customer orders
export function useCustomerOrders(filters = {}) {
  const {
    user,
    isAuthenticated,
    isCustomer,
  } = useAuth();

  return useQuery({
    queryKey: [
      ...orderQueryKey(user?.userId),
      "list",
      filters,
    ],

    queryFn: ({ signal }) =>
      getCustomerOrders(filters, signal),

    enabled: Boolean(
      isAuthenticated &&
      isCustomer &&
      user?.userId
    ),

    staleTime: 0,

    refetchOnMount: "always",

    refetchOnWindowFocus: true,
  });
}


// Retrieve a specific order
export function useCustomerOrderById(orderId) {
  const {
    user,
    isAuthenticated,
    isCustomer,
  } = useAuth();

  return useQuery({
    queryKey: [
      ...orderQueryKey(user?.userId),
      "details",
      orderId,
    ],

    queryFn: ({ signal }) =>
      getCustomerOrderById(orderId, signal),

    enabled: Boolean(
      isAuthenticated &&
      isCustomer &&
      user?.userId &&
      orderId
    ),

    staleTime: 0,

    refetchOnMount: "always",
  });
}


// Cancel an eligible order
export function useCancelCustomerOrder() {
  const { user, isAuthenticated, isCustomer } = useAuth();

  const queryClient = useQueryClient();

  const userId = user?.userId;

  const sessionToken = getAccessToken();

  return useMutation({
    mutationKey: [
      "private",
      "cancel-order",
      userId,
    ],

    scope: {
      id: `cancel-order-${userId}`,
    },

    retry: false,

    mutationFn: async (orderId) => {
      if (
        !isAuthenticated ||
        !isCustomer ||
        !userId ||
        !sessionToken ||
        getAccessToken() !== sessionToken
      ) {
        throw new Error(
          "Your session has expired. Please log in again."
        );
      }

      return cancelCustomerOrder(orderId);
    },

    onSuccess: (response) => {
      if (getAccessToken() !== sessionToken) return;

      toast.success(
        response.message || "Order cancelled successfully."
      );
    },

    onError: (error) => {
      if (getAccessToken() !== sessionToken) return;

      toast.error(
        getApiErrorMessage(
          error,
          "Unable to cancel your order."
        )
      );
    },

    onSettled: async (_data, _error, orderId) => {
      if (getAccessToken() !== sessionToken) return;

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: orderQueryKey(userId),
        }),

        queryClient.invalidateQueries({
          queryKey: [
            "private",
            "cart",
            userId,
          ],
        }),

        queryClient.invalidateQueries({
          queryKey: [
            "private",
            "payments",
            userId,
            orderId,
          ],
        }),
      ]);
    },
  });
}