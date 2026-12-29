import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";

import { useAdminInventory } from "../../hooks/admin/useAdminInventory";

import InventoryStats from "../../components/admin/inventory/InventoryStats";
import InventoryFilters from "../../components/admin/inventory/InventoryFilters";
import InventoryTable from "../../components/admin/inventory/InventoryTable";
import InventoryTableSkeleton from "../../components/admin/inventory/InventoryTableSkeleton";
import InventoryStockModal from "../../components/admin/inventory/InventoryStockModal";

const LOW_STOCK_THRESHOLD = 5;

function Inventory() {
    const inventoryQuery = useAdminInventory();

    const [searchTerm, setSearchTerm] = useState("");
    const [productFilter, setProductFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [pageNumber, setPageNumber] = useState(1);
    const [selectedVariant, setSelectedVariant] = useState(null);

    const inventory = inventoryQuery.data ?? [];

    // Get unique products for the product filter.
    const products = useMemo(() => {
        const uniqueProducts = new Map();

        inventory.forEach((variant) => {
            uniqueProducts.set(variant.productId, {
                id: variant.productId,
                name: variant.productName,
            });
        });

        return Array.from(uniqueProducts.values()).sort(
            (a, b) => a.name.localeCompare(b.name)
        );
    }, [inventory]);

    // Search and filter inventory.
    const filteredInventory = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();

        return inventory.filter((variant) => {
            const quantity = Number(variant.stockQuantity);

            const matchesSearch =
                !search ||
                [
                    variant.productName,
                    variant.sku,
                    variant.name,
                    variant.color,
                    variant.storage,
                    variant.ram,
                ]
                    .filter(Boolean)
                    .some((value) =>
                        String(value).toLowerCase().includes(search)
                    );

            const matchesProduct =
                productFilter === "all" ||
                variant.productId === productFilter;

            let matchesStatus = true;

            const isInactive =
                !variant.productIsActive || !variant.isActive;

            if (statusFilter === "inactive") {
                matchesStatus = isInactive;
            } else if (isInactive) {
                matchesStatus = statusFilter === "all";
            } else if (statusFilter === "in-stock") {
                matchesStatus = quantity > LOW_STOCK_THRESHOLD;
            } else if (statusFilter === "low-stock") {
                matchesStatus =
                    quantity > 0 &&
                    quantity <= LOW_STOCK_THRESHOLD;
            } else if (statusFilter === "out-of-stock") {
                matchesStatus = quantity === 0;
            }

            return (
                matchesSearch &&
                matchesProduct &&
                matchesStatus
            );
        });
    }, [inventory, searchTerm, productFilter, statusFilter]);

    // Pagination.
    const pageSize = 10;

    const totalPages = Math.max(
        1,
        Math.ceil(filteredInventory.length / pageSize)
    );

    const currentPage = Math.min(pageNumber, totalPages);

    const paginatedInventory = filteredInventory.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    const clearFilters = () => {
        setSearchTerm("");
        setProductFilter("all");
        setStatusFilter("all");
        setPageNumber(1);
    };

    const handleStockUpdated = async () => {
        setSelectedVariant(null);
        await inventoryQuery.refetch();
    };

    if (inventoryQuery.isPending) {
        return (
            <section className="space-y-6">
                <h1 className="text-2xl font-bold text-slate-900">
                    Inventory Management
                </h1>

                <InventoryTableSkeleton />
            </section>
        );
    }

    if (inventoryQuery.isError) {
        return (
            <section className="space-y-6">
                <h1 className="text-2xl font-bold text-slate-900">
                    Inventory Management
                </h1>

                <div className="rounded-xl border border-red-200 bg-red-50 p-6">
                    <h2 className="font-semibold text-red-800">
                        Unable to load inventory
                    </h2>

                    <p className="mt-2 text-sm text-red-700">
                        {inventoryQuery.error?.message}
                    </p>

                    <button
                        type="button"
                        onClick={() => inventoryQuery.refetch()}
                        className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                    >
                        Try Again
                    </button>
                </div>
            </section>
        );
    }

    return (
        <section className="space-y-6">
            {/* Page heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Inventory Management
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Monitor product stock levels and manage your inventory.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => inventoryQuery.refetch()}
                    disabled={inventoryQuery.isFetching}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                    <RefreshCw
                        className={`h-4 w-4 ${
                            inventoryQuery.isFetching
                                ? "animate-spin"
                                : ""
                        }`}
                    />

                    {inventoryQuery.isFetching
                        ? "Refreshing..."
                        : "Refresh"}
                </button>
            </div>

            {/* Summary cards */}
            <InventoryStats
                inventory={inventory}
                lowStockThreshold={LOW_STOCK_THRESHOLD}
            />

            {/* Search and filters */}
            <InventoryFilters
                searchTerm={searchTerm}
                setSearchTerm={(value) => {
                    setSearchTerm(value);
                    setPageNumber(1);
                }}
                productFilter={productFilter}
                setProductFilter={(value) => {
                    setProductFilter(value);
                    setPageNumber(1);
                }}
                statusFilter={statusFilter}
                setStatusFilter={(value) => {
                    setStatusFilter(value);
                    setPageNumber(1);
                }}
                products={products}
                onClear={clearFilters}
            />

            {/* Inventory table */}
            <InventoryTable
                inventory={paginatedInventory}
                lowStockThreshold={LOW_STOCK_THRESHOLD}
                onUpdateStock={setSelectedVariant}
            />

            {/* Pagination */}
            {filteredInventory.length > 0 && (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-slate-500">
                        Showing{" "}
                        {(currentPage - 1) * pageSize + 1}
                        {" - "}
                        {Math.min(
                            currentPage * pageSize,
                            filteredInventory.length
                        )}
                        {" of "}
                        {filteredInventory.length} variants
                    </p>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            disabled={currentPage === 1}
                            onClick={() =>
                                setPageNumber((page) =>
                                    Math.max(1, page - 1)
                                )
                            }
                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-40"
                        >
                            Previous
                        </button>

                        <span className="text-sm text-slate-600">
                            Page {currentPage} of {totalPages}
                        </span>

                        <button
                            type="button"
                            disabled={currentPage >= totalPages}
                            onClick={() =>
                                setPageNumber((page) =>
                                    Math.min(totalPages, page + 1)
                                )
                            }
                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}

            {/* Stock update modal */}
            {selectedVariant && (
                <InventoryStockModal
                    variant={selectedVariant}
                    onClose={() => setSelectedVariant(null)}
                    onUpdated={handleStockUpdated}
                />
            )}
        </section>
    );
}

export default Inventory;