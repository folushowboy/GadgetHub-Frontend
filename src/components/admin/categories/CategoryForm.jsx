import { useState } from "react";

import {
    LoaderCircle,
    ImageOff,
    Info,
} from "lucide-react";

const INPUT_CLASS =
    "w-full rounded-lg border border-slate-300 px-3 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50";

function isValidImageUrl(value) {
    if (!value) return true;

    try {
        const url = new URL(value);

        return (
            url.protocol === "https:" ||
            url.protocol === "http:"
        );
    } catch {
        return false;
    }
}

function CategoryForm({
    category = null,
    onSubmit,
    onCancel,
    isSubmitting = false,
}) {
    const isEditing = Boolean(category);

    const [form, setForm] = useState({
        name: category?.name ?? "",
        description: category?.description ?? "",
        imageUrl: category?.imageUrl ?? "",
        isActive: category?.isActive ?? true,
    });

    const [errors, setErrors] = useState({});

    const [imageFailed, setImageFailed] =
        useState(false);

    function handleChange(event) {
        const { name, value, type, checked } =
            event.target;

        setForm((previous) => ({
            ...previous,
            [name]: type === "checkbox"
                ? checked
                : value,
        }));

        setErrors((previous) => ({
            ...previous,
            [name]: undefined,
        }));

        if (name === "imageUrl") {
            setImageFailed(false);
        }
    }

    function validateForm() {
        const validationErrors = {};

        const name = form.name.trim();

        const description = form.description.trim();

        const imageUrl = form.imageUrl.trim();

        if (!name) {
            validationErrors.name =
                "Category name is required.";
        } else if (name.length > 100) {
            validationErrors.name =
                "Category name must not exceed 100 characters.";
        }

        if (description.length > 500) {
            validationErrors.description =
                "Description must not exceed 500 characters.";
        }

        if (imageUrl.length > 2048) {
            validationErrors.imageUrl =
                "Image URL must not exceed 2048 characters.";
        } else if (!isValidImageUrl(imageUrl)) {
            validationErrors.imageUrl =
                "Enter a valid HTTP or HTTPS image URL.";
        }

        setErrors(validationErrors);

        return Object.keys(validationErrors).length === 0;
    }

    function handleSubmit(event) {
        event.preventDefault();

        if (isSubmitting || !validateForm()) {
            return;
        }

        const payload = {
            name: form.name.trim(),

            description:
                form.description.trim() || null,

            imageUrl:
                form.imageUrl.trim() || null,
        };

        // IsActive is required only when updating
        if (isEditing) {
            payload.isActive = form.isActive;
        }

        onSubmit(payload);
    }

    const previewUrl = form.imageUrl.trim();

    const canPreviewImage =
        previewUrl &&
        isValidImageUrl(previewUrl);

    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5"
        >

            {/* Category Name */}
            <div>
                <label
                    htmlFor="category-name"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                >
                    Category Name
                    <span className="ml-1 text-red-500">
                        *
                    </span>
                </label>

                <input
                    id="category-name"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    maxLength={100}
                    required
                    disabled={isSubmitting}
                    placeholder="e.g. Computer Accessories"
                    className={INPUT_CLASS}
                />

                {errors.name && (
                    <p className="mt-1 text-xs text-red-600">
                        {errors.name}
                    </p>
                )}

                <p className="mt-1 text-right text-xs text-slate-400">
                    {form.name.length}/100
                </p>
            </div>

            {/* Description */}
            <div>
                <label
                    htmlFor="category-description"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                >
                    Description
                </label>

                <textarea
                    id="category-description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    maxLength={500}
                    rows={4}
                    disabled={isSubmitting}
                    placeholder="Enter a brief category description..."
                    className={`${INPUT_CLASS} resize-y`}
                />

                {errors.description && (
                    <p className="mt-1 text-xs text-red-600">
                        {errors.description}
                    </p>
                )}

                <p className="mt-1 text-right text-xs text-slate-400">
                    {form.description.length}/500
                </p>
            </div>

            {/* Image URL */}
            <div>
                <label
                    htmlFor="category-image"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                >
                    Image URL
                </label>

                <input
                    id="category-image"
                    type="url"
                    name="imageUrl"
                    value={form.imageUrl}
                    onChange={handleChange}
                    maxLength={2048}
                    disabled={isSubmitting}
                    placeholder="https://example.com/image.jpg"
                    className={INPUT_CLASS}
                />

                {errors.imageUrl && (
                    <p className="mt-1 text-xs text-red-600">
                        {errors.imageUrl}
                    </p>
                )}

                <p className="mt-2 text-xs text-slate-500">
                    Optional. Enter a direct link to an image.
                </p>
            </div>

            {/* Image Preview */}
            {canPreviewImage && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">

                    <p className="mb-3 text-xs font-medium text-slate-500">
                        Image Preview
                    </p>

                    {imageFailed ? (
                        <div className="flex h-32 flex-col items-center justify-center gap-2 text-slate-400">
                            <ImageOff size={30} />

                            <p className="text-xs">
                                Unable to load image
                            </p>
                        </div>
                    ) : (
                        <img
                            src={previewUrl}
                            alt="Category preview"
                            onError={() => setImageFailed(true)}
                            referrerPolicy="no-referrer"
                            className="mx-auto h-32 max-w-full rounded-lg object-contain"
                        />
                    )}
                </div>
            )}

            {/* Active Status - Edit Only */}
            {isEditing ? (
                <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4">

                    <div>
                        <p className="text-sm font-semibold text-slate-900">
                            Active Category
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                            Allow this category to be visible
                            in the storefront.
                        </p>
                    </div>

                    <input
                        type="checkbox"
                        name="isActive"
                        checked={form.isActive}
                        onChange={handleChange}
                        disabled={isSubmitting}
                        aria-label="Active category"
                        className="h-5 w-5 shrink-0 accent-blue-600"
                    />
                </div>
            ) : (
                <div className="flex items-start gap-2 rounded-lg bg-blue-50 p-3 text-xs leading-5 text-blue-700">

                    <Info
                        size={17}
                        className="mt-0.5 shrink-0"
                    />

                    <p>
                        New categories are active by default.
                        The slug is automatically generated
                        from the category name.
                    </p>
                </div>
            )}

            {/* Form Actions */}
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">

                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isSubmitting}
                    className="rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    {isSubmitting && (
                        <LoaderCircle
                            size={17}
                            className="animate-spin"
                        />
                    )}

                    {isSubmitting
                        ? "Saving..."
                        : isEditing
                            ? "Save Changes"
                            : "Create Category"}
                </button>
            </div>
        </form>
    );
}

export default CategoryForm;