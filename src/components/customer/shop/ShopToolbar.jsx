import { useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";

import { SORT_OPTIONS } from "../../../utils/shopFilters";

function ShopToolbar({
  search,
  sort,
  totalCount,
  onSearch,
  onSortChange,
  onOpenFilters,
  isFetching,
}) {
  const [searchTerm, setSearchTerm] = useState(search);

  function handleSearch(event) {
    event.preventDefault();

    onSearch(searchTerm.trim());
  }

  return (
    <div className="space-y-4">

      {/* Product search */}
      <form
        onSubmit={handleSearch}
        className="flex overflow-hidden rounded-lg border border-slate-300 bg-white focus-within:border-blue-600"
      >
        <input
          type="search"
          aria-label="Search shop products"
          placeholder="Search products..."
          maxLength={200}
          value={searchTerm}
          onChange={(event) =>
            setSearchTerm(event.target.value)
          }
          className="min-w-0 flex-1 px-4 py-3 text-sm outline-none"
        />

        <button
          type="submit"
          aria-label="Search"
          className="cursor-pointer bg-blue-600 px-5 text-white transition-colors hover:bg-blue-700"
        >
          <Search size={20} />
        </button>
      </form>

      {/* Product count and sorting */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <p className="text-sm text-slate-600">
          {isFetching
            ? "Loading products..."
            : `${totalCount} ${totalCount === 1 ? "product" : "products"} found`}
        </p>

        <div className="flex flex-wrap items-center gap-3">

          {/* Mobile filter button */}
          <button
            type="button"
            onClick={onOpenFilters}
            className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-blue-600 hover:text-blue-600 lg:hidden"
          >
            <SlidersHorizontal size={18} />
            Filters
          </button>

          {/* Sorting */}
          <select
            aria-label="Sort products"
            value={sort}
            onChange={(event) =>
              onSortChange(event.target.value)
            }
            className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-600"
          >
            {SORT_OPTIONS.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>

        </div>
      </div>

    </div>
  );
}

export default ShopToolbar;