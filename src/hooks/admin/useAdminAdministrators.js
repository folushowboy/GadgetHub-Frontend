import {
    useMutation,
    useQuery,
    useQueryClient,
    keepPreviousData,
} from "@tanstack/react-query";

import toast from "react-hot-toast";

import {
    getAdminAdministrators,
    getAdminAdministratorDetails,
    createAdminAdministrator,
    deleteAdminAdministrator,
} from "../../services/admin/adminAdministratorService";

const ADMIN_ADMINISTRATORS_KEY = [
    "private",
    "admin",
    "administrators",
];

const getErrorMessage = (error) => {
    return (
        error?.response?.data?.message ||
        error?.response?.data?.title ||
        error?.message ||
        "Something went wrong. Please try again."
    );
};

export const useAdminAdministrators = (filters = {}) => {
    return useQuery({
        queryKey: [
            ...ADMIN_ADMINISTRATORS_KEY,
            "list",
            filters,
        ],
        queryFn: ({ signal }) =>
            getAdminAdministrators(filters, signal),
        placeholderData: keepPreviousData,
        retry: false,
    });
};

export const useAdminAdministratorDetails = (id) => {
    return useQuery({
        queryKey: [
            ...ADMIN_ADMINISTRATORS_KEY,
            "details",
            id,
        ],
        queryFn: ({ signal }) =>
            getAdminAdministratorDetails(id, signal),
        enabled: Boolean(id),
        retry: false,
    });
};

export const useCreateAdminAdministrator = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createAdminAdministrator,

        onSuccess: async (response) => {
            toast.success(
                response?.message ||
                "Administrator created successfully."
            );

            await queryClient.invalidateQueries({
                queryKey: ADMIN_ADMINISTRATORS_KEY,
            });
        },

        onError: (error) => {
            toast.error(getErrorMessage(error));
        },
    });
};

export const useDeleteAdminAdministrator = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteAdminAdministrator,

        onSuccess: async (response) => {
            toast.success(
                response?.message ||
                "Administrator deleted successfully."
            );

            await queryClient.invalidateQueries({
                queryKey: ADMIN_ADMINISTRATORS_KEY,
            });
        },

        onError: (error) => {
            toast.error(getErrorMessage(error));
        },
    });
};