import { useRef } from "react";

import {
    Link,
    useNavigate,
} from "react-router-dom";

import {
    ArrowLeft,
    LoaderCircle,
    AlertCircle,
} from "lucide-react";

import {
    useCreateProduct,
    useIsProductUpdating,
} from "../../hooks/admin/useAdminProducts";

import {
    useAdminCategories,
} from "../../hooks/admin/useAdminCategories";

import {
    useAdminBrands,
} from "../../hooks/admin/useAdminBrands";

import { getAccessToken } from "../../utils/authStorage";

import AdminPageHeader from "../../components/admin/common/AdminPageHeader";

import ProductForm from "../../components/admin/products/ProductForm";


function CreateProduct() {
    const navigate = useNavigate();

    const actionLock = useRef(false);

    const categoriesQuery = useAdminCategories();

    const brandsQuery = useAdminBrands();

    const createMutation = useCreateProduct();

    const isUpdating = useIsProductUpdating();

    const isLoading =
        categoriesQuery.isPending ||
        brandsQuery.isPending;

    const isError =
        categoriesQuery.isError ||
        brandsQuery.isError;


    async function handleCreateProduct(payload) {
        if (actionLock.current || isUpdating) {
            return;
        }

        const sessionToken = getAccessToken();

        actionLock.current = true;

        try {
            const response =
                await createMutation.mutateAsync(payload);

            if (sessionToken !== getAccessToken()) {
                return;
            }

            const productId = response?.data?.id;

            if (productId) {
                navigate(
                    `/admin/products/${productId}`,
                    { replace: true }
                );
            } else {
                navigate(
                    "/admin/products",
                    { replace: true }
                );
            }
        } catch {
            // Error notification handled by hook
        } finally {
            actionLock.current = false;
        }
    }


    return (
        <section className="mx-auto max-w-5xl space-y-6">

            <Link
                to="/admin/products"
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
            >
                <ArrowLeft size={18} />
                Back to Products
            </Link>

            <AdminPageHeader
                title="Create Product"
                description="Add a new product to your catalogue."
            />

            {isLoading ? (
                <div className="flex items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white p-16 text-slate-500">
                    <LoaderCircle
                        size={24}
                        className="animate-spin"
                    />

                    Loading categories and brands...
                </div>

            ) : isError ? (
                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
                    <AlertCircle
                        size={36}
                        className="mx-auto text-red-500"
                    />

                    <p className="mt-4 font-medium text-slate-900">
                        Unable to load catalogue information.
                    </p>

                    <button
                        type="button"
                        onClick={() => {
                            categoriesQuery.refetch();
                            brandsQuery.refetch();
                        }}
                        className="mt-4 rounded-lg bg-blue-600 px-5 py-2.5 text-sm text-white"
                    >
                        Try Again
                    </button>
                </div>

            ) : (
                <ProductForm
                    categories={categoriesQuery.data ?? []}
                    brands={brandsQuery.data ?? []}
                    onSubmit={handleCreateProduct}
                    onCancel={() =>
                        navigate("/admin/products")
                    }
                    isSubmitting={
                        isUpdating ||
                        categoriesQuery.isFetching ||
                        brandsQuery.isFetching
                    }
                />
            )}
        </section>
    );
}

export default CreateProduct;