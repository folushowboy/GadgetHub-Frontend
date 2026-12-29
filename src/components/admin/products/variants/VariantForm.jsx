import { useState } from "react";
import { LoaderCircle } from "lucide-react";

const INPUT_CLASS =
    "w-full rounded-lg border border-slate-300 px-3 py-2.5 " +
    "text-sm outline-none focus:border-blue-500 " +
    "focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100";

const LABEL_CLASS =
    "mb-1.5 block text-sm font-medium text-slate-700";

const optionalValue = (value) =>
    value.trim() || null;

const MAX_STOCK = 2147483647;

// Conservative frontend limit to avoid unsafe JS money precision.
const MAX_SAFE_PRICE = 10000000000000;

const isValidPrice = (value) => {
    const normalized = value.trim();

    return (
        /^\d+(\.\d{1,2})?$/.test(normalized) &&
        Number.isFinite(Number(normalized)) &&
        Number(normalized) > 0 &&
        Number(normalized) <= MAX_SAFE_PRICE
    );
};

const FormField = ({
    label,
    name,
    error,
    required,
    children
}) => (
    <div>
        <label htmlFor={name} className={LABEL_CLASS}>
            {label}

            {required && (
                <span className="ml-1 text-red-500">*</span>
            )}
        </label>

        {children}

        {error && (
            <p className="mt-1 text-xs text-red-600">
                {error}
            </p>
        )}
    </div>
);

const VariantForm = ({
    variant = null,
    onSubmit,
    onCancel,
    isSubmitting = false
}) => {
    const isEditing = Boolean(variant);

    const [form, setForm] = useState({
        sku: variant?.sku ?? "",
        name: variant?.name ?? "",
        color: variant?.color ?? "",
        storage: variant?.storage ?? "",
        ram: variant?.ram ?? "",
        price: String(variant?.price ?? ""),
        compareAtPrice: String(
            variant?.compareAtPrice ?? ""
        ),
        stockQuantity: String(
            variant?.stockQuantity ?? 0
        )
    });

    const [errors, setErrors] = useState({});


    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));

        setErrors((previous) => ({
            ...previous,
            [name]: undefined,

            ...(name === "price"
                ? { compareAtPrice: undefined }
                : {})
        }));
    };


    const validate = () => {
        const nextErrors = {};

        if (!form.sku.trim()) {
            nextErrors.sku = "SKU is required.";
        } else if (form.sku.trim().length > 100) {
            nextErrors.sku =
                "SKU cannot exceed 100 characters.";
        }

        if (!form.name.trim()) {
            nextErrors.name = "Variant name is required.";
        } else if (form.name.trim().length > 200) {
            nextErrors.name =
                "Name cannot exceed 200 characters.";
        }

        ["color", "storage", "ram"].forEach((field) => {
            if (form[field].trim().length > 50) {
                nextErrors[field] =
                    "Cannot exceed 50 characters.";
            }
        });

        if (!isValidPrice(form.price)) {
            nextErrors.price =
                "Enter a valid positive price with up to two decimal places.";
        }

        if (form.compareAtPrice.trim()) {
            if (!isValidPrice(form.compareAtPrice)) {
                nextErrors.compareAtPrice =
                    "Enter a valid price with up to two decimal places.";
            } else if (
                Number(form.compareAtPrice) <=
                Number(form.price)
            ) {
                nextErrors.compareAtPrice =
                    "Compare-at price must be greater than price.";
            }
        }

        if (!isEditing) {
            const quantity = Number(form.stockQuantity);

            if (
                !/^\d+$/.test(form.stockQuantity.trim()) ||
                !Number.isInteger(quantity) ||
                quantity < 0 ||
                quantity > MAX_STOCK
            ) {
                nextErrors.stockQuantity =
                    "Enter a valid non-negative whole number.";
            }
        }

        setErrors(nextErrors);

        return Object.keys(nextErrors).length === 0;
    };


    const handleSubmit = (event) => {
        event.preventDefault();

        if (isSubmitting || !validate()) return;

        const payload = {
            sku: form.sku.trim().toUpperCase(),
            name: form.name.trim(),
            color: optionalValue(form.color),
            storage: optionalValue(form.storage),
            ram: optionalValue(form.ram),
            price: Number(form.price),

            compareAtPrice: form.compareAtPrice.trim()
                ? Number(form.compareAtPrice)
                : null
        };

        if (!isEditing) {
            payload.stockQuantity = Number(
                form.stockQuantity
            );
        }

        onSubmit(payload);
    };


    const renderInput = (
        name,
        label,
        {
            placeholder = "",
            maxLength,
            required = false,
            inputMode
        } = {}
    ) => (
        <FormField
            name={name}
            label={label}
            error={errors[name]}
            required={required}
        >
            <input
                id={name}
                name={name}
                type="text"
                inputMode={inputMode}
                value={form[name]}
                onChange={handleChange}
                placeholder={placeholder}
                maxLength={maxLength}
                disabled={isSubmitting}
                required={required}
                aria-invalid={Boolean(errors[name])}
                className={INPUT_CLASS}
            />
        </FormField>
    );


    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5"
        >
            {renderInput("name", "Variant Name", {
                placeholder: "256GB Black Titanium",
                maxLength: 200,
                required: true
            })}

            {renderInput("sku", "SKU", {
                placeholder: "IP16PM-256-BLK",
                maxLength: 100,
                required: true
            })}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {renderInput("color", "Colour", {
                    placeholder: "Black",
                    maxLength: 50
                })}

                {renderInput("storage", "Storage", {
                    placeholder: "256GB",
                    maxLength: 50
                })}

                {renderInput("ram", "RAM", {
                    placeholder: "8GB",
                    maxLength: 50
                })}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {renderInput("price", "Selling Price (₦)", {
                    placeholder: "150000",
                    inputMode: "decimal",
                    required: true
                })}

                {renderInput(
                    "compareAtPrice",
                    "Compare-at Price (₦)",
                    {
                        placeholder: "180000",
                        inputMode: "decimal"
                    }
                )}
            </div>

            <p className="text-xs text-slate-500">
                Compare-at price is optional and must be
                greater than the selling price.
            </p>

            {!isEditing && (
                <>
                    {renderInput(
                        "stockQuantity",
                        "Initial Stock Quantity",
                        {
                            placeholder: "0",
                            inputMode: "numeric",
                            required: true
                        }
                    )}

                    <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                        New variants are active by default.
                        The parent product must still be
                        published before customers can
                        purchase it.
                    </div>
                </>
            )}

            {isEditing && (
                <div className="rounded-lg bg-slate-100 p-3 text-sm text-slate-600">
                    Use the separate stock and activation
                    actions to manage inventory and
                    variant availability.
                </div>
            )}

            <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isSubmitting}
                    className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 disabled:opacity-50"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    {isSubmitting && (
                        <LoaderCircle
                            size={16}
                            className="animate-spin"
                        />
                    )}

                    {isSubmitting
                        ? "Saving..."
                        : isEditing
                            ? "Save Changes"
                            : "Create Variant"}
                </button>
            </div>
        </form>
    );
};

export default VariantForm;