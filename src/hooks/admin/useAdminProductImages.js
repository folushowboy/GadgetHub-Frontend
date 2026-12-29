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
    getAdminProductImages,
    getAdminProductImageById,
    uploadProductImage,
    updateProductImage,
    replaceProductImage,
    setPrimaryProductImage,
    deleteProductImage
} from "../../services/admin/adminProductImageService";


// ==========================================
// QUERY KEYS
// ==========================================

export const imageQueryKey = (userId, productId) => [
    "private",
    "admin",
    "product-images",
    userId,
    productId
];

const imageMutationKey = (userId, productId) => [
    "private",
    "admin",
    "image-mutation",
    userId,
    productId
];


// ==========================================
// GET ALL IMAGES
// ==========================================

export const useAdminProductImages = (productId) => {
    const {
        user,
        isAuthenticated,
        isAdmin
    } = useAuth();

    return useQuery({
        queryKey: imageQueryKey(
            user?.userId,
            productId
        ),

        queryFn: ({ signal }) =>
            getAdminProductImages(productId, signal),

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
// GET IMAGE BY ID
// ==========================================

export const useAdminProductImageById = (
    productId,
    imageId
) => {
    const {
        user,
        isAuthenticated,
        isAdmin
    } = useAuth();

    return useQuery({
        queryKey: [
            ...imageQueryKey(user?.userId, productId),
            "details",
            imageId
        ],

        queryFn: ({ signal }) =>
            getAdminProductImageById(
                productId,
                imageId,
                signal
            ),

        enabled: Boolean(
            isAuthenticated &&
            isAdmin &&
            user?.userId &&
            productId &&
            imageId
        ),

        staleTime: 0
    });
};


// ==========================================
// SHARED IMAGE MUTATION
// ==========================================

const useImageMutation = (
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
        mutationKey: imageMutationKey(
            userId,
            productId
        ),

        scope: {
            id: `admin-images-${userId}-${productId}`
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
                getApiErrorMessage(error, errorMessage)
            );
        },

        onSettled: async () => {
            if (getAccessToken() !== sessionToken) {
                return;
            }

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: imageQueryKey(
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
// UPLOAD IMAGE
// ==========================================

export const useUploadProductImage = (productId) =>
    useImageMutation(
        productId,

        ({ image, onUploadProgress }) =>
            uploadProductImage(
                productId,
                image,
                onUploadProgress
            ),

        "Image uploaded successfully.",
        "Unable to upload image."
    );


// ==========================================
// UPDATE IMAGE INFORMATION
// ==========================================

export const useUpdateProductImage = (productId) =>
    useImageMutation(
        productId,

        ({ imageId, image }) =>
            updateProductImage(
                productId,
                imageId,
                image
            ),

        "Image updated successfully.",
        "Unable to update image."
    );


// ==========================================
// REPLACE IMAGE
// ==========================================

export const useReplaceProductImage = (productId) =>
    useImageMutation(
        productId,

        ({ imageId, file, onUploadProgress }) =>
            replaceProductImage(
                productId,
                imageId,
                file,
                onUploadProgress
            ),

        "Image replaced successfully.",
        "Unable to replace image."
    );


// ==========================================
// SET PRIMARY IMAGE
// ==========================================

export const useSetPrimaryProductImage = (productId) =>
    useImageMutation(
        productId,

        (imageId) =>
            setPrimaryProductImage(productId, imageId),

        "Primary image updated successfully.",
        "Unable to set primary image."
    );


// ==========================================
// DELETE IMAGE
// ==========================================

export const useDeleteProductImage = (productId) =>
    useImageMutation(
        productId,

        (imageId) =>
            deleteProductImage(productId, imageId),

        "Image deleted successfully.",
        "Unable to delete image."
    );


// ==========================================
// MUTATION STATUS
// ==========================================

export const useIsImageUpdating = (productId) => {
    const { user } = useAuth();

    return useIsMutating({
        mutationKey: imageMutationKey(
            user?.userId,
            productId
        )
    }) > 0;
};