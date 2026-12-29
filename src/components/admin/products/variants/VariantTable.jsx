import {
    Pencil,
    Boxes,
    Ban,
    RotateCcw,
    PackagePlus,
    Plus
} from "lucide-react";

import StatusBadge from "../../common/StatusBadge";

const formatPrice = (price) =>
    new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(price);


const ActionButton = ({
    icon: Icon,
    label,
    onClick,
    disabled,
    color = "blue"
}) => {
    const colors = {
        blue: "text-blue-600 hover:bg-blue-50",
        purple: "text-purple-600 hover:bg-purple-50",
        red: "text-red-600 hover:bg-red-50",
        green: "text-green-600 hover:bg-green-50"
    };

    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            onClick={onClick}
            disabled={disabled}
            className={`rounded-lg p-2 transition disabled:cursor-not-allowed disabled:opacity-40 ${colors[color]}`}
        >
            <Icon size={18} />
        </button>
    );
};


const VariantTable = ({
    variants,
    onCreate,
    onEdit,
    onUpdateStock,
    onActivate,
    onDeactivate,
    disabled = false
}) => {
    if (variants.length === 0) {
        return (
            <div className="flex flex-col items-center px-6 py-14 text-center">
                <div className="mb-4 rounded-full bg-slate-100 p-4 text-slate-400">
                    <PackagePlus size={32} />
                </div>

                <h3 className="font-semibold text-slate-900">
                    No variants yet
                </h3>

                <p className="mt-2 max-w-sm text-sm text-slate-500">
                    Add a variant to define the product's
                    price, options and available stock.
                </p>

                <button
                    type="button"
                    onClick={onCreate}
                    disabled={disabled}
                    className="mt-5 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                >
                    <Plus size={17} />
                    Add First Variant
                </button>
            </div>
        );
    }


    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
                <thead className="border-y border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                        <th className="px-5 py-3">
                            Variant
                        </th>

                        <th className="px-5 py-3">
                            Options
                        </th>

                        <th className="px-5 py-3">
                            Price
                        </th>

                        <th className="px-5 py-3">
                            Stock
                        </th>

                        <th className="px-5 py-3">
                            Status
                        </th>

                        <th className="px-5 py-3 text-right">
                            Actions
                        </th>
                    </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                    {variants.map((variant) => (
                        <tr
                            key={variant.id}
                            className="hover:bg-slate-50"
                        >
                            <td className="px-5 py-4">
                                <p className="font-semibold text-slate-900">
                                    {variant.name}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                    {variant.sku}
                                </p>
                            </td>

                            <td className="px-5 py-4">
                                <div className="space-y-1 text-xs text-slate-600">
                                    {variant.color && (
                                        <p>
                                            Colour: {variant.color}
                                        </p>
                                    )}

                                    {variant.storage && (
                                        <p>
                                            Storage: {variant.storage}
                                        </p>
                                    )}

                                    {variant.ram && (
                                        <p>
                                            RAM: {variant.ram}
                                        </p>
                                    )}

                                    {!variant.color &&
                                        !variant.storage &&
                                        !variant.ram && (
                                            <span>—</span>
                                        )}
                                </div>
                            </td>

                            <td className="whitespace-nowrap px-5 py-4">
                                <p className="font-semibold text-slate-900">
                                    {formatPrice(variant.price)}
                                </p>

                                {variant.compareAtPrice != null && (
                                    <p className="mt-1 text-xs text-slate-400 line-through">
                                        {formatPrice(
                                            variant.compareAtPrice
                                        )}
                                    </p>
                                )}
                            </td>

                            <td className="px-5 py-4">
                                <p className="font-semibold text-slate-900">
                                    {variant.stockQuantity.toLocaleString()}
                                </p>

                                <p
                                    className={`mt-1 text-xs ${
                                        variant.stockQuantity === 0
                                            ? "text-red-600"
                                            : variant.stockQuantity <= 5
                                                ? "text-amber-600"
                                                : "text-green-600"
                                    }`}
                                >
                                    {variant.stockQuantity === 0
                                        ? "Out of stock"
                                        : variant.stockQuantity <= 5
                                            ? "Low stock"
                                            : "Stock available"}
                                </p>
                            </td>

                            <td className="px-5 py-4">
                                <StatusBadge
                                    isActive={variant.isActive}
                                />
                            </td>

                            <td className="px-5 py-4">
                                <div className="flex justify-end gap-1">
                                    <ActionButton
                                        icon={Pencil}
                                        label={`Edit ${variant.name}`}
                                        onClick={() =>
                                            onEdit(variant)
                                        }
                                        disabled={disabled}
                                    />

                                    <ActionButton
                                        icon={Boxes}
                                        label={`Update stock for ${variant.name}`}
                                        onClick={() =>
                                            onUpdateStock(variant)
                                        }
                                        disabled={disabled}
                                        color="purple"
                                    />

                                    {variant.isActive ? (
                                        <ActionButton
                                            icon={Ban}
                                            label={`Deactivate ${variant.name}`}
                                            onClick={() =>
                                                onDeactivate(variant)
                                            }
                                            disabled={disabled}
                                            color="red"
                                        />
                                    ) : (
                                        <ActionButton
                                            icon={RotateCcw}
                                            label={`Activate ${variant.name}`}
                                            onClick={() =>
                                                onActivate(variant)
                                            }
                                            disabled={disabled}
                                            color="green"
                                        />
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default VariantTable;