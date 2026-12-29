export const INITIAL_PRODUCT_FILTERS = {
    search: "",
    categoryId: "",
    brandId: "",
    isActive: "",
    inStock: "",
    isFeatured: "",
    minPrice: "",
    maxPrice: "",
    sortBy: "newest",
};


export const PRODUCT_SORT_OPTIONS = [
    {
        value: "newest",
        label: "Newest first",
    },
    {
        value: "oldest",
        label: "Oldest first",
    },
    {
        value: "name_asc",
        label: "Name: A–Z",
    },
    {
        value: "name_desc",
        label: "Name: Z–A",
    },
    {
        value: "price_asc",
        label: "Price: Low to high",
    },
    {
        value: "price_desc",
        label: "Price: High to low",
    },
];


// Convert frontend filters into API query parameters
export function buildAdminProductFilters(
    filters,
    pageNumber = 1,
    pageSize = 10
) {
    const params = {
        PageNumber: pageNumber,
        PageSize: pageSize,
        SortBy: filters.sortBy || "newest",
    };

    if (filters.search.trim()) {
        params.Search = filters.search.trim();
    }

    if (filters.categoryId) {
        params.CategoryId = filters.categoryId;
    }

    if (filters.brandId) {
        params.BrandId = filters.brandId;
    }

    if (filters.isActive !== "") {
        params.IsActive = filters.isActive === "true";
    }

    if (filters.inStock !== "") {
        params.InStock = filters.inStock === "true";
    }

    if (filters.isFeatured !== "") {
        params.IsFeatured = filters.isFeatured === "true";
    }

    if (filters.minPrice !== "") {
        params.MinPrice = filters.minPrice;
    }

    if (filters.maxPrice !== "") {
        params.MaxPrice = filters.maxPrice;
    }

    return params;
}


// Format Nigerian currency
export function formatProductPrice(amount) {
    if (amount === null || amount === undefined) {
        return "Not set";
    }

    return new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(amount);
}


// Format product price range
export function formatProductPriceRange(minPrice, maxPrice) {
    if (minPrice == null && maxPrice == null) {
        return "No price set";
    }

    if (minPrice == null) {
        return formatProductPrice(maxPrice);
    }

    if (maxPrice == null || minPrice === maxPrice) {
        return formatProductPrice(minPrice);
    }

    return `${formatProductPrice(minPrice)} – ${formatProductPrice(maxPrice)}`;
}


// Retrieve the primary product image
export function getPrimaryProductImage(images = []) {
    if (!images.length) {
        return null;
    }

    return [...images].sort((first, second) => {
        const primaryDifference =
            Number(second.isPrimary) -
            Number(first.isPrimary);

        if (primaryDifference !== 0) {
            return primaryDifference;
        }

        return first.displayOrder - second.displayOrder;
    })[0];
}


// Calculate total stock across active variants
export function getProductStockQuantity(variants = []) {
    return variants
        .filter((variant) => variant.isActive)
        .reduce(
            (total, variant) =>
                total + variant.stockQuantity,
            0
        );
}


// Check product publishing requirements
export function getPublishingRequirements(
    product,
    categories,
    brands
) {
    const activeVariants = (product.variants ?? [])
        .filter((variant) => variant.isActive);

    return [
        {
            label: "Active category",
            completed: categories.some(
                (category) =>
                    category.id === product.categoryId &&
                    category.isActive
            ),
        },
        {
            label: "Active brand",
            completed: brands.some(
                (brand) =>
                    brand.id === product.brandId &&
                    brand.isActive
            ),
        },
        {
            label: "At least one active variant",
            completed: activeVariants.length > 0,
        },
        {
            label: "Valid prices for all active variants",
            completed:
                activeVariants.length > 0 &&
                activeVariants.every(
                    (variant) => variant.price > 0
                ),
        },
        {
            label: "At least one product image",
            completed: (product.images ?? []).length > 0,
        },
    ];
}