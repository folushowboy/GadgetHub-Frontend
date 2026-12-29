import {
    Package,
    Boxes,
    AlertTriangle,
    XCircle,
} from "lucide-react";

function InventoryStats({ inventory = [], lowStockThreshold = 5 }) {
    const activeInventory = inventory.filter(
        (variant) => variant.isActive && variant.productIsActive
    );

    const totalVariants = inventory.length;

    const totalStock = activeInventory.reduce(
        (total, variant) =>
            total + (Number(variant.stockQuantity) || 0),
        0
    );

    const lowStockCount = activeInventory.filter((variant) => {
        const quantity = Number(variant.stockQuantity);

        return quantity > 0 && quantity <= lowStockThreshold;
    }).length;

    const outOfStockCount = activeInventory.filter(
        (variant) => Number(variant.stockQuantity) === 0
    ).length;

    const stats = [
        {
            title: "Total Variants",
            value: totalVariants,
            icon: Package,
            color: "text-blue-600",
            bg: "bg-blue-100",
        },
        {
            title: "Total Stock Units",
            value: totalStock,
            icon: Boxes,
            color: "text-green-600",
            bg: "bg-green-100",
        },
        {
            title: "Low Stock",
            value: lowStockCount,
            icon: AlertTriangle,
            color: "text-amber-600",
            bg: "bg-amber-100",
        },
        {
            title: "Out of Stock",
            value: outOfStockCount,
            icon: XCircle,
            color: "text-red-600",
            bg: "bg-red-100",
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                    <div
                        key={stat.title}
                        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-500">
                                    {stat.title}
                                </p>

                                <h2 className="mt-2 text-2xl font-bold text-slate-900">
                                    {stat.value.toLocaleString()}
                                </h2>
                            </div>

                            <div className={`rounded-lg p-3 ${stat.bg}`}>
                                <Icon className={`h-6 w-6 ${stat.color}`} />
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

export default InventoryStats;