
import {
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";

import toast from "react-hot-toast";

import { useAuth } from "../useAuth";

import {
    previewExternalProduct,
    importExternalProduct,
} from "../../services/admin/adminProductImportService";

import {
    getAccessToken,
} from "../../utils/authStorage";

import {
    getApiErrorMessage,
} from "../../utils/apiError";


function useAdminImportMutation(mutationFunction) {
    const { user, isAuthenticated, isAdmin } = useAuth();

    const sessionToken = getAccessToken();

    return useMutation({
        retry: false,

        mutationFn: async (variables) => {
            if (
                !isAuthenticated ||
                !isAdmin ||
                !user?.userId ||
                !sessionToken ||
                sessionToken !== getAccessToken()
            ) {
                throw new Error(
                    "Your administrator session has expired."
                );
            }

            return mutationFunction(variables);
        },
    });
}


// Preview an external product
export function usePreviewExternalProduct() {
    const mutation = useAdminImportMutation(
        previewExternalProduct
    );

    const sessionToken = getAccessToken();

    return useMutation({
        mutationFn: mutation.mutateAsync,

        onError: (error) => {
            if (sessionToken !== getAccessToken()) {
                return;
            }

            toast.error(
                getApiErrorMessage(
                    error,
                    "Unable to retrieve the external product."
                )
            );
        },
    });
}


// Import an external product
export function useImportExternalProduct() {
    const { user } = useAuth();

    const queryClient = useQueryClient();

    const sessionToken = getAccessToken();

    return useMutation({
        retry: false,

        mutationFn: async (payload) => {
            if (
                !user?.userId ||
                !sessionToken ||
                sessionToken !== getAccessToken()
            ) {
                throw new Error(
                    "Your administrator session has expired."
                );
            }

            return importExternalProduct(payload);
        },

        onSuccess: async (response) => {
            if (sessionToken !== getAccessToken()) {
                return;
            }

            toast.success(
                response?.message ||
                "Product imported successfully as a draft."
            );

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: [
                        "private",
                        "admin",
                        "products",
                    ],
                }),

                queryClient.invalidateQueries({
                    queryKey: [
                        "private",
                        "admin",
                        "categories",
                    ],
                }),

                queryClient.invalidateQueries({
                    queryKey: [
                        "private",
                        "admin",
                        "brands",
                    ],
                }),

                queryClient.invalidateQueries({
                    queryKey: ["products"],
                }),

                queryClient.invalidateQueries({
                    queryKey: ["categories"],
                }),

                queryClient.invalidateQueries({
                    queryKey: ["brands"],
                }),
            ]);
        },

        onError: (error) => {
            if (sessionToken !== getAccessToken()) {
                return;
            }

            toast.error(
                getApiErrorMessage(
                    error,
                    "Unable to import this product."
                )
            );
        },
    });
}
