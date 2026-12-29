import { useState } from "react";
import {
    Boxes,
    LoaderCircle,
    Info
} from "lucide-react";

const MAX_STOCK = 2147483647;

const VariantStockForm = ({
    variant,
    onSubmit,
    onCancel,
    isSubmitting = false
}) => {
    const [expectedStockQuantity] = useState(
        variant.stockQuantity
    );

    const [stockQuantity, setStockQuantity] = useState(
        String(variant.stockQuantity)
    );

    const [error, setError] = useState("");

    const quantity = Number(stockQuantity);

    const difference =
        quantity - expectedStockQuantity;


    const handleSubmit = (event) => {
        event.preventDefault();

        if (isSubmitting) return;

        if (
            !/^\d+$/.test(stockQuantity.trim()) ||
            !Number.isInteger(quantity) ||
            quantity < 0 ||
            quantity > MAX_STOCK
        ) {
            setError(
                "Enter a valid non-negative whole number."
            );

            return;
        }

        if (quantity === expectedStockQuantity) {
            setError("The stock quantity has not changed.");
            return;
        }

        setError("");

        onSubmit({
            stockQuantity: quantity,
            expectedStockQuantity
        });
    };


    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5"
        >
            <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-4">
                <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
                    <Boxes size={24} />
                </div>

                <div>
                    <p className="font-semibold text-slate-900">
                        {variant.name}
                    </p>

                    <p className="text-sm text-slate-500">
                        {variant.sku}
                    </p>
                </div>
            </div>

            <div>
                <p className="text-sm text-slate-500">
                    Current Stock
                </p>

                <p className="mt-1 text-3xl font-bold text-slate-900">
                    {expectedStockQuantity.toLocaleString()}
                </p>
            </div>

            <div>
                <label
                    htmlFor="newStockQuantity"
                    className="mb-2 block text-sm font-medium text-slate-700"
                >
                    New Stock Quantity
                </label>

                <input
                    id="newStockQuantity"
                    type="text"
                    inputMode="numeric"
                    value={stockQuantity}
                    disabled={isSubmitting}
                    onChange={(event) => {
                        setStockQuantity(event.target.value);
                        setError("");
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                {error && (
                    <p className="mt-1 text-sm text-red-600">
                        {error}
                    </p>
                )}
            </div>

            {/^\d+$/.test(stockQuantity.trim()) &&
                quantity <= MAX_STOCK &&
                difference !== 0 && (
                    <div className="rounded-lg bg-slate-100 p-3 text-sm">
                        Stock adjustment:{" "}

                        <span
                            className={
                                difference > 0
                                    ? "font-semibold text-green-600"
                                    : "font-semibold text-red-600"
                            }
                        >
                            {difference > 0 ? "+" : ""}
                            {difference.toLocaleString()} units
                        </span>
                    </div>
                )}

            <div className="flex gap-2 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                <Info size={18} className="shrink-0" />

                <p>
                    Enter the new total stock quantity,
                    not the number of units you want to add.
                    If stock changes before you save,
                    you will need to review the latest quantity.
                </p>
            </div>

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
                        ? "Updating..."
                        : "Update Stock"}
                </button>
            </div>
        </form>
    );
};

export default VariantStockForm;