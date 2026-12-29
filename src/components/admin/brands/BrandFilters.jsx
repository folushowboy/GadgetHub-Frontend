import { Search, RotateCcw } from "lucide-react";

function BrandFilters({
    search,
    status,
    onSearchChange,
    onStatusChange,
    onReset,
}) {
    return (
        <div className="flex flex-col gap-3 sm:flex-row">

            {/* Search */}
            <div className="relative flex-1">
                <Search
                    size={19}
                    className="absolute left-3 top-3 text-slate-400"
                />

                <input
                    type="search"
                    aria-label="Search brands"
                    value={search}
                    onChange={(event) =>
                        onSearchChange(event.target.value)
                    }
                    placeholder="Search brands..."
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
                />
            </div>

            {/* Status filter */}
            <select
                aria-label="Filter brands by status"
                value={status}
                onChange={(event) =>
                    onStatusChange(event.target.value)
                }
                className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none"
            >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
            </select>

            {/* Reset */}
            <button
                type="button"
                onClick={onReset}
                className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
            >
                <RotateCcw size={16} />
                Reset
            </button>
        </div>
    );
}

export default BrandFilters;