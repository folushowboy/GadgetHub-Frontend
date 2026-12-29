
import {
    useState,
    useRef,
    useEffect,
} from "react";

import { useNavigate } from "react-router-dom";

import {
    Plus,
    RefreshCw,
    Package,
    SearchX,
    AlertCircle,
    Download,
} from "lucide-react";

import toast from "react-hot-toast";

import {
    useAdminProducts,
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
    INITIAL_PRODUCT_FILTERS,
    buildAdminProductFilters,
} from "../../utils/adminProductUtils";

import {
    getApiErrorMessage,
} from "../../utils/apiError";

import AdminPageHeader from "../../components/admin/common/AdminPageHeader";
import ConfirmModal from "../../components/admin/common/ConfirmModal";

import ProductFilters from "../../components/admin/products/ProductFilters";
import ProductTable from "../../components/admin/products/ProductTable";
import ProductTableSkeleton from "../../components/admin/products/ProductTableSkeleton";
import ProductPagination from "../../components/admin/products/ProductPagination";


function Products() {
    const navigate = useNavigate();

    const [draftFilters, setDraftFilters] =
        useState({ ...INITIAL_PRODUCT_FILTERS });

    const [appliedFilters, setAppliedFilters] =
        useState({ ...INITIAL_PRODUCT_FILTERS });

    const [pageNumber, setPageNumber] = useState(1);

    const [pageSize, setPageSize] = useState(10);

    const [selectedProduct, setSelectedProduct] =
        useState(null);

    const actionLock = useRef(false);


    // Build API filters
    const filters = buildAdminProductFilters(
        appliedFilters,
        pageNumber,
        pageSize
    );


    // Product query
    const productsQuery = useAdminProducts(filters);


    // Category and brand queries
    const categoriesQuery = useAdminCategories();

    const brandsQuery = useAdminBrands();

    const categories = categoriesQuery.data ?? [];

    const brands = brandsQuery.data ?? [];

    const products = productsQuery.data?.items ?? [];


    // Mutations
    const deactivateMutation = useDeactivateProduct();

    const isUpdating = useIsProductUpdating();

    const isBusy =
        productsQuery.isFetching || isUpdating;


    // Correct the current page if it becomes invalid
    useEffect(() => {
        if (
            !productsQuery.data ||
            productsQuery.isPlaceholderData ||
            productsQuery.isFetching ||
            productsQuery.isError
        ) {
            return;
        }

        const lastPage = Math.max(
            productsQuery.data.totalPages,
            1
        );

        if (pageNumber > lastPage) {
            setPageNumber(lastPage);
        }
    }, [
        productsQuery.data,
        productsQuery.isPlaceholderData,
        productsQuery.isFetching,
        productsQuery.isError,
        pageNumber,
    ]);


    // Apply filters
    function handleApplyFilters() {
        const min = draftFilters.minPrice;

        const max = draftFilters.maxPrice;

        if (
            min !== "" &&
            max !== "" &&
            Number(min) > Number(max)
        ) {
            toast.error(
                "Minimum price cannot exceed maximum price."
            );

            return;
        }

        setPageNumber(1);

        setAppliedFilters({
            ...draftFilters,
        });
    }


    // Reset filters
    function handleResetFilters() {
        setDraftFilters({
            ...INITIAL_PRODUCT_FILTERS,
        });

        setAppliedFilters({
            ...INITIAL_PRODUCT_FILTERS,
        });

        setPageNumber(1);
    }


    // Change page size
    function handlePageSizeChange(size) {
        setPageSize(size);

        setPageNumber(1);
    }


    // Confirm product deactivation
    async function handleDeactivateProduct() {
        if (
            !selectedProduct ||
            actionLock.current ||
            isUpdating
        ) {
            return;
        }

        actionLock.current = true;

        try {
            await deactivateMutation.mutateAsync(
                selectedProduct.id
            );

            setSelectedProduct(null);
        } catch {
            // Error notification handled by hook
        } finally {
            actionLock.current = false;
        }
    }


    return (
        <section className="space-y-6">

            <AdminPageHeader
                title="Products"
                description="Manage products, pricing and catalogue availability."
            >

                <button
                    type="button"
                    onClick={() => productsQuery.refetch()}
                    disabled={isBusy}
                    aria-label="Refresh products"
                    className="cursor-pointer rounded-lg border border-slate-300 bg-white p-3 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                    <RefreshCw
                        size={19}
                        className={
                            productsQuery.isFetching
                                ? "animate-spin"
                                : ""
                        }
                    />
                </button>


                <button
                    type="button"
                    onClick={() =>
                        navigate("/admin/products/import")
                    }
                    className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-blue-200 bg-white px-5 py-3 text-sm font-medium text-blue-700 hover:bg-blue-50"
                >
                    <Download size={19} />
                    Import Product
                </button>


                <button
                    type="button"
                    onClick={() =>
                        navigate("/admin/products/create")
                    }
                    className="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700"
                >
                    <Plus size={19} />
                    Add Product
                </button>

            </AdminPageHeader>


            {/* Matching product count */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">

                <div className="flex items-center gap-4">

                    <div className="rounded-xl bg-blue-50 p-4 text-blue-600">
                        <Package size={26} />
                    </div>

                    <div>
                        <p className="text-sm text-slate-500">
                            Total Matching Products
                        </p>

                        <p className="mt-1 text-3xl font-bold text-slate-900">
                            {productsQuery.isPending ||
                            productsQuery.isError ||
                            productsQuery.isPlaceholderData
                                ? "—"
                                : productsQuery.data?.totalCount ?? 0}
                        </p>
                    </div>
                </div>
            </div>


            {/* Product catalogue */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">

                <div className="space-y-5 border-b border-slate-200 p-5">

                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            All Products
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Search and manage your registered products.
                        </p>
                    </div>


                    {(categoriesQuery.isError ||
                        brandsQuery.isError) && (
                        <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                            Some catalogue filters could not be loaded.

                            <button
                                type="button"
                                onClick={() => {
                                    categoriesQuery.refetch();
                                    brandsQuery.refetch();
                                }}
                                className="ml-2 font-medium underline"
                            >
                                Retry
                            </button>
                        </div>
                    )}


                    <ProductFilters
                        filters={draftFilters}
                        categories={categories}
                        brands={brands}
                        onChange={setDraftFilters}
                        onApply={handleApplyFilters}
                        onReset={handleResetFilters}
                        disabled={isBusy}
                    />
                </div>


                {/* Loading */}
                {productsQuery.isPending ? (
                    <ProductTableSkeleton />


                /* Error */
                ) : productsQuery.isError ? (
                    <div className="flex flex-col items-center px-5 py-16 text-center">

                        <AlertCircle
                            size={40}
                            className="text-red-500"
                        />

                        <h3 className="mt-4 font-semibold text-slate-900">
                            Unable to load products
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            {getApiErrorMessage(
                                productsQuery.error
                            )}
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                productsQuery.refetch()
                            }
                            disabled={productsQuery.isFetching}
                            className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm text-white"
                        >
                            Try Again
                        </button>
                    </div>


                /* Empty */
                ) : products.length === 0 ? (
                    <div className="flex flex-col items-center px-5 py-16 text-center">

                        <SearchX
                            size={44}
                            className="text-slate-400"
                        />

                        <h3 className="mt-4 font-semibold text-slate-900">
                            No products found
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            Try changing your filters or add a product to your catalogue.
                        </p>

                        <div className="mt-5 flex flex-wrap justify-center gap-3">

                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm"
                            >
                                Reset Filters
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    navigate("/admin/products/import")
                                }
                                className="flex items-center gap-2 rounded-lg border border-blue-200 px-4 py-2.5 text-sm text-blue-700"
                            >
                                <Download size={17} />
                                Import Product
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    navigate("/admin/products/create")
                                }
                                className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm text-white"
                            >
                                Add Product
                            </button>
                        </div>
                    </div>


                /* Product table */
                ) : (
                    <div
                        aria-busy={productsQuery.isFetching}
                        className={
                            productsQuery.isPlaceholderData
                                ? "opacity-60"
                                : ""
                        }
                    >

                        <ProductTable
                            products={products}
                            onView={(product) =>
                                navigate(
                                    `/admin/products/${product.id}`
                                )
                            }
                            onEdit={(product) =>
                                navigate(
                                    `/admin/products/${product.id}/edit`
                                )
                            }
                            onDeactivate={setSelectedProduct}
                            disabled={isBusy}
                        />


                        <ProductPagination
                            pageNumber={
                                productsQuery.data.pageNumber
                            }
                            pageSize={
                                productsQuery.data.pageSize
                            }
                            totalCount={
                                productsQuery.data.totalCount
                            }
                            totalPages={
                                productsQuery.data.totalPages
                            }
                            hasPreviousPage={
                                productsQuery.data.hasPreviousPage
                            }
                            hasNextPage={
                                productsQuery.data.hasNextPage
                            }
                            onPageChange={setPageNumber}
                            onPageSizeChange={handlePageSizeChange}
                            disabled={isBusy}
                        />
                    </div>
                )}
            </div>


            {/* Deactivation confirmation */}
            {selectedProduct && (
                <ConfirmModal
                    title="Deactivate Product"
                    message={`Are you sure you want to deactivate ${selectedProduct.name}? The product will no longer be available on the storefront.`}
                    confirmLabel="Deactivate"
                    onConfirm={handleDeactivateProduct}
                    onCancel={() => {
                        if (!actionLock.current) {
                            setSelectedProduct(null);
                        }
                    }}
                    isSubmitting={
                        deactivateMutation.isPending
                    }
                    variant="danger"
                />
            )}
        </section>
    );
}

export default Products;
