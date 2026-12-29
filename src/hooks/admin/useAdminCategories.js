import {
    useQuery,
    useMutation,
    useQueryClient,
    useIsMutating,
} from "@tanstack/react-query";

import toast from "react-hot-toast";

import { useAuth } from "../useAuth";

import {
    getAdminCategories,
    getAdminCategoryById,
    createCategory,
    updateCategory,
    deactivateCategory,
} from "../../services/admin/adminCategoryService";

import {
    getApiErrorMessage,
} from "../../utils/apiError";

import {
    getAccessToken,
} from "../../utils/authStorage";


// ==========================================
// QUERY KEYS
// ==========================================

export const adminCategoryQueryKey = (userId) => [
    "private",
    "admin",
    "categories",
    userId,
];

const categoryMutationKey = (userId) => [
    "private",
    "admin",
    "category-mutation",
    userId,
];


// ==========================================
// GET ALL CATEGORIES
// ==========================================

export function useAdminCategories() {
    const { user, isAuthenticated, isAdmin } = useAuth();

    return useQuery({
        queryKey: adminCategoryQueryKey(user?.userId),

        queryFn: ({ signal }) =>
            getAdminCategories(signal),

        enabled: Boolean(
            isAuthenticated &&
            isAdmin &&
            user?.userId
        ),

        staleTime: 60 * 1000,

        refetchOnMount: "always",

        refetchOnWindowFocus: true,
    });
}


// ==========================================
// GET CATEGORY BY ID
// ==========================================

export function useAdminCategoryById(categoryId) {
    const { user, isAuthenticated, isAdmin } = useAuth();

    return useQuery({
        queryKey: [
            ...adminCategoryQueryKey(user?.userId),
            "details",
            categoryId,
        ],

        queryFn: ({ signal }) =>
            getAdminCategoryById(categoryId, signal),

        enabled: Boolean(
            isAuthenticated &&
            isAdmin &&
            user?.userId &&
            categoryId
        ),

        staleTime: 0,

        refetchOnMount: "always",
    });
}


// ==========================================
// SHARED CATEGORY MUTATION
// ==========================================

function useCategoryMutation(
    mutationFn,
    successMessage,
    errorMessage
) {
    const { user, isAuthenticated, isAdmin } = useAuth();

    const queryClient = useQueryClient();

    const userId = user?.userId;

    const sessionToken = getAccessToken();

    return useMutation({
        mutationKey: categoryMutationKey(userId),

        scope: {
            id: `admin-categories-${userId}`,
        },

        retry: false,

        mutationFn: async (variables) => {
            if (
                !isAuthenticated ||
                !isAdmin ||
                !sessionToken ||
                getAccessToken() !== sessionToken
            ) {
                throw new Error(
                    "Your administrator session has expired."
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
                    queryKey: adminCategoryQueryKey(userId),
                }),

                // Refresh public catalogue information
                queryClient.invalidateQueries({
                    queryKey: ["categories"],
                }),

                queryClient.invalidateQueries({
                    queryKey: ["products"],
                }),
            ]);
        },
    });
}


// ==========================================
// CREATE CATEGORY
// ==========================================

export function useCreateCategory() {
    return useCategoryMutation(
        createCategory,
        "Category created successfully.",
        "Unable to create category."
    );
}


// ==========================================
// UPDATE CATEGORY
// ==========================================

export function useUpdateCategory() {
    return useCategoryMutation(
        ({ categoryId, category }) =>
            updateCategory(categoryId, category),

        "Category updated successfully.",

        "Unable to update category."
    );
}


// ==========================================
// DEACTIVATE CATEGORY
// ==========================================

export function useDeactivateCategory() {
    return useCategoryMutation(
        deactivateCategory,

        "Category deactivated successfully.",

        "Unable to deactivate category."
    );
}


// ==========================================
// CATEGORY MUTATION STATUS
// ==========================================

export function useIsCategoryUpdating() {
    const { user } = useAuth();

    return useIsMutating({
        mutationKey: categoryMutationKey(user?.userId),
    }) > 0;
}

export function useReactivateCategory() {
    return useCategoryMutation(
        async (categoryId) => {
            const sessionToken = getAccessToken();

            const category =
                await getAdminCategoryById(categoryId);

            if (
                !sessionToken ||
                getAccessToken() !== sessionToken
            ) {
                throw new Error(
                    "Your administrator session has changed."
                );
            }

            return updateCategory(categoryId, {
                name: category.name,

                description:
                    category.description ?? null,

                imageUrl:
                    category.imageUrl ?? null,

                isActive: true,
            });
        },

        "Category reactivated successfully.",

        "Unable to reactivate category."
    );
}