
import { useQuery } from "@tanstack/react-query";

import { useAuth } from "../useAuth";

import {
    getAdminProducts,
} from "../../services/admin/adminProductService";

import {
    getAdminProductVariants,
} from "../../services/admin/adminProductVariantService";


// ==========================================
// QUERY KEY
// ==========================================

export const adminInventoryQueryKey = (userId) => [
    "private",
    "admin",
    "inventory",
    userId,
];


// ==========================================
// FETCH ALL PRODUCTS
// ==========================================

async function getAllAdminProducts(signal) {
    const pageSize = 10;

    // Fetch the first page
    const firstPage = await getAdminProducts(
        {
            PageNumber: 1,
            PageSize: pageSize,
        },
        signal
    );

    const products = [...(firstPage.items ?? [])];

    // Fetch remaining pages
    for (
        let page = 2;
        page <= firstPage.totalPages;
        page++
    ) {
        const response = await getAdminProducts(
            {
                PageNumber: page,
                PageSize: pageSize,
            },
            signal
        );

        products.push(...(response.items ?? []));
    }

    return products;
}


// ==========================================
// FETCH PRODUCT VARIANTS
// ==========================================

async function getAllProductVariants(products, signal) {
    const results = [];

    // Limit simultaneous requests to five
    const concurrencyLimit = 5;

    let currentIndex = 0;

    async function worker() {
        while (currentIndex < products.length) {
            if (signal?.aborted) {
                throw new DOMException(
                    "Request cancelled.",
                    "AbortError"
                );
            }

            const productIndex = currentIndex++;

            const product = products[productIndex];

            const variants = await getAdminProductVariants(
                product.id,
                signal
            );

            variants.forEach((variant) => {
                results.push({
                    ...variant,

                    productName: product.name,
                    productIsActive: product.isActive,
                });
            });
        }
    }

    const workers = Array.from(
        {
            length: Math.min(
                concurrencyLimit,
                products.length
            ),
        },
        () => worker()
    );

    await Promise.all(workers);

    return results;
}


// ==========================================
// INVENTORY QUERY
// ==========================================

export function useAdminInventory() {
    const {
        user,
        isAuthenticated,
        isAdmin,
    } = useAuth();

    const userId = user?.userId;

    return useQuery({
        queryKey: adminInventoryQueryKey(userId),

        queryFn: async ({ signal }) => {
            // 1. Retrieve all products
            const products = await getAllAdminProducts(
                signal
            );

            // 2. Retrieve their variants
            const variants = await getAllProductVariants(
                products,
                signal
            );

            // 3. Return inventory data
            return variants;
        },

        enabled: Boolean(
            isAuthenticated &&
            isAdmin &&
            userId
        ),

        staleTime: 60 * 1000,

        refetchOnWindowFocus: true,
    });
}
