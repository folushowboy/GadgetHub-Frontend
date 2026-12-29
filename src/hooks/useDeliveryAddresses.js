import {
  useQuery,
  useMutation,
  useQueryClient,
  useIsMutating,
} from "@tanstack/react-query";

import toast from "react-hot-toast";

import { useAuth } from "./useAuth";

import { getAccessToken } from "../utils/authStorage";

import { getApiErrorMessage } from "../utils/apiError";

import {
  getDeliveryAddresses,
  getDeliveryAddressById,
  createDeliveryAddress,
  updateDeliveryAddress,
  setDefaultDeliveryAddress,
  deleteDeliveryAddress,
} from "../services/deliveryAddressService";


// Customer-specific delivery address query key
const addressQueryKey = (userId) => [
  "private",
  "delivery-addresses",
  userId,
];


// Retrieve all delivery addresses
export function useDeliveryAddresses() {
  const {
    user,
    isAuthenticated,
    isCustomer,
  } = useAuth();

  return useQuery({
    queryKey: addressQueryKey(user?.userId),

    queryFn: ({ signal }) =>
      getDeliveryAddresses(signal),

    enabled: Boolean(
      isAuthenticated &&
      isCustomer &&
      user?.userId
    ),

    staleTime: 1000 * 60,
  });
}


// Retrieve a specific delivery address
export function useDeliveryAddressById(addressId) {
  const {
    user,
    isAuthenticated,
    isCustomer,
  } = useAuth();

  return useQuery({
    queryKey: [
      ...addressQueryKey(user?.userId),
      addressId,
    ],

    queryFn: ({ signal }) =>
      getDeliveryAddressById(
        addressId,
        signal
      ),

    enabled: Boolean(
      isAuthenticated &&
      isCustomer &&
      user?.userId &&
      addressId
    ),
  });
}


// Shared delivery address mutation
function useAddressMutation(
  mutationFn,
  fallbackSuccessMessage
) {
  const queryClient = useQueryClient();

  const {
    user,
    isAuthenticated,
    isCustomer,
  } = useAuth();

  const queryKey = addressQueryKey(user?.userId);

  const sessionToken = getAccessToken();

  return useMutation({
    mutationKey: queryKey,

    scope: {
      id: `delivery-addresses-${user?.userId}`,
    },

    retry: false,

    mutationFn: (variables) => {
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

      return mutationFn(variables);
    },

    onSuccess: (response) => {
      if (
        sessionToken !== getAccessToken()
      ) {
        return;
      }

      toast.success(
        response?.message ||
        fallbackSuccessMessage
      );
    },

    onError: (error) => {
      if (
        sessionToken !== getAccessToken()
      ) {
        return;
      }

      toast.error(
        getApiErrorMessage(
          error,
          "Unable to complete the address operation."
        )
      );
    },

    onSettled: async () => {
      if (
        sessionToken &&
        sessionToken === getAccessToken()
      ) {
        await queryClient.invalidateQueries({
          queryKey,
        });
      }
    },
  });
}


// Create a delivery address
export function useCreateDeliveryAddress() {
  return useAddressMutation(
    createDeliveryAddress,
    "Delivery address created successfully."
  );
}


// Update a delivery address
export function useUpdateDeliveryAddress() {
  return useAddressMutation(
    ({ addressId, address }) =>
      updateDeliveryAddress(
        addressId,
        address
      ),

    "Delivery address updated successfully."
  );
}


// Set the default delivery address
export function useSetDefaultDeliveryAddress() {
  return useAddressMutation(
    setDefaultDeliveryAddress,
    "Default delivery address updated successfully."
  );
}


// Delete a delivery address
export function useDeleteDeliveryAddress() {
  return useAddressMutation(
    deleteDeliveryAddress,
    "Delivery address deleted successfully."
  );
}


// Check whether an address operation is in progress
export function useIsAddressUpdating() {
  const { user } = useAuth();

  const activeMutations = useIsMutating({
    mutationKey: addressQueryKey(user?.userId),
    exact: true,
  });

  return activeMutations > 0;
}