
import { Search, Filter, RotateCcw } from "lucide-react";

function InventoryFilters({
    searchTerm,
    setSearchTerm,
    productFilter,
    setProductFilter,
    statusFilter,
    setStatusFilter,
    products,
    onClear,
}) {
    const hasFilters =
        searchTerm !== "" ||
        productFilter !== "all" ||
        statusFilter !== "all";

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Filter className="h-5 w-5 text-slate-500" />
                    <h2 className="font-semibold text-slate-900">
                        Filter Inventory
                    </h2>
                </div>

                {hasFilters && (
                    <button
                        type="button"
                        onClick={onClear}
                        className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
                    >
                        <RotateCcw className="h-4 w-4" />
                        Clear filters
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {/* Search */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(event) =>
                            setSearchTerm(event.target.value)
                        }
                        placeholder="Search product, SKU or variant..."
                        className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                </div>

                {/* Product filter */}
                <select
                    value={productFilter}
                    onChange={(event) =>
                        setProductFilter(event.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                    <option value="all">All Products</option>

                    {products.map((product) => (
                        <option
                            key={product.id}
                            value={product.id}
                        >
                            {product.name}
                        </option>
                    ))}
                </select>

                {/* Status filter */}
                <select
                    value={statusFilter}
                    onChange={(event) =>
                        setStatusFilter(event.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                    <option value="all">All Stock Statuses</option>
                    <option value="in-stock">In Stock</option>
                    <option value="low-stock">Low Stock</option>
                    <option value="out-of-stock">Out of Stock</option>
                    <option value="inactive">Inactive</option>
                </select>
            </div>
        </div>
    );
}

export default InventoryFilters;
