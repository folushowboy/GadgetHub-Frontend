import { Package, Pencil } from "lucide-react";

function InventoryTable({
    inventory = [],
    lowStockThreshold = 5,
    onUpdateStock,
}) {
    const formatPrice = (price) => {
        return new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            maximumFractionDigits: 0,
        }).format(Number(price) || 0);
    };

    const getStockStatus = (variant) => {
        const quantity = Number(variant.stockQuantity);

        if (!variant.productIsActive || !variant.isActive) {
            return {
                label: "Inactive",
                className: "bg-slate-100 text-slate-600",
            };
        }

        if (quantity === 0) {
            return {
                label: "Out of Stock",
                className: "bg-red-100 text-red-700",
            };
        }

        if (quantity <= lowStockThreshold) {
            return {
                label: "Low Stock",
                className: "bg-amber-100 text-amber-700",
            };
        }

        return {
            label: "In Stock",
            className: "bg-green-100 text-green-700",
        };
    };

    if (inventory.length === 0) {
        return (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
                <Package className="mx-auto h-10 w-10 text-slate-400" />

                <h3 className="mt-3 font-semibold text-slate-800">
                    No inventory found
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                    Product variants will appear here when available.
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-4">
                <h2 className="font-semibold text-slate-900">
                    Product Inventory
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                    View stock levels for all product variants.
                </p>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                            <th className="px-5 py-4 font-semibold">Product</th>
                            <th className="px-5 py-4 font-semibold">SKU</th>
                            <th className="px-5 py-4 font-semibold">Variant</th>
                            <th className="px-5 py-4 font-semibold">Price</th>
                            <th className="px-5 py-4 font-semibold">Stock Quantity</th>
                            <th className="px-5 py-4 font-semibold">Status</th>

                            {onUpdateStock && (
                                <th className="px-5 py-4 text-right font-semibold">
                                    Action
                                </th>
                            )}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {inventory.map((variant) => {
                            const status = getStockStatus(variant);

                            return (
                                <tr
                                    key={variant.id}
                                    className="hover:bg-slate-50"
                                >
                                    <td className="px-5 py-4 font-medium text-slate-900">
                                        {variant.productName}
                                    </td>

                                    <td className="px-5 py-4 text-slate-600">
                                        {variant.sku}
                                    </td>

                                    <td className="px-5 py-4 text-slate-600">
                                        {variant.name || "Default"}

                                        {(variant.color ||
                                            variant.storage ||
                                            variant.ram) && (
                                            <p className="mt-1 text-xs text-slate-400">
                                                {[
                                                    variant.color,
                                                    variant.storage,
                                                    variant.ram,
                                                ]
                                                    .filter(Boolean)
                                                    .join(" • ")}
                                            </p>
                                        )}
                                    </td>

                                    <td className="px-5 py-4 text-slate-700">
                                        {formatPrice(variant.price)}
                                    </td>

                                    <td className="px-5 py-4">
                                        <span className="font-semibold text-slate-900">
                                            {Number(variant.stockQuantity) || 0}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4">
                                        <span
                                            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${status.className}`}
                                        >
                                            {status.label}
                                        </span>
                                    </td>

                                    {onUpdateStock && (
                                        <td className="px-5 py-4 text-right">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onUpdateStock(variant)
                                                }
                                                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                                            >
                                                <Pencil className="h-4 w-4" />
                                                Update Stock
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="border-t border-slate-200 px-5 py-3 text-sm text-slate-500">
                Showing {inventory.length} product variants
            </div>
        </div>
    );
}

export default InventoryTable;