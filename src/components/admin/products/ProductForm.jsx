import { useState } from "react";

import {
    LoaderCircle,
    Info,
    Star,
} from "lucide-react";

import toast from "react-hot-toast";

const INPUT_CLASS =
    "w-full rounded-lg border border-slate-300 px-4 py-3 " +
    "text-sm outline-none focus:border-blue-500 " +
    "focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100";

function ProductForm({
    product = null,
    categories = [],
    brands = [],
    onSubmit,
    onCancel,
    isSubmitting = false,
}) {
    const isEditing = Boolean(product);

    const [form, setForm] = useState({
        name: product?.name ?? "",
        description: product?.description ?? "",
        modelNumber: product?.modelNumber ?? "",
        categoryId: product?.categoryId ?? "",
        brandId: product?.brandId ?? "",
        isFeatured: product?.isFeatured ?? false,
    });

    const activeCategories = categories.filter(
        (category) => category.isActive
    );

    const activeBrands = brands.filter(
        (brand) => brand.isActive
    );

    const hasValidCategory = activeCategories.some(
        (category) => category.id === form.categoryId
    );

    const hasValidBrand = activeBrands.some(
        (brand) => brand.id === form.brandId
    );

    function handleChange(event) {
        const {
            name,
            value,
            type,
            checked,
        } = event.target;

        setForm((previous) => ({
            ...previous,

            [name]: type === "checkbox"
                ? checked
                : value,
        }));
    }


    function handleSubmit(event) {
        event.preventDefault();

        if (isSubmitting) return;

        const name = form.name.trim();

        const description = form.description.trim();

        const modelNumber = form.modelNumber.trim();

        if (!name || name.length > 200) {
            toast.error(
                "Enter a valid product name of up to 200 characters."
            );

            return;
        }

        if (!description || description.length > 5000) {
            toast.error(
                "Enter a valid product description of up to 5000 characters."
            );

            return;
        }

        if (modelNumber.length > 100) {
            toast.error(
                "Model number cannot exceed 100 characters."
            );

            return;
        }

        if (!hasValidCategory) {
            toast.error("Select an active category.");
            return;
        }

        if (!hasValidBrand) {
            toast.error("Select an active brand.");
            return;
        }

        const payload = {
            name,
            description,
            modelNumber: modelNumber || null,
            categoryId: form.categoryId,
            brandId: form.brandId,
        };

        // Featured status is only included when updating
        if (isEditing) {
            payload.isFeatured = form.isFeatured;
        }

        onSubmit(payload);
    }


    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-6"
        >
            <fieldset
                disabled={isSubmitting}
                className="space-y-6"
            >
                {/* Basic information */}
                <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">

                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            Basic Information
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Enter the main information about the product.
                        </p>
                    </div>

                    {/* Product name */}
                    <div>
                        <label
                            htmlFor="product-name"
                            className="mb-2 block text-sm font-medium text-slate-700"
                        >
                            Product Name *
                        </label>

                        <input
                            id="product-name"
                            name="name"
                            type="text"
                            value={form.name}
                            onChange={handleChange}
                            maxLength={200}
                            placeholder="e.g. iPhone 16 Pro Max"
                            required
                            className={INPUT_CLASS}
                        />

                        <p className="mt-1 text-right text-xs text-slate-400">
                            {form.name.length}/200
                        </p>
                    </div>

                    {/* Description */}
                    <div>
                        <label
                            htmlFor="product-description"
                            className="mb-2 block text-sm font-medium text-slate-700"
                        >
                            Description *
                        </label>

                        <textarea
                            id="product-description"
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            maxLength={5000}
                            rows={7}
                            placeholder="Enter a detailed product description..."
                            required
                            className={INPUT_CLASS}
                        />

                        <p className="mt-1 text-right text-xs text-slate-400">
                            {form.description.length}/5000
                        </p>
                    </div>

                    {/* Model number */}
                    <div>
                        <label
                            htmlFor="product-model"
                            className="mb-2 block text-sm font-medium text-slate-700"
                        >
                            Model Number
                        </label>

                        <input
                            id="product-model"
                            name="modelNumber"
                            type="text"
                            value={form.modelNumber}
                            onChange={handleChange}
                            maxLength={100}
                            placeholder="e.g. IPHONE-16-PRO-MAX"
                            className={INPUT_CLASS}
                        />
                    </div>
                </div>

                {/* Product classification */}
                <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">

                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            Product Classification
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Assign an active category and brand.
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">

                        {/* Category */}
                        <div>
                            <label
                                htmlFor="product-category"
                                className="mb-2 block text-sm font-medium text-slate-700"
                            >
                                Category *
                            </label>

                            <select
                                id="product-category"
                                name="categoryId"
                                value={form.categoryId}
                                onChange={handleChange}
                                required
                                className={INPUT_CLASS}
                            >
                                <option value="">
                                    Select category
                                </option>

                                {form.categoryId &&
                                    !hasValidCategory && (
                                    <option
                                        value={form.categoryId}
                                        disabled
                                    >
                                        Current category is inactive
                                    </option>
                                )}

                                {activeCategories.map((category) => (
                                    <option
                                        key={category.id}
                                        value={category.id}
                                    >
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Brand */}
                        <div>
                            <label
                                htmlFor="product-brand"
                                className="mb-2 block text-sm font-medium text-slate-700"
                            >
                                Brand *
                            </label>

                            <select
                                id="product-brand"
                                name="brandId"
                                value={form.brandId}
                                onChange={handleChange}
                                required
                                className={INPUT_CLASS}
                            >
                                <option value="">
                                    Select brand
                                </option>

                                {form.brandId &&
                                    !hasValidBrand && (
                                    <option
                                        value={form.brandId}
                                        disabled
                                    >
                                        Current brand is inactive
                                    </option>
                                )}

                                {activeBrands.map((brand) => (
                                    <option
                                        key={brand.id}
                                        value={brand.id}
                                    >
                                        {brand.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {(!activeCategories.length ||
                        !activeBrands.length) && (
                        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                            At least one active category and brand
                            must exist before saving a product.
                        </p>
                    )}
                </div>

                {/* Featured status */}
                {isEditing && (
                    <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">

                        <div className="flex items-center gap-2">
                            <Star
                                size={20}
                                className="text-amber-500"
                            />

                            <h2 className="text-lg font-semibold text-slate-900">
                                Featured Product
                            </h2>
                        </div>

                        <label className="mt-5 flex items-center gap-3">
                            <input
                                type="checkbox"
                                name="isFeatured"
                                checked={form.isFeatured}
                                onChange={handleChange}
                                className="h-4 w-4 accent-blue-600"
                            />

                            <span className="text-sm font-medium text-slate-700">
                                Mark as a featured product
                            </span>
                        </label>

                        <p className="mt-2 text-sm text-slate-500">
                            Featured products can be highlighted
                            on the storefront when eligible for public display.
                        </p>
                    </div>
                )}

                {/* Creation information */}
                {!isEditing && (
                    <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-5">
                        <Info
                            size={22}
                            className="shrink-0 text-blue-600"
                        />

                        <div>
                            <p className="font-medium text-blue-900">
                                Product will be saved as a draft
                            </p>

                            <p className="mt-1 text-sm text-blue-700">
                                Add variants, images and specifications
                                after creating the product.
                            </p>
                        </div>
                    </div>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="cursor-pointer rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={
                            isSubmitting ||
                            !activeCategories.length ||
                            !activeBrands.length
                        }
                        className="flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isSubmitting && (
                            <LoaderCircle
                                size={18}
                                className="animate-spin"
                            />
                        )}

                        {isSubmitting
                            ? "Saving..."
                            : isEditing
                                ? "Save Changes"
                                : "Create Product"}
                    </button>
                </div>
            </fieldset>
        </form>
    );
}

export default ProductForm;