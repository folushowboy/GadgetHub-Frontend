import { useState } from "react";
import { X } from "lucide-react";
import { useUpdateProductVariantStock } from "../../../hooks/admin/useAdminProductVariants";

function InventoryStockModal({ variant, onClose, onUpdated }) {
    const currentQuantity = Number(variant.stockQuantity);

    const [stockQuantity, setStockQuantity] = useState(
        String(currentQuantity)
    );

    const [validationError, setValidationError] = useState("");

    const stockMutation = useUpdateProductVariantStock(
        variant.productId
    );

    const handleSubmit = async (event) => {
        event.preventDefault();

        const newQuantity = Number(stockQuantity);

        if (
            stockQuantity.trim() === "" ||
            !Number.isSafeInteger(newQuantity) ||
            newQuantity < 0
        ) {
            setValidationError(
                "Enter a valid whole number greater than or equal to zero."
            );
            return;
        }

        if (newQuantity === currentQuantity) {
            setValidationError(
                "The new quantity is the same as the current quantity."
            );
            return;
        }

        setValidationError("");

        try {
            await stockMutation.mutateAsync({
                variantId: variant.id,
                stock: {
                    stockQuantity: newQuantity,
                    expectedStockQuantity: currentQuantity,
                },
            });

            await onUpdated();
        } catch {
            // The mutation hook handles the error notification.
            // Keep the modal open so the administrator can retry.
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="update-stock-title"
        >
            <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                    <div>
                        <h2
                            id="update-stock-title"
                            className="text-lg font-semibold text-slate-900"
                        >
                            Update Stock
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Change the available stock quantity.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={stockMutation.isPending}
                        aria-label="Close modal"
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5 p-6">
                    <div className="rounded-lg bg-slate-50 p-4">
                        <p className="font-semibold text-slate-900">
                            {variant.productName}
                        </p>

                        <p className="mt-1 text-sm text-slate-600">
                            {variant.name || "Default variant"}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                            SKU: {variant.sku}
                        </p>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Current Stock
                        </label>

                        <input
                            type="number"
                            value={currentQuantity}
                            disabled
                            className="w-full rounded-lg border border-slate-200 bg-slate-100 px-4 py-3"
                        />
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
                            type="number"
                            min="0"
                            step="1"
                            value={stockQuantity}
                            onChange={(event) => {
                                setStockQuantity(event.target.value);
                                setValidationError("");
                            }}
                            required
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                        {validationError && (
                            <p className="mt-2 text-sm text-red-600">
                                {validationError}
                            </p>
                        )}
                    </div>

                    <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                        The update will be checked against the current
                        database quantity to prevent overwriting another
                        administrator's changes.
                    </div>

                    <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={stockMutation.isPending}
                            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={stockMutation.isPending}
                            className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                        >
                            {stockMutation.isPending
                                ? "Updating..."
                                : "Save Changes"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default InventoryStockModal;