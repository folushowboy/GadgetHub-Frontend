
import {
    useState,
    useRef,
} from "react";

import {
    Link,
    useParams,
} from "react-router-dom";

import {
    ArrowLeft,
    Pencil,
    Package,
    CheckCircle2,
    Circle,
    AlertCircle,
    LoaderCircle,
    Ban,
    Send,
    RefreshCw,
} from "lucide-react";

import {
    useAdminProductById,
    usePublishProduct,
    useDeactivateProduct,
    useIsProductUpdating,
} from "../../hooks/admin/useAdminProducts";

import {
    useAdminCategories,
} from "../../hooks/admin/useAdminCategories";

import {
    useAdminBrands,
} from "../../hooks/admin/useAdminBrands";

import {
    formatProductPriceRange,
    getProductStockQuantity,
    getPublishingRequirements,
} from "../../utils/adminProductUtils";

import {
    getApiErrorMessage,
} from "../../utils/apiError";

import {
    formatOrderDate,
} from "../../utils/orderUtils";

import AdminPageHeader from "../../components/admin/common/AdminPageHeader";
import ConfirmModal from "../../components/admin/common/ConfirmModal";

import ProductStatusBadge from "../../components/admin/products/ProductStatusBadge";
import ProductVariants from "../../components/admin/products/variants/ProductVariants";
import ProductImages from "../../components/admin/products/images/ProductImages";
import ProductSpecifications from "../../components/admin/products/specifications/ProductSpecifications";


// Reusable section container
function ProductSection({
    title,
    icon: Icon,
    children,
}) {
    return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center gap-3 border-b border-slate-200 p-5">
                <Icon
                    size={21}
                    className="text-slate-500"
                />

                <h2 className="text-lg font-semibold text-slate-900">
                    {title}
                </h2>
            </div>

            <div className="p-5">
                {children}
            </div>
        </div>
    );
}


// Reusable product information field
function InformationField({ label, value }) {
    return (
        <div>
            <p className="text-xs font-medium text-slate-500">
                {label}
            </p>

            <p className="mt-1 break-words text-sm font-medium text-slate-900">
                {value ?? "Not provided"}
            </p>
        </div>
    );
}


function ProductDetails() {
    const { productId } = useParams();

    const [confirmation, setConfirmation] =
        useState(null);

    const actionLock = useRef(false);

    const productQuery =
        useAdminProductById(productId);

    const categoriesQuery = useAdminCategories();

    const brandsQuery = useAdminBrands();

    const publishMutation = usePublishProduct();

    const deactivateMutation = useDeactivateProduct();

    const isUpdating = useIsProductUpdating();

    const product = productQuery.data;

    const categories = categoriesQuery.data ?? [];

    const brands = brandsQuery.data ?? [];

    const requirementsReady =
        categoriesQuery.isSuccess &&
        brandsQuery.isSuccess &&
        !categoriesQuery.isFetching &&
        !brandsQuery.isFetching;

    const requirements = product
        ? getPublishingRequirements(
            product,
            categories,
            brands
        )
        : [];

    const canPublish =
        requirementsReady &&
        requirements.length > 0 &&
        requirements.every(
            (requirement) => requirement.completed
        );

    const isBusy =
        isUpdating ||
        productQuery.isFetching;


    async function handleConfirmAction() {
        if (
            !confirmation ||
            actionLock.current ||
            isUpdating
        ) {
            return;
        }

        if (
            confirmation === "publish" &&
            !canPublish
        ) {
            return;
        }

        actionLock.current = true;

        try {
            if (confirmation === "publish") {
                await publishMutation.mutateAsync(
                    productId
                );
            } else {
                await deactivateMutation.mutateAsync(
                    productId
                );
            }

            setConfirmation(null);
        } catch {
            // Error notification handled by hook
        } finally {
            actionLock.current = false;
        }
    }


    if (productQuery.isPending) {
        return (
            <div className="flex items-center justify-center gap-3 rounded-xl bg-white p-16 text-slate-500">
                <LoaderCircle
                    size={24}
                    className="animate-spin"
                />

                Loading product...
            </div>
        );
    }


    if (productQuery.isError || !product) {
        return (
            <div className="space-y-5">

                <Link
                    to="/admin/products"
                    className="inline-flex items-center gap-2 text-sm text-slate-600"
                >
                    <ArrowLeft size={18} />
                    Back to Products
                </Link>

                <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
                    <AlertCircle
                        size={40}
                        className="mx-auto text-red-500"
                    />

                    <p className="mt-4 text-sm text-slate-600">
                        {getApiErrorMessage(
                            productQuery.error,
                            "Product could not be loaded."
                        )}
                    </p>

                    <button
                        type="button"
                        onClick={() =>
                            productQuery.refetch()
                        }
                        className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm text-white"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }


    const variants = product.variants ?? [];


    return (
        <section className="space-y-6">

            {/* Back navigation */}
            <Link
                to="/admin/products"
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
            >
                <ArrowLeft size={18} />
                Back to Products
            </Link>

            {/* Product header */}
            <AdminPageHeader
                title={product.name}
                description={`${product.brandName} · ${product.categoryName}`}
            >
                <button
                    type="button"
                    onClick={() => {
                        productQuery.refetch();
                        categoriesQuery.refetch();
                        brandsQuery.refetch();
                    }}
                    disabled={isBusy}
                    aria-label="Refresh product"
                    className="rounded-lg border border-slate-300 bg-white p-3 text-slate-600 disabled:opacity-50"
                >
                    <RefreshCw
                        size={18}
                        className={
                            productQuery.isFetching
                                ? "animate-spin"
                                : ""
                        }
                    />
                </button>

                <Link
                    to={`/admin/products/${productId}/edit`}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700"
                >
                    <Pencil size={18} />
                    Edit Product
                </Link>
            </AdminPageHeader>

            {/* Product status */}
            <div className="flex flex-wrap items-center gap-3">
                <ProductStatusBadge
                    isActive={product.isActive}
                />

                {product.isFeatured && (
                    <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                        Featured
                    </span>
                )}

                <span className="text-sm text-slate-500">
                    {product.inStock
                        ? "In stock"
                        : "Out of stock"}
                </span>
            </div>

            {/* Summary */}
            <div className="grid gap-4 sm:grid-cols-3">

                {[
                    {
                        label: "Price Range",
                        value: formatProductPriceRange(
                            product.minPrice,
                            product.maxPrice
                        ),
                    },
                    {
                        label: "Product Variants",
                        value: variants.length,
                    },
                    {
                        label: "Available Stock",
                        value: `${getProductStockQuantity(
                            variants
                        )} units`,
                    },
                ].map((stat) => (
                    <div
                        key={stat.label}
                        className="rounded-xl border border-slate-200 bg-white p-5"
                    >
                        <p className="text-sm text-slate-500">
                            {stat.label}
                        </p>

                        <p className="mt-3 text-xl font-bold text-slate-900">
                            {stat.value}
                        </p>
                    </div>
                ))}
            </div>

            <div className="grid items-start gap-6 xl:grid-cols-[2fr_1fr]">

                {/* Product information */}
                <ProductSection
                    title="Product Information"
                    icon={Package}
                >
                    <div className="grid gap-5 sm:grid-cols-2">

                        <InformationField
                            label="Product Name"
                            value={product.name}
                        />

                        <InformationField
                            label="Model Number"
                            value={product.modelNumber}
                        />

                        <InformationField
                            label="Category"
                            value={product.categoryName}
                        />

                        <InformationField
                            label="Brand"
                            value={product.brandName}
                        />

                        <InformationField
                            label="Slug"
                            value={product.slug}
                        />

                        <InformationField
                            label="Created At"
                            value={formatOrderDate(
                                product.createdAt
                            )}
                        />

                        <InformationField
                            label="Last Updated"
                            value={
                                product.updatedAt
                                    ? formatOrderDate(
                                        product.updatedAt
                                    )
                                    : "Not updated"
                            }
                        />

                        <InformationField
                            label="Source"
                            value={
                                product.source === 0 ||
                                    product.source === "Manual"
                                    ? "Manual"
                                    : product.externalProvider ||
                                    String(
                                        product.source ??
                                        "Unknown"
                                    )
                            }
                        />
                    </div>

                    <div className="mt-6 border-t border-slate-200 pt-5">
                        <p className="text-sm font-medium text-slate-700">
                            Description
                        </p>

                        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">
                            {product.description}
                        </p>
                    </div>
                </ProductSection>

                {/* Publishing requirements */}
                <ProductSection
                    title="Publishing"
                    icon={Send}
                >
                    <div className="space-y-4">

                        <p className="text-sm text-slate-500">
                            Products must meet the following
                            requirements before publishing.
                        </p>

                        {!requirementsReady ? (
                            <p className="rounded-lg bg-slate-100 p-3 text-sm text-slate-600">
                                {categoriesQuery.isError ||
                                    brandsQuery.isError
                                    ? "Unable to verify catalogue requirements. Refresh and try again."
                                    : "Checking publishing requirements..."}
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {requirements.map((requirement) => (
                                    <div
                                        key={requirement.label}
                                        className="flex items-start gap-3"
                                    >
                                        {requirement.completed ? (
                                            <CheckCircle2
                                                size={19}
                                                className="shrink-0 text-green-600"
                                            />
                                        ) : (
                                            <Circle
                                                size={19}
                                                className="shrink-0 text-slate-400"
                                            />
                                        )}

                                        <span className="text-sm text-slate-700">
                                            {requirement.label}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {product.isActive ? (
                            <>
                                {requirementsReady &&
                                    !canPublish && (
                                        <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                                            This product is marked as
                                            published but no longer meets
                                            all publishing requirements.
                                        </p>
                                    )}

                                <button
                                    type="button"
                                    onClick={() =>
                                        setConfirmation("deactivate")
                                    }
                                    disabled={isBusy}
                                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-3 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                                >
                                    <Ban size={18} />
                                    Deactivate Product
                                </button>
                            </>
                        ) : (
                            <button
                                type="button"
                                onClick={() =>
                                    setConfirmation("publish")
                                }
                                disabled={!canPublish || isBusy}
                                className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <Send size={18} />
                                Publish Product
                            </button>
                        )}
                    </div>
                </ProductSection>
            </div>

            {/* Product variant management */}
            <ProductVariants
                key={product.id}
                productId={product.id}
                isProductActive={product.isActive}
            />

            {/* Product image management */}
            <ProductImages
                key={product.id}
                productId={product.id}
                isProductActive={product.isActive}
            />

            {/* Product specification management */}
            <ProductSpecifications
                key={`specifications-${product.id}`}
                productId={product.id}
            />

            {/* Publish/deactivate confirmation */}
            {confirmation && (
                <ConfirmModal
                    title={
                        confirmation === "publish"
                            ? "Publish Product"
                            : "Deactivate Product"
                    }
                    message={
                        confirmation === "publish"
                            ? `Publish ${product.name} to the storefront?`
                            : `Deactivate ${product.name}? Customers will no longer be able to access this product.`
                    }
                    confirmLabel={
                        confirmation === "publish"
                            ? "Publish"
                            : "Deactivate"
                    }
                    onConfirm={handleConfirmAction}
                    onCancel={() => {
                        if (!actionLock.current) {
                            setConfirmation(null);
                        }
                    }}
                    isSubmitting={
                        publishMutation.isPending ||
                        deactivateMutation.isPending
                    }
                    variant={
                        confirmation === "publish"
                            ? "primary"
                            : "danger"
                    }
                />
            )}
        </section>
    );
}

export default ProductDetails;
