
import {
    useState,
    useRef,
} from "react";

import {
    Link,
    useNavigate,
} from "react-router-dom";

import {
    ArrowLeft,
    Search,
    LoaderCircle,
    Download,
    Package,
    Info,
    Image as ImageIcon,
    CheckCircle2,
    Barcode,
    AlertCircle,
} from "lucide-react";

import {
    useAdminCategories,
} from "../../hooks/admin/useAdminCategories";

import {
    useAdminBrands,
} from "../../hooks/admin/useAdminBrands";

import {
    usePreviewExternalProduct,
    useImportExternalProduct,
} from "../../hooks/admin/useAdminProductImports";

import {
    getApiErrorMessage,
} from "../../utils/apiError";

import AdminPageHeader from "../../components/admin/common/AdminPageHeader";


const INPUT_CLASS =
    "w-full rounded-lg border border-slate-300 px-4 py-3 " +
    "text-sm outline-none focus:border-blue-500 " +
    "focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100";


function ImportProduct() {
    const navigate = useNavigate();

    const actionLock = useRef(false);

    const [lookupType, setLookupType] =
        useState("icecatId");

    const [lookup, setLookup] = useState({
        icecatId: "",
        gtin: "",
        brand: "",
        productCode: "",
    });

    const [selectedCategoryId, setSelectedCategoryId] =
        useState("");

    const [selectedBrandId, setSelectedBrandId] =
        useState("");

    const [importSpecifications, setImportSpecifications] =
        useState(true);


    const categoriesQuery = useAdminCategories();

    const brandsQuery = useAdminBrands();

    const previewMutation = usePreviewExternalProduct();

    const importMutation = useImportExternalProduct();

    const preview = previewMutation.data;

    const activeCategories =
        (categoriesQuery.data ?? []).filter(
            (category) => category.isActive
        );

    const activeBrands =
        (brandsQuery.data ?? []).filter(
            (brand) => brand.isActive
        );

    const isBusy =
        previewMutation.isPending ||
        importMutation.isPending;


    function handleLookupTypeChange(value) {
        setLookupType(value);

        setLookup({
            icecatId: "",
            gtin: "",
            brand: "",
            productCode: "",
        });

        previewMutation.reset();
    }


    function handleLookupChange(event) {
        const { name, value } = event.target;

        setLookup((previous) => ({
            ...previous,
            [name]: value,
        }));
    }


    async function handlePreview(event) {
        event.preventDefault();

        if (isBusy) return;

        let payload = {};

        if (lookupType === "icecatId") {
            const icecatId = lookup.icecatId.trim();

            if (!/^[1-9]\d*$/.test(icecatId)) {
                return;
            }

            payload = { icecatId };
        }

        if (lookupType === "gtin") {
            const gtin = lookup.gtin.trim();

            if (
                !/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/.test(gtin)
            ) {
                return;
            }

            payload = { gtin };
        }

        if (lookupType === "brandCode") {
            const brand = lookup.brand.trim();

            const productCode = lookup.productCode.trim();

            if (!brand || !productCode) {
                return;
            }

            payload = {
                brand,
                productCode,
            };
        }

        try {
            await previewMutation.mutateAsync(payload);

            setSelectedCategoryId("");
            setSelectedBrandId("");
        } catch {
            // Error notification handled by hook
        }
    }


    async function handleImport() {
        if (
            !preview ||
            actionLock.current ||
            importMutation.isPending
        ) {
            return;
        }

        actionLock.current = true;

        try {
            const response =
                await importMutation.mutateAsync({
                    externalProductId: String(
                        preview.externalProductId
                    ),

                    categoryId:
                        selectedCategoryId || null,

                    brandId:
                        selectedBrandId || null,

                    importSpecifications,

                    importImages: false,
                });

            const productId =
                response?.data?.id ||
                response?.id;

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
                title="Import Product"
                description="Find and import product information from Icecat."
            />


            {/* Lookup form */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">

                <div className="mb-5">
                    <h2 className="text-lg font-semibold text-slate-900">
                        Find External Product
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Select one lookup method to retrieve the product.
                    </p>
                </div>


                <form
                    onSubmit={handlePreview}
                    className="space-y-5"
                >

                    <div>
                        <label
                            htmlFor="lookup-type"
                            className="mb-2 block text-sm font-medium text-slate-700"
                        >
                            Lookup Method
                        </label>

                        <select
                            id="lookup-type"
                            value={lookupType}
                            onChange={(event) =>
                                handleLookupTypeChange(
                                    event.target.value
                                )
                            }
                            disabled={isBusy}
                            className={INPUT_CLASS}
                        >
                            <option value="icecatId">
                                Icecat Product ID
                            </option>

                            <option value="gtin">
                                GTIN / Barcode
                            </option>

                            <option value="brandCode">
                                Brand and Product Code
                            </option>
                        </select>
                    </div>


                    {lookupType === "icecatId" && (
                        <div>
                            <label
                                htmlFor="icecat-id"
                                className="mb-2 block text-sm font-medium text-slate-700"
                            >
                                Icecat ID
                            </label>

                            <input
                                id="icecat-id"
                                name="icecatId"
                                type="text"
                                inputMode="numeric"
                                value={lookup.icecatId}
                                onChange={handleLookupChange}
                                placeholder="Enter Icecat product ID"
                                required
                                disabled={isBusy}
                                className={INPUT_CLASS}
                            />
                        </div>
                    )}


                    {lookupType === "gtin" && (
                        <div>
                            <label
                                htmlFor="gtin"
                                className="mb-2 block text-sm font-medium text-slate-700"
                            >
                                GTIN / Barcode
                            </label>

                            <input
                                id="gtin"
                                name="gtin"
                                type="text"
                                inputMode="numeric"
                                value={lookup.gtin}
                                onChange={handleLookupChange}
                                placeholder="Enter 8, 12, 13 or 14 digits"
                                required
                                disabled={isBusy}
                                maxLength={14}
                                className={INPUT_CLASS}
                            />
                        </div>
                    )}


                    {lookupType === "brandCode" && (
                        <div className="grid gap-5 sm:grid-cols-2">

                            <div>
                                <label
                                    htmlFor="lookup-brand"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Brand
                                </label>

                                <input
                                    id="lookup-brand"
                                    name="brand"
                                    type="text"
                                    value={lookup.brand}
                                    onChange={handleLookupChange}
                                    placeholder="e.g. Samsung"
                                    required
                                    disabled={isBusy}
                                    maxLength={100}
                                    className={INPUT_CLASS}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="product-code"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Product Code
                                </label>

                                <input
                                    id="product-code"
                                    name="productCode"
                                    type="text"
                                    value={lookup.productCode}
                                    onChange={handleLookupChange}
                                    placeholder="Enter product code"
                                    required
                                    disabled={isBusy}
                                    maxLength={100}
                                    className={INPUT_CLASS}
                                />
                            </div>
                        </div>
                    )}


                    <button
                        type="submit"
                        disabled={isBusy}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                        {previewMutation.isPending ? (
                            <LoaderCircle
                                size={18}
                                className="animate-spin"
                            />
                        ) : (
                            <Search size={18} />
                        )}

                        {previewMutation.isPending
                            ? "Searching..."
                            : "Preview Product"}
                    </button>
                </form>
            </div>


            {/* Preview error */}
            {previewMutation.isError && (
                <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                    <AlertCircle
                        size={20}
                        className="shrink-0 text-red-600"
                    />

                    <p className="text-sm text-red-700">
                        {getApiErrorMessage(
                            previewMutation.error,
                            "Unable to retrieve this product."
                        )}
                    </p>
                </div>
            )}


            {/* Product preview */}
            {preview && (
                <div className="space-y-6">

                    <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">

                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-5">

                            <div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle2
                                        size={20}
                                        className="text-green-600"
                                    />

                                    <h2 className="text-lg font-semibold text-slate-900">
                                        Product Preview
                                    </h2>
                                </div>

                                <p className="mt-1 text-sm text-slate-500">
                                    Review the information before importing.
                                </p>
                            </div>

                            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                                {preview.provider || "External Product"}
                            </span>
                        </div>


                        <div className="mt-5 grid gap-6 md:grid-cols-[220px_1fr]">

                            {/* Product image preview */}
                            <div className="space-y-3">

                                {preview.images?.length > 0 ? (
                                    <div className="grid grid-cols-2 gap-2">
                                        {preview.images
                                            .slice(0, 4)
                                            .map((image, index) => (
                                                <div
                                                    key={`${image.imageUrl}-${index}`}
                                                    className="flex aspect-square items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
                                                >
                                                    <img
                                                        src={
                                                            image.thumbnailUrl ||
                                                            image.imageUrl
                                                        }
                                                        alt={
                                                            image.altText ||
                                                            preview.name
                                                        }
                                                        className="h-full w-full object-contain"
                                                        loading="lazy"
                                                    />
                                                </div>
                                            ))}
                                    </div>
                                ) : (
                                    <div className="flex aspect-square items-center justify-center rounded-lg border border-slate-200 bg-slate-50">
                                        <ImageIcon
                                            size={48}
                                            className="text-slate-300"
                                        />
                                    </div>
                                )}

                                {preview.brandLogoUrl && (
                                    <img
                                        src={preview.brandLogoUrl}
                                        alt={`${preview.brandName} logo`}
                                        className="max-h-12 max-w-full object-contain"
                                    />
                                )}
                            </div>


                            {/* Product information */}
                            <div className="space-y-5">

                                <div>
                                    <h3 className="text-xl font-bold text-slate-900">
                                        {preview.name}
                                    </h3>

                                    <p className="mt-2 text-sm text-slate-500">
                                        {preview.brandName}
                                        {" · "}
                                        {preview.categoryName}
                                    </p>
                                </div>


                                <div className="grid gap-4 sm:grid-cols-2">

                                    <div>
                                        <p className="text-xs font-medium text-slate-500">
                                            External Product ID
                                        </p>

                                        <p className="mt-1 break-all text-sm font-medium text-slate-900">
                                            {preview.externalProductId}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs font-medium text-slate-500">
                                            Model Number
                                        </p>

                                        <p className="mt-1 text-sm font-medium text-slate-900">
                                            {preview.modelNumber || "Not provided"}
                                        </p>
                                    </div>
                                </div>


                                <div>
                                    <p className="text-sm font-medium text-slate-700">
                                        Description
                                    </p>

                                    <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                                        {preview.description}
                                    </p>
                                </div>


                                {preview.barcodes?.length > 0 && (
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <Barcode
                                                size={18}
                                                className="text-slate-500"
                                            />

                                            <p className="text-sm font-medium text-slate-700">
                                                Barcodes
                                            </p>
                                        </div>

                                        <div className="mt-2 flex flex-wrap gap-2">
                                            {preview.barcodes.map(
                                                (barcode, index) => (
                                                    <span
                                                        key={`${barcode}-${index}`}
                                                        className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-700"
                                                    >
                                                        {barcode}
                                                    </span>
                                                )
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>


                    {/* Import options */}
                    <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">

                        <div className="mb-5">
                            <h2 className="text-lg font-semibold text-slate-900">
                                Import Options
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Choose how the product should be added to GadgetHub.
                            </p>
                        </div>


                        <div className="space-y-5">

                            {/* Category */}
                            <div>
                                <label
                                    htmlFor="import-category"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Category
                                </label>

                                <select
                                    id="import-category"
                                    value={selectedCategoryId}
                                    onChange={(event) =>
                                        setSelectedCategoryId(
                                            event.target.value
                                        )
                                    }
                                    disabled={importMutation.isPending}
                                    className={INPUT_CLASS}
                                >
                                    <option value="">
                                        Automatically match or create: {preview.categoryName}
                                    </option>

                                    {activeCategories.map((category) => (
                                        <option
                                            key={category.id}
                                            value={category.id}
                                        >
                                            {category.name}
                                        </option>
                                    ))}
                                </select>

                                <p className="mt-1 text-xs text-slate-500">
                                    Leave this empty to let the backend match or create the category.
                                </p>
                            </div>


                            {/* Brand */}
                            <div>
                                <label
                                    htmlFor="import-brand"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Brand
                                </label>

                                <select
                                    id="import-brand"
                                    value={selectedBrandId}
                                    onChange={(event) =>
                                        setSelectedBrandId(
                                            event.target.value
                                        )
                                    }
                                    disabled={importMutation.isPending}
                                    className={INPUT_CLASS}
                                >
                                    <option value="">
                                        Automatically match or create: {preview.brandName}
                                    </option>

                                    {activeBrands.map((brand) => (
                                        <option
                                            key={brand.id}
                                            value={brand.id}
                                        >
                                            {brand.name}
                                        </option>
                                    ))}
                                </select>

                                <p className="mt-1 text-xs text-slate-500">
                                    Leave this empty to let the backend match or create the brand.
                                </p>
                            </div>


                            {/* Specifications */}
                            <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-4">
                                <input
                                    type="checkbox"
                                    checked={importSpecifications}
                                    onChange={(event) =>
                                        setImportSpecifications(
                                            event.target.checked
                                        )
                                    }
                                    disabled={importMutation.isPending}
                                    className="mt-1 h-4 w-4 accent-blue-600"
                                />

                                <span>
                                    <span className="block text-sm font-medium text-slate-800">
                                        Import technical specifications
                                    </span>

                                    <span className="mt-1 block text-xs text-slate-500">
                                        Save the specifications returned by Icecat with this product.
                                    </span>
                                </span>
                            </label>


                            {/* Image notice */}
                            <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
                                <Info
                                    size={20}
                                    className="shrink-0 text-amber-600"
                                />

                                <div>
                                    <p className="text-sm font-medium text-amber-900">
                                        Images will not be imported automatically
                                    </p>

                                    <p className="mt-1 text-xs leading-5 text-amber-800">
                                        Icecat images are displayed for reference only.
                                        After importing, add product images from the
                                        Product Images section.
                                    </p>
                                </div>
                            </div>


                            {/* Import button */}
                            <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">

                                <button
                                    type="button"
                                    onClick={() => {
                                        previewMutation.reset();
                                    }}
                                    disabled={importMutation.isPending}
                                    className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Clear Preview
                                </button>

                                <button
                                    type="button"
                                    onClick={handleImport}
                                    disabled={isBusy}
                                    className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {importMutation.isPending ? (
                                        <LoaderCircle
                                            size={18}
                                            className="animate-spin"
                                        />
                                    ) : (
                                        <Download size={18} />
                                    )}

                                    {importMutation.isPending
                                        ? "Importing..."
                                        : "Import Product"}
                                </button>
                            </div>
                        </div>
                    </div>


                    {/* Specifications preview */}
                    {preview.specifications?.length > 0 && (
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">

                            <div className="flex items-center gap-3 border-b border-slate-200 p-5">
                                <Package
                                    size={20}
                                    className="text-slate-500"
                                />

                                <div>
                                    <h2 className="font-semibold text-slate-900">
                                        Technical Specifications
                                    </h2>

                                    <p className="text-xs text-slate-500">
                                        {preview.specifications.length} specifications available
                                    </p>
                                </div>
                            </div>

                            <div className="divide-y divide-slate-100">
                                {preview.specifications.map(
                                    (specification, index) => (
                                        <div
                                            key={`${specification.name}-${index}`}
                                            className="grid gap-1 px-5 py-3 sm:grid-cols-[1fr_2fr]"
                                        >
                                            <div>
                                                <p className="text-xs font-medium text-slate-500">
                                                    {specification.group || "General"}
                                                </p>

                                                <p className="text-sm font-medium text-slate-800">
                                                    {specification.name}
                                                </p>
                                            </div>

                                            <p className="text-sm text-slate-600">
                                                {specification.value}
                                            </p>
                                        </div>
                                    )
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}

export default ImportProduct;
