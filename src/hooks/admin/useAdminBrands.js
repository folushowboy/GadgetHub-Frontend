import {
    useQuery,
    useMutation,
    useQueryClient,
    useIsMutating,
} from "@tanstack/react-query";

import toast from "react-hot-toast";

import { useAuth } from "../useAuth";
import { getAccessToken } from "../../utils/authStorage";
import { getApiErrorMessage } from "../../utils/apiError";

import {
    getAdminBrands,
    getAdminBrandById,
    createBrand,
    updateBrand,
    deactivateBrand,
} from "../../services/admin/adminBrandService";


// Query keys
const brandQueryKey = (userId) => [
    "private",
    "admin",
    "brands",
    userId,
];

const brandMutationKey = (userId) => [
    "private",
    "admin",
    "brand-mutation",
    userId,
];


// Retrieve all brands
export function useAdminBrands() {
    const { user, isAuthenticated, isAdmin } = useAuth();

    return useQuery({
        queryKey: brandQueryKey(user?.userId),

        queryFn: ({ signal }) =>
            getAdminBrands(signal),

        enabled: Boolean(
            isAuthenticated &&
            isAdmin &&
            user?.userId
        ),

        staleTime: 0,

        refetchOnMount: "always",

        refetchOnWindowFocus: true,
    });
}


// Retrieve a specific brand
export function useAdminBrandById(brandId) {
    const { user, isAuthenticated, isAdmin } = useAuth();

    return useQuery({
        queryKey: [
            ...brandQueryKey(user?.userId),
            "details",
            brandId,
        ],

        queryFn: ({ signal }) =>
            getAdminBrandById(brandId, signal),

        enabled: Boolean(
            isAuthenticated &&
            isAdmin &&
            user?.userId &&
            brandId
        ),

        staleTime: 0,
    });
}


// Reusable brand mutation
function useBrandMutation(mutationFunction, successMessage) {
    const { user, isAuthenticated, isAdmin } = useAuth();

    const queryClient = useQueryClient();

    const userId = user?.userId;

    const sessionToken = getAccessToken();

    return useMutation({
        mutationKey: brandMutationKey(userId),

        scope: {
            id: `admin-brands-${userId}`,
        },

        retry: false,

        mutationFn: async (variables) => {
            if (
                !isAuthenticated ||
                !isAdmin ||
                !userId ||
                !sessionToken ||
                sessionToken !== getAccessToken()
            ) {
                throw new Error(
                    "Your administrator session has expired."
                );
            }

            return mutationFunction(variables);
        },

        onSuccess: (response) => {
            if (sessionToken !== getAccessToken()) {
                return;
            }

            toast.success(
                response?.message || successMessage
            );
        },

        onError: (error) => {
            if (sessionToken !== getAccessToken()) {
                return;
            }

            toast.error(
                getApiErrorMessage(error)
            );
        },

        onSettled: async () => {
            if (sessionToken !== getAccessToken()) {
                return;
            }

            // Refresh admin brands and related catalogue data
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: brandQueryKey(userId),
                }),

                queryClient.invalidateQueries({
                    queryKey: ["brands"],
                }),

                queryClient.invalidateQueries({
                    queryKey: ["products"],
                }),
            ]);
        },
    });
}


// Create brand
export function useCreateBrand() {
    return useBrandMutation(
        createBrand,
        "Brand created successfully."
    );
}


// Update brand
export function useUpdateBrand() {
    return useBrandMutation(
        ({ brandId, brand }) =>
            updateBrand(brandId, brand),

        "Brand updated successfully."
    );
}


// Deactivate brand
export function useDeactivateBrand() {
    return useBrandMutation(
        deactivateBrand,
        "Brand deactivated successfully."
    );
}


// Check whether any brand mutation is running
export function useIsBrandUpdating() {
    const { user } = useAuth();

    return useIsMutating({
        mutationKey: brandMutationKey(user?.userId),
    }) > 0;
}