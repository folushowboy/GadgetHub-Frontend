import { useRef } from "react";

import {
    Link,
    useNavigate,
    useParams,
} from "react-router-dom";

import {
    ArrowLeft,
    LoaderCircle,
    AlertCircle,
} from "lucide-react";

import {
    useAdminProductById,
    useUpdateProduct,
    useIsProductUpdating,
} from "../../hooks/admin/useAdminProducts";

import {
    useAdminCategories,
} from "../../hooks/admin/useAdminCategories";

import {
    useAdminBrands,
} from "../../hooks/admin/useAdminBrands";

import { getAccessToken } from "../../utils/authStorage";

import {
    getApiErrorMessage,
} from "../../utils/apiError";

import AdminPageHeader from "../../components/admin/common/AdminPageHeader";

import ProductForm from "../../components/admin/products/ProductForm";


function EditProduct() {
    const { productId } = useParams();

    const navigate = useNavigate();

    const actionLock = useRef(false);

    const productQuery =
        useAdminProductById(productId);

    const categoriesQuery = useAdminCategories();

    const brandsQuery = useAdminBrands();

    const updateMutation = useUpdateProduct();

    const isUpdating = useIsProductUpdating();

    const product = productQuery.data;

    const isLoading =
        productQuery.isPending ||
        categoriesQuery.isPending ||
        brandsQuery.isPending;

    const isError =
        productQuery.isError ||
        categoriesQuery.isError ||
        brandsQuery.isError;


    async function handleUpdateProduct(payload) {
        if (actionLock.current || isUpdating) {
            return;
        }

        const sessionToken = getAccessToken();

        actionLock.current = true;

        try {
            await updateMutation.mutateAsync({
                productId,
                product: payload,
            });

            if (sessionToken !== getAccessToken()) {
                return;
            }

            navigate(
                `/admin/products/${productId}`,
                { replace: true }
            );
        } catch {
            // Error notification handled by hook
        } finally {
            actionLock.current = false;
        }
    }


    return (
        <section className="mx-auto max-w-5xl space-y-6">

            <Link
                to={`/admin/products/${productId}`}
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
            >
                <ArrowLeft size={18} />
                Back to Product
            </Link>

            <AdminPageHeader
                title="Edit Product"
                description={
                    product
                        ? `Update ${product.name}.`
                        : "Update product information."
                }
            />

            {isLoading ? (
                <div className="flex items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white p-16 text-slate-500">
                    <LoaderCircle
                        size={24}
                        className="animate-spin"
                    />

                    Loading product information...
                </div>

            ) : isError || !product ? (
                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
                    <AlertCircle
                        size={36}
                        className="mx-auto text-red-500"
                    />

                    <p className="mt-4 font-medium text-slate-900">
                        {getApiErrorMessage(
                            productQuery.error ||
                            categoriesQuery.error ||
                            brandsQuery.error,
                            "Unable to load product information."
                        )}
                    </p>

                    <button
                        type="button"
                        onClick={() => {
                            productQuery.refetch();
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
                    key={product.id}
                    product={product}
                    categories={categoriesQuery.data ?? []}
                    brands={brandsQuery.data ?? []}
                    onSubmit={handleUpdateProduct}
                    onCancel={() =>
                        navigate(
                            `/admin/products/${productId}`
                        )
                    }
                    isSubmitting={
                        isUpdating ||
                        productQuery.isFetching ||
                        categoriesQuery.isFetching ||
                        brandsQuery.isFetching
                    }
                />
            )}
        </section>
    );
}

export default EditProduct;