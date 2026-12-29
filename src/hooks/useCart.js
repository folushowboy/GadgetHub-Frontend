import {
  useQuery,
  useMutation,
  useQueryClient,
  useIsMutating,
} from "@tanstack/react-query";

import toast from "react-hot-toast";

import { useAuth } from "./useAuth";

import {
  getAccessToken,
} from "../utils/authStorage";

import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from "../services/cartService";


// Customer-specific cart query key
const cartQueryKey = (customerId) => [
  "private",
  "cart",
  customerId,
];


// Retrieve the customer's cart
export function useCart() {
  const {
    user,
    isAuthenticated,
    isCustomer,
  } = useAuth();

  return useQuery({
    queryKey: cartQueryKey(user?.userId),

    queryFn: ({ signal }) => getCart(signal),

    enabled: Boolean(
      isAuthenticated &&
      isCustomer &&
      user?.userId
    ),

    staleTime: 0,

    refetchOnWindowFocus: true,
  });
}


// Shared cart mutation configuration
function useCartMutation(
  mutationFn,
  successMessage
) {
  const queryClient = useQueryClient();

  const {
    user,
    isAuthenticated,
    isCustomer,
  } = useAuth();

  const queryKey = cartQueryKey(user?.userId);

  const sessionToken = getAccessToken();

  return useMutation({
    mutationKey: queryKey,

    scope: {
      id: `cart-${user?.userId}`,
    },

    mutationFn: (variables) => {
      if (
        !isAuthenticated ||
        !isCustomer ||
        !sessionToken ||
        sessionToken !== getAccessToken()
      ) {
        throw new Error(
          "Please log in as a customer."
        );
      }

      return mutationFn(variables);
    },

    onMutate: async () => {
      await queryClient.cancelQueries({
        queryKey,
        exact: true,
      });
    },

    onSuccess: async (updatedCart) => {
      // Ignore responses from an expired or previous session
      if (
        !sessionToken ||
        sessionToken !== getAccessToken()
      ) {
        return;
      }

      await queryClient.cancelQueries({
        queryKey,
        exact: true,
      });

      if (sessionToken !== getAccessToken()) {
        return;
      }

      queryClient.setQueryData(
        queryKey,
        updatedCart
      );

      if (successMessage) {
        toast.success(successMessage);
      }
    },

    onError: async (error) => {
      if (
        sessionToken &&
        sessionToken !== getAccessToken()
      ) {
        return;
      }

      const status = error.response?.status;

      const message =
        error.response?.data?.message;

      if (status === 409) {
        await queryClient.invalidateQueries({
          queryKey,
          exact: true,
        });

        toast.error(
          message ||
          "Your cart has changed. Please try again."
        );

        return;
      }

      toast.error(
        message ||
        (error.response
          ? "Unable to update your cart."
          : "Unable to complete the cart request.")
      );
    },

    onSettled: async () => {
      if (
        sessionToken &&
        sessionToken === getAccessToken()
      ) {
        await queryClient.invalidateQueries({
          queryKey,
          exact: true,
        });
      }
    },
  });
}


// Add a product variant
export function useAddToCart() {
  return useCartMutation(
    addToCart,
    "Product added to cart."
  );
}


// Update a cart item's quantity
export function useUpdateCartItem() {
  return useCartMutation(
    ({
      productVariantId,
      quantity,
      expectedCartVersion,
    }) =>
      updateCartItem(productVariantId, {
        quantity,
        expectedCartVersion,
      })
  );
}


// Remove a cart item
export function useRemoveCartItem() {
  return useCartMutation(
    removeCartItem,
    "Item removed from cart."
  );
}


// Clear the cart
export function useClearCart() {
  return useCartMutation(
    clearCart,
    "Cart cleared successfully."
  );
}

// Check whether any cart operation is in progress
export function useIsCartUpdating() {
  const { user } = useAuth();

  const activeMutations = useIsMutating({
    mutationKey: cartQueryKey(user?.userId),
    exact: true,
  });

  return activeMutations > 0;
}

