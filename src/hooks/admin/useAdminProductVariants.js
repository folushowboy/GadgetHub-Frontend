
import {
    useQuery,
    useMutation,
    useQueryClient,
    useIsMutating
} from "@tanstack/react-query";

import toast from "react-hot-toast";

import { useAuth } from "../useAuth";

import { getAccessToken } from "../../utils/authStorage";
import { getApiErrorMessage } from "../../utils/apiError";

import {
    adminProductQueryKey
} from "./useAdminProducts";

import {
    adminInventoryQueryKey
} from "./useAdminInventory";

import {
    getAdminProductVariants,
    getAdminProductVariantById,
    createProductVariant,
    updateProductVariant,
    updateProductVariantStock,
    activateProductVariant,
    deactivateProductVariant
} from "../../services/admin/adminProductVariantService";


// ==========================================
// QUERY KEYS
// ==========================================

export const variantQueryKey = (userId, productId) => [
    "private",
    "admin",
    "product-variants",
    userId,
    productId
];

const variantMutationKey = (userId, productId) => [
    "private",
    "admin",
    "variant-mutation",
    userId,
    productId
];


// ==========================================
// GET ALL VARIANTS
// ==========================================

export const useAdminProductVariants = (productId) => {
    const { user, isAuthenticated, isAdmin } = useAuth();

    return useQuery({
        queryKey: variantQueryKey(user?.userId, productId),

        queryFn: ({ signal }) =>
            getAdminProductVariants(productId, signal),

        enabled: Boolean(
            isAuthenticated &&
            isAdmin &&
            user?.userId &&
            productId
        ),

        staleTime: 0,
        refetchOnMount: "always",
        refetchOnWindowFocus: true
    });
};


// ==========================================
// GET VARIANT BY ID
// ==========================================

export const useAdminProductVariantById = (
    productId,
    variantId
) => {
    const { user, isAuthenticated, isAdmin } = useAuth();

    return useQuery({
        queryKey: [
            ...variantQueryKey(user?.userId, productId),
            "details",
            variantId
        ],

        queryFn: ({ signal }) =>
            getAdminProductVariantById(
                productId,
                variantId,
                signal
            ),

        enabled: Boolean(
            isAuthenticated &&
            isAdmin &&
            user?.userId &&
            productId &&
            variantId
        ),

        staleTime: 0
    });
};


// ==========================================
// SHARED MUTATION
// ==========================================

const useVariantMutation = (
    productId,
    mutationFn,
    successMessage,
    errorMessage
) => {
    const queryClient = useQueryClient();

    const { user, isAuthenticated, isAdmin } = useAuth();

    const userId = user?.userId;
    const sessionToken = getAccessToken();

    return useMutation({
        mutationKey: variantMutationKey(userId, productId),

        scope: {
            id: `admin-variants-${userId}-${productId}`
        },

        retry: false,

        mutationFn: async (variables) => {
            if (
                !isAuthenticated ||
                !isAdmin ||
                !userId ||
                !productId ||
                !sessionToken ||
                getAccessToken() !== sessionToken
            ) {
                throw new Error(
                    "Your session has expired. Please sign in again."
                );
            }

            return mutationFn(variables);
        },

        onSuccess: (response) => {
            if (getAccessToken() !== sessionToken) return;

            toast.success(
                response?.message || successMessage
            );
        },

        onError: (error) => {
            if (getAccessToken() !== sessionToken) return;

            toast.error(
                getApiErrorMessage(error, errorMessage)
            );
        },

        onSettled: async () => {
            if (getAccessToken() !== sessionToken) return;

            await Promise.all([
                // Refresh this product's variants.
                queryClient.invalidateQueries({
                    queryKey: variantQueryKey(
                        userId,
                        productId
                    )
                }),

                // Refresh admin product lists and details.
                queryClient.invalidateQueries({
                    queryKey: adminProductQueryKey(userId)
                }),

                // Refresh inventory.
                queryClient.invalidateQueries({
                    queryKey: adminInventoryQueryKey(userId)
                }),

                // Refresh public storefront product queries.
                queryClient.invalidateQueries({
                    queryKey: ["products"]
                })
            ]);
        }
    });
};


// ==========================================
// CREATE VARIANT
// ==========================================

export const useCreateProductVariant = (productId) =>
    useVariantMutation(
        productId,

        (variant) =>
            createProductVariant(productId, variant),

        "Variant created successfully.",
        "Unable to create variant."
    );


// ==========================================
// UPDATE VARIANT
// ==========================================

export const useUpdateProductVariant = (productId) =>
    useVariantMutation(
        productId,

        ({ variantId, variant }) =>
            updateProductVariant(
                productId,
                variantId,
                variant
            ),

        "Variant updated successfully.",
        "Unable to update variant."
    );


// ==========================================
// UPDATE STOCK
// ==========================================

export const useUpdateProductVariantStock = (productId) =>
    useVariantMutation(
        productId,

        ({ variantId, stock }) =>
            updateProductVariantStock(
                productId,
                variantId,
                stock
            ),

        "Stock updated successfully.",
        "Unable to update stock."
    );


// ==========================================
// ACTIVATE VARIANT
// ==========================================

export const useActivateProductVariant = (productId) =>
    useVariantMutation(
        productId,

        (variantId) =>
            activateProductVariant(productId, variantId),

        "Variant activated successfully.",
        "Unable to activate variant."
    );


// ==========================================
// DEACTIVATE VARIANT
// ==========================================

export const useDeactivateProductVariant = (productId) =>
    useVariantMutation(
        productId,

        (variantId) =>
            deactivateProductVariant(productId, variantId),

        "Variant deactivated successfully.",
        "Unable to deactivate variant."
    );


// ==========================================
// MUTATION STATUS
// ==========================================

export const useIsVariantUpdating = (productId) => {
    const { user } = useAuth();

    return useIsMutating({
        mutationKey: variantMutationKey(
            user?.userId,
            productId
        )
    }) > 0;
};
