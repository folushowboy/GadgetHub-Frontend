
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
  getWishlist,
  getWishlistStatus,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
} from "../services/wishlistService";


// Customer-specific wishlist query key
const wishlistQueryKey = (customerId) => [
  "private",
  "wishlist",
  customerId,
];


// Retrieve the customer's wishlist
export function useWishlist() {
  const {
    user,
    isAuthenticated,
    isCustomer,
  } = useAuth();

  return useQuery({
    queryKey: wishlistQueryKey(user?.userId),

    queryFn: ({ signal }) => getWishlist(signal),

    enabled: Boolean(
      isAuthenticated &&
      isCustomer &&
      user?.userId
    ),

    staleTime: 0,

    refetchOnWindowFocus: true,
  });
}


// Check whether a particular product is wishlisted
export function useWishlistStatus(productId) {
  const {
    user,
    isAuthenticated,
    isCustomer,
  } = useAuth();

  return useQuery({
    queryKey: [
      ...wishlistQueryKey(user?.userId),
      "status",
      productId,
    ],

    queryFn: ({ signal }) =>
      getWishlistStatus(productId, signal),

    enabled: Boolean(
      isAuthenticated &&
      isCustomer &&
      user?.userId &&
      productId
    ),

    staleTime: 0,
  });
}


// Shared wishlist mutation configuration
function useWishlistMutation(
  mutationFn,
  successMessage
) {
  const queryClient = useQueryClient();

  const {
    user,
    isAuthenticated,
    isCustomer,
  } = useAuth();

  const queryKey = wishlistQueryKey(user?.userId);

  const sessionToken = getAccessToken();

  return useMutation({
    mutationKey: queryKey,

    scope: {
      id: `wishlist-${user?.userId}`,
    },

    mutationFn: (variables) => {
      if (
        !isAuthenticated ||
        !isCustomer ||
        !user?.userId ||
        !sessionToken ||
        sessionToken !== getAccessToken()
      ) {
        throw new Error(
          "Please log in as a customer to manage your wishlist."
        );
      }

      return mutationFn(variables);
    },

    onSuccess: async () => {
      if (
        !sessionToken ||
        sessionToken !== getAccessToken()
      ) {
        return;
      }

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey,
          exact: true,
        }),

        queryClient.invalidateQueries({
          queryKey: [
            ...queryKey,
            "status",
          ],
        }),
      ]);

      if (successMessage) {
        toast.success(successMessage);
      }
    },

    onError: (error) => {
      if (
        sessionToken &&
        sessionToken !== getAccessToken()
      ) {
        return;
      }

      toast.error(
        error.response?.data?.message ||
        error.message ||
        "Unable to update your wishlist."
      );
    },
  });
}


// Add a product
export function useAddToWishlist() {
  return useWishlistMutation(
    addToWishlist,
    "Product added to wishlist."
  );
}


// Remove a product
export function useRemoveFromWishlist() {
  return useWishlistMutation(
    removeFromWishlist,
    "Product removed from wishlist."
  );
}


// Clear the wishlist
export function useClearWishlist() {
  return useWishlistMutation(
    clearWishlist,
    "Wishlist cleared successfully."
  );
}
