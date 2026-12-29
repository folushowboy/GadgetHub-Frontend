import {
    useQuery,
    useMutation,
    useQueryClient,
    useIsMutating,
    keepPreviousData,
} from "@tanstack/react-query";

import toast from "react-hot-toast";

import { useAuth } from "../useAuth";

import { getAccessToken } from "../../utils/authStorage";
import { getApiErrorMessage } from "../../utils/apiError";

import {
    getAdminProducts,
    getAdminProductById,
    createProduct,
    updateProduct,
    publishProduct,
    deactivateProduct,
} from "../../services/admin/adminProductService";


// ==================================================
// QUERY KEYS
// ==================================================

export const adminProductQueryKey = (userId) => [
    "private",
    "admin",
    "products",
    userId,
];

export const adminProductDetailsKey = (userId, productId) => [
    ...adminProductQueryKey(userId),
    "details",
    productId,
];

const productMutationKey = (userId) => [
    "private",
    "admin",
    "product-mutation",
    userId,
];


// ==================================================
// PRODUCT QUERIES
// ==================================================

export function useAdminProducts(filters = {}) {
    const {
        user,
        isAuthenticated,
        isAdmin,
    } = useAuth();

    return useQuery({
        queryKey: [
            ...adminProductQueryKey(user?.userId),
            "list",
            filters,
        ],

        queryFn: ({ signal }) =>
            getAdminProducts(filters, signal),

        enabled: Boolean(
            isAuthenticated &&
            isAdmin &&
            user?.userId
        ),

        staleTime: 0,

        refetchOnMount: "always",

        refetchOnWindowFocus: true,

        placeholderData: keepPreviousData,
    });
}


export function useAdminProductById(productId) {
    const {
        user,
        isAuthenticated,
        isAdmin,
    } = useAuth();

    return useQuery({
        queryKey: adminProductDetailsKey(
            user?.userId,
            productId
        ),

        queryFn: ({ signal }) =>
            getAdminProductById(productId, signal),

        enabled: Boolean(
            isAuthenticated &&
            isAdmin &&
            user?.userId &&
            productId
        ),

        staleTime: 0,

        refetchOnMount: "always",

        refetchOnWindowFocus: true,
    });
}


// ==================================================
// REUSABLE PRODUCT MUTATION
// ==================================================

function useProductMutation(
    mutationFunction,
    successMessage
) {
    const {
        user,
        isAuthenticated,
        isAdmin,
    } = useAuth();

    const queryClient = useQueryClient();

    const userId = user?.userId;

    const sessionToken = getAccessToken();

    return useMutation({
        mutationKey: productMutationKey(userId),

        scope: {
            id: `admin-products-${userId}`,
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

            const product = response?.data;

            if (product?.id) {
                queryClient.setQueryData(
                    adminProductDetailsKey(
                        userId,
                        product.id
                    ),
                    product
                );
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

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: adminProductQueryKey(userId),
                }),

                queryClient.invalidateQueries({
                    queryKey: ["products"],
                }),
            ]);
        },
    });
}


// ==================================================
// PRODUCT MUTATIONS
// ==================================================

export function useCreateProduct() {
    return useProductMutation(
        createProduct,
        "Product created successfully."
    );
}


export function useUpdateProduct() {
    return useProductMutation(
        ({ productId, product }) =>
            updateProduct(productId, product),

        "Product updated successfully."
    );
}


export function usePublishProduct() {
    return useProductMutation(
        publishProduct,
        "Product published successfully."
    );
}


export function useDeactivateProduct() {
    return useProductMutation(
        deactivateProduct,
        "Product deactivated successfully."
    );
}


export function useIsProductUpdating() {
    const { user } = useAuth();

    return useIsMutating({
        mutationKey: productMutationKey(user?.userId),
    }) > 0;
}