import {
    useQuery,
    useMutation,
    useQueryClient,
    useIsMutating
} from "@tanstack/react-query";

import toast from "react-hot-toast";

import { useAuth } from "../useAuth";

import {
    getAccessToken
} from "../../utils/authStorage";

import {
    getApiErrorMessage
} from "../../utils/apiError";

import {
    adminProductQueryKey
} from "./useAdminProducts";

import {
    getAdminProductSpecifications,
    getAdminProductSpecificationById,
    createProductSpecification,
    bulkCreateProductSpecifications,
    updateProductSpecification,
    deleteProductSpecification
} from "../../services/admin/adminProductSpecificationService";


// ==========================================
// QUERY KEYS
// ==========================================

export const specificationQueryKey = (
    userId,
    productId
) => [
    "private",
    "admin",
    "product-specifications",
    userId,
    productId
];

const specificationMutationKey = (
    userId,
    productId
) => [
    "private",
    "admin",
    "specification-mutation",
    userId,
    productId
];


// ==========================================
// GET ALL SPECIFICATIONS
// ==========================================

export const useAdminProductSpecifications = (
    productId
) => {
    const {
        user,
        isAuthenticated,
        isAdmin
    } = useAuth();

    return useQuery({
        queryKey: specificationQueryKey(
            user?.userId,
            productId
        ),

        queryFn: ({ signal }) =>
            getAdminProductSpecifications(
                productId,
                signal
            ),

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
// GET SPECIFICATION BY ID
// ==========================================

export const useAdminProductSpecificationById = (
    productId,
    specificationId
) => {
    const {
        user,
        isAuthenticated,
        isAdmin
    } = useAuth();

    return useQuery({
        queryKey: [
            ...specificationQueryKey(
                user?.userId,
                productId
            ),
            "details",
            specificationId
        ],

        queryFn: ({ signal }) =>
            getAdminProductSpecificationById(
                productId,
                specificationId,
                signal
            ),

        enabled: Boolean(
            isAuthenticated &&
            isAdmin &&
            user?.userId &&
            productId &&
            specificationId
        ),

        staleTime: 0
    });
};


// ==========================================
// SHARED SPECIFICATION MUTATION
// ==========================================

const useSpecificationMutation = (
    productId,
    mutationFn,
    successMessage,
    errorMessage
) => {
    const queryClient = useQueryClient();

    const {
        user,
        isAuthenticated,
        isAdmin
    } = useAuth();

    const userId = user?.userId;
    const sessionToken = getAccessToken();

    return useMutation({
        mutationKey: specificationMutationKey(
            userId,
            productId
        ),

        scope: {
            id: `admin-specifications-${userId}-${productId}`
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
            if (getAccessToken() !== sessionToken) {
                return;
            }

            toast.success(
                response?.message || successMessage
            );
        },

        onError: (error) => {
            if (getAccessToken() !== sessionToken) {
                return;
            }

            toast.error(
                getApiErrorMessage(
                    error,
                    errorMessage
                )
            );
        },

        onSettled: async () => {
            if (getAccessToken() !== sessionToken) {
                return;
            }

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: specificationQueryKey(
                        userId,
                        productId
                    )
                }),

                queryClient.invalidateQueries({
                    queryKey: adminProductQueryKey(
                        userId
                    )
                }),

                queryClient.invalidateQueries({
                    queryKey: ["products"]
                })
            ]);
        }
    });
};


// ==========================================
// CREATE SPECIFICATION
// ==========================================

export const useCreateProductSpecification = (
    productId
) =>
    useSpecificationMutation(
        productId,

        (specification) =>
            createProductSpecification(
                productId,
                specification
            ),

        "Specification created successfully.",
        "Unable to create specification."
    );


// ==========================================
// BULK CREATE SPECIFICATIONS
// ==========================================

export const useBulkCreateProductSpecifications = (
    productId
) =>
    useSpecificationMutation(
        productId,

        (specifications) =>
            bulkCreateProductSpecifications(
                productId,
                specifications
            ),

        "Specifications created successfully.",
        "Unable to create specifications."
    );


// ==========================================
// UPDATE SPECIFICATION
// ==========================================

export const useUpdateProductSpecification = (
    productId
) =>
    useSpecificationMutation(
        productId,

        ({ specificationId, specification }) =>
            updateProductSpecification(
                productId,
                specificationId,
                specification
            ),

        "Specification updated successfully.",
        "Unable to update specification."
    );


// ==========================================
// DELETE SPECIFICATION
// ==========================================

export const useDeleteProductSpecification = (
    productId
) =>
    useSpecificationMutation(
        productId,

        (specificationId) =>
            deleteProductSpecification(
                productId,
                specificationId
            ),

        "Specification deleted successfully.",
        "Unable to delete specification."
    );


// ==========================================
// MUTATION STATUS
// ==========================================

export const useIsSpecificationUpdating = (
    productId
) => {
    const { user } = useAuth();

    return useIsMutating({
        mutationKey: specificationMutationKey(
            user?.userId,
            productId
        )
    }) > 0;
};