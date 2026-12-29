import {
    Search,
    X,
} from "lucide-react";

function CategoryFilters({
    search,
    status,
    onSearchChange,
    onStatusChange,
    onReset,
}) {
    const hasFilters =
        Boolean(search) || status !== "all";

    return (
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center">

            {/* Search */}
            <div className="relative flex-1">

                <Search
                    size={19}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                    type="search"
                    value={search}
                    onChange={(event) =>
                        onSearchChange(event.target.value)
                    }
                    placeholder="Search categories..."
                    aria-label="Search categories"
                    className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
            </div>

            {/* Status Filter */}
            <select
                value={status}
                onChange={(event) =>
                    onStatusChange(event.target.value)
                }
                aria-label="Filter category status"
                className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500"
            >
                <option value="all">
                    All Statuses
                </option>

                <option value="active">
                    Active
                </option>

                <option value="inactive">
                    Inactive
                </option>
            </select>

            {hasFilters && (
                <button
                    type="button"
                    onClick={onReset}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                    <X size={16} />

                    Reset
                </button>
            )}
        </div>
    );
}

export default CategoryFilters;