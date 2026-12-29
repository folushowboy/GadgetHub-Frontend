import { useState } from "react";

function ShopFilters({
  categories = [],
  brands = [],
  filters,
  onFilterChange,
  onClearFilters,
  isCategoriesPending,
  isBrandsPending,
  isCategoriesError,
  isBrandsError,
  onRetryCategories,
  onRetryBrands,
}) {
  const [minPrice, setMinPrice] = useState(
    filters.minPrice ?? ""
  );

  const [maxPrice, setMaxPrice] = useState(
    filters.maxPrice ?? ""
  );

  const [priceError, setPriceError] = useState("");

  const inputClass =
    "w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600";

  const radioClass =
    "h-4 w-4 shrink-0 cursor-pointer accent-blue-600";

  const labelClass =
    "flex cursor-pointer items-center gap-3 text-sm text-slate-600 hover:text-blue-600";

  function handlePriceFilter(event) {
    event.preventDefault();

    setPriceError("");

    const minimum =
      minPrice === "" ? undefined : Number(minPrice);

    const maximum =
      maxPrice === "" ? undefined : Number(maxPrice);

    if (
      (minimum !== undefined &&
        (!Number.isFinite(minimum) || minimum < 0)) ||
      (maximum !== undefined &&
        (!Number.isFinite(maximum) || maximum < 0))
    ) {
      setPriceError("Please enter valid prices.");
      return;
    }

    if (
      minimum !== undefined &&
      maximum !== undefined &&
      minimum > maximum
    ) {
      setPriceError(
        "Minimum price cannot exceed maximum price."
      );

      return;
    }

    onFilterChange({
      minPrice: minimum,
      maxPrice: maximum,
    });
  }

  function handleClearFilters() {
    setMinPrice("");
    setMaxPrice("");
    setPriceError("");

    onClearFilters();
  }

  return (
    <aside className="rounded-xl border border-slate-200 bg-white p-5">

      {/* Filter heading */}
      <div className="mb-6 flex items-center justify-between gap-3">

        <h2 className="text-lg font-bold text-slate-900">
          Filters
        </h2>

        <button
          type="button"
          onClick={handleClearFilters}
          className="cursor-pointer text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          Clear All
        </button>

      </div>

      {/* Category filters */}
      <fieldset className="border-b border-slate-200 pb-6">

        <legend className="mb-4 font-semibold text-slate-900">
          Categories
        </legend>

        <div className="space-y-3">

          <label className={labelClass}>
            <input
              type="radio"
              name="category"
              checked={!filters.category}
              onChange={() =>
                onFilterChange({ category: "" })
              }
              className={radioClass}
            />

            All Categories
          </label>

          {isCategoriesPending ? (
            <p className="text-sm text-slate-500">
              Loading categories...
            </p>
          ) : isCategoriesError ? (
            <button
              type="button"
              onClick={onRetryCategories}
              className="cursor-pointer text-sm text-blue-600"
            >
              Retry loading categories
            </button>
          ) : (
            categories.map((category) => (
              <label
                key={category.id}
                className={labelClass}
              >
                <input
                  type="radio"
                  name="category"
                  checked={
                    filters.category === category.slug
                  }
                  onChange={() =>
                    onFilterChange({
                      category: category.slug,
                    })
                  }
                  className={radioClass}
                />

                {category.name}
              </label>
            ))
          )}

        </div>
      </fieldset>

      {/* Brand filters */}
      <fieldset className="mt-6 border-b border-slate-200 pb-6">

        <legend className="mb-4 font-semibold text-slate-900">
          Brands
        </legend>

        <div className="max-h-64 space-y-3 overflow-y-auto">

          <label className={labelClass}>
            <input
              type="radio"
              name="brand"
              checked={!filters.brand}
              onChange={() =>
                onFilterChange({ brand: "" })
              }
              className={radioClass}
            />

            All Brands
          </label>

          {isBrandsPending ? (
            <p className="text-sm text-slate-500">
              Loading brands...
            </p>
          ) : isBrandsError ? (
            <button
              type="button"
              onClick={onRetryBrands}
              className="cursor-pointer text-sm text-blue-600"
            >
              Retry loading brands
            </button>
          ) : (
            brands.map((brand) => (
              <label
                key={brand.id}
                className={labelClass}
              >
                <input
                  type="radio"
                  name="brand"
                  checked={filters.brand === brand.slug}
                  onChange={() =>
                    onFilterChange({
                      brand: brand.slug,
                    })
                  }
                  className={radioClass}
                />

                {brand.name}
              </label>
            ))
          )}

        </div>
      </fieldset>

      {/* Price filters */}
      <div className="mt-6 border-b border-slate-200 pb-6">

        <h3 className="mb-4 font-semibold text-slate-900">
          Price Range (₦)
        </h3>

        <form onSubmit={handlePriceFilter}>

          <div className="grid grid-cols-2 gap-3">

            <div>
              <label
                htmlFor="minPrice"
                className="mb-2 block text-xs text-slate-500"
              >
                Minimum
              </label>

              <input
                id="minPrice"
                type="number"
                min="0"
                max="9999999999999999"
                step="0.01"
                placeholder="Min"
                value={minPrice}
                onChange={(event) =>
                  setMinPrice(event.target.value)
                }
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="maxPrice"
                className="mb-2 block text-xs text-slate-500"
              >
                Maximum
              </label>

              <input
                id="maxPrice"
                type="number"
                min="0"
                max="9999999999999999"
                step="0.01"
                placeholder="Max"
                value={maxPrice}
                onChange={(event) =>
                  setMaxPrice(event.target.value)
                }
                className={inputClass}
              />
            </div>

          </div>

          {priceError && (
            <p
              role="alert"
              className="mt-3 text-xs text-red-600"
            >
              {priceError}
            </p>
          )}

          <button
            type="submit"
            className="mt-4 w-full cursor-pointer rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            Apply Price
          </button>

        </form>
      </div>

      {/* Availability */}
      <fieldset className="mt-6 border-b border-slate-200 pb-6">

        <legend className="mb-4 font-semibold text-slate-900">
          Availability
        </legend>

        <div className="space-y-3">

          <label className={labelClass}>
            <input
              type="radio"
              name="availability"
              checked={filters.inStock === undefined}
              onChange={() =>
                onFilterChange({ inStock: undefined })
              }
              className={radioClass}
            />

            All Products
          </label>

          <label className={labelClass}>
            <input
              type="radio"
              name="availability"
              checked={filters.inStock === true}
              onChange={() =>
                onFilterChange({ inStock: true })
              }
              className={radioClass}
            />

            In Stock
          </label>

          <label className={labelClass}>
            <input
              type="radio"
              name="availability"
              checked={filters.inStock === false}
              onChange={() =>
                onFilterChange({ inStock: false })
              }
              className={radioClass}
            />

            Out of Stock
          </label>

        </div>
      </fieldset>

      {/* Featured products */}
      <div className="mt-6">

        <h3 className="mb-4 font-semibold text-slate-900">
          Product Selection
        </h3>

        <label className={labelClass}>
          <input
            type="checkbox"
            checked={filters.featured === true}
            onChange={(event) =>
              onFilterChange({
                featured: event.target.checked
                  ? true
                  : undefined,
              })
            }
            className="h-4 w-4 cursor-pointer accent-blue-600"
          />

          Featured Products Only
        </label>

      </div>

    </aside>
  );
}

export default ShopFilters;