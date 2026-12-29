import { X } from "lucide-react";

import { formatCurrency } from "../../../utils/formatCurrency";

function ActiveFilters({
  filters,
  categories = [],
  brands = [],
  onRemoveFilter,
  onClearFilters,
}) {
  const activeFilters = [];

  const selectedCategory = categories.find(
    (category) => category.slug === filters.category
  );

  const selectedBrand = brands.find(
    (brand) => brand.slug === filters.brand
  );

  if (filters.search) {
    activeFilters.push({
      key: "search",
      label: `Search: ${filters.search}`,
    });
  }

  if (filters.category) {
    activeFilters.push({
      key: "category",
      label: selectedCategory?.name ?? filters.category,
    });
  }

  if (filters.brand) {
    activeFilters.push({
      key: "brand",
      label: selectedBrand?.name ?? filters.brand,
    });
  }

  if (filters.minPrice !== undefined) {
    activeFilters.push({
      key: "minPrice",
      label: `Min: ${formatCurrency(filters.minPrice)}`,
    });
  }

  if (filters.maxPrice !== undefined) {
    activeFilters.push({
      key: "maxPrice",
      label: `Max: ${formatCurrency(filters.maxPrice)}`,
    });
  }

  if (filters.inStock !== undefined) {
    activeFilters.push({
      key: "inStock",
      label: filters.inStock
        ? "In Stock"
        : "Out of Stock",
    });
  }

  if (filters.featured !== undefined) {
    activeFilters.push({
      key: "featured",
      label: filters.featured
        ? "Featured Products"
        : "Non-featured Products",
    });
  }

  if (activeFilters.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">

      {activeFilters.map((filter) => (
        <button
          key={filter.key}
          type="button"
          onClick={() => onRemoveFilter(filter.key)}
          aria-label={`Remove ${filter.label} filter`}
          className="inline-flex max-w-full cursor-pointer items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-100"
        >
          <span className="truncate">
            {filter.label}
          </span>

          <X size={14} className="shrink-0" />
        </button>
      ))}

      <button
        type="button"
        onClick={onClearFilters}
        className="cursor-pointer px-2 py-2 text-xs font-semibold text-slate-500 hover:text-blue-600"
      >
        Clear All
      </button>

    </div>
  );
}

export default ActiveFilters;