import { useState } from "react";
import { LoaderCircle, ImageIcon } from "lucide-react";
import toast from "react-hot-toast";

function BrandForm({
    brand = null,
    onSubmit,
    onCancel,
    isSubmitting = false,
}) {
    const isEditing = Boolean(brand);

    const [form, setForm] = useState({
        name: brand?.name ?? "",
        description: brand?.description ?? "",
        logoUrl: brand?.logoUrl ?? "",
        isActive: brand?.isActive ?? true,
    });

    function handleChange(event) {
        const { name, value, type, checked } = event.target;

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

        if (!form.name.trim()) {
            toast.error("Brand name is required.");
            return;
        }

        const logoUrl = form.logoUrl.trim();

        if (logoUrl) {
            try {
                const url = new URL(logoUrl);

                if (!["http:", "https:"].includes(url.protocol)) {
                    throw new Error("Invalid URL");
                }
            } catch {
                toast.error("Please provide a valid logo URL.");
                return;
            }
        }

        const payload = {
            name: form.name.trim(),
            description: form.description.trim() || null,
            logoUrl: logoUrl || null,
        };

        // IsActive is only required when updating
        if (isEditing) {
            payload.isActive = form.isActive;
        }

        onSubmit(payload);
    }

    const inputClass =
        "w-full rounded-lg border border-slate-300 px-4 py-2.5 " +
        "text-sm outline-none focus:border-blue-500 " +
        "focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100";

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-5"
        >
            {/* Brand name */}
            <div>
                <label
                    htmlFor="brand-name"
                    className="mb-2 block text-sm font-medium text-slate-700"
                >
                    Brand Name *
                </label>

                <input
                    id="brand-name"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Logitech"
                    maxLength={100}
                    required
                    disabled={isSubmitting}
                    className={inputClass}
                />
            </div>

            {/* Description */}
            <div>
                <label
                    htmlFor="brand-description"
                    className="mb-2 block text-sm font-medium text-slate-700"
                >
                    Description
                </label>

                <textarea
                    id="brand-description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Enter a brief brand description"
                    maxLength={500}
                    rows={4}
                    disabled={isSubmitting}
                    className={inputClass}
                />

                <p className="mt-1 text-right text-xs text-slate-400">
                    {form.description.length}/500
                </p>
            </div>

            {/* Logo URL */}
            <div>
                <label
                    htmlFor="brand-logo"
                    className="mb-2 block text-sm font-medium text-slate-700"
                >
                    Logo URL
                </label>

                <div className="relative">
                    <ImageIcon
                        size={18}
                        className="absolute left-3 top-3 text-slate-400"
                    />

                    <input
                        id="brand-logo"
                        type="url"
                        name="logoUrl"
                        value={form.logoUrl}
                        onChange={handleChange}
                        placeholder="https://example.com/logo.png"
                        maxLength={2048}
                        disabled={isSubmitting}
                        className={`${inputClass} pl-10`}
                    />
                </div>

                <p className="mt-2 text-xs text-slate-500">
                    Optional. Enter a direct URL to the brand logo.
                </p>
            </div>

            {/* Active status - editing only */}
            {isEditing && (
                <div className="rounded-lg border border-slate-200 p-4">
                    <label className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            name="isActive"
                            checked={form.isActive}
                            onChange={handleChange}
                            disabled={isSubmitting}
                            className="h-4 w-4 accent-blue-600"
                        />

                        <span className="text-sm font-medium text-slate-700">
                            Active brand
                        </span>
                    </label>

                    <p className="mt-2 text-xs text-slate-500">
                        Inactive brands and their associated products
                        may become unavailable on the storefront.
                    </p>
                </div>
            )}

            {/* Form actions */}
            <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isSubmitting}
                    className="cursor-pointer rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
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
                            : "Create Brand"}
                </button>
            </div>
        </form>
    );
}

export default BrandForm;