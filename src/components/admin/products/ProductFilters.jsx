import {
    Search,
    RotateCcw,
    SlidersHorizontal,
} from "lucide-react";

import {
    PRODUCT_SORT_OPTIONS,
} from "../../../utils/adminProductUtils";

const INPUT_CLASS =
    "w-full rounded-lg border border-slate-300 bg-white " +
    "px-3 py-2.5 text-sm text-slate-700 outline-none " +
    "focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function ProductFilters({
    filters,
    categories = [],
    brands = [],
    onChange,
    onApply,
    onReset,
    disabled = false,
}) {
    function handleChange(event) {
        const { name, value } = event.target;

        onChange({
            ...filters,
            [name]: value,
        });
    }

    function handleSubmit(event) {
        event.preventDefault();

        onApply();
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-4"
        >
            <fieldset
                disabled={disabled}
                className="space-y-4"
            >
                {/* Search */}
                <div className="relative">
                    <Search
                        size={19}
                        className="absolute left-3 top-3 text-slate-400"
                    />

                    <input
                        type="search"
                        name="search"
                        aria-label="Search products"
                        value={filters.search}
                        onChange={handleChange}
                        maxLength={200}
                        placeholder="Search by product, brand, category or model number..."
                        className={`${INPUT_CLASS} pl-10`}
                    />
                </div>

                {/* Main filters */}
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">

                    <select
                        name="categoryId"
                        aria-label="Category"
                        value={filters.categoryId}
                        onChange={handleChange}
                        className={INPUT_CLASS}
                    >
                        <option value="">
                            All categories
                        </option>

                        {categories.map((category) => (
                            <option
                                key={category.id}
                                value={category.id}
                            >
                                {category.name}
                                {!category.isActive
                                    ? " (Inactive)"
                                    : ""}
                            </option>
                        ))}
                    </select>

                    <select
                        name="brandId"
                        aria-label="Brand"
                        value={filters.brandId}
                        onChange={handleChange}
                        className={INPUT_CLASS}
                    >
                        <option value="">
                            All brands
                        </option>

                        {brands.map((brand) => (
                            <option
                                key={brand.id}
                                value={brand.id}
                            >
                                {brand.name}
                                {!brand.isActive
                                    ? " (Inactive)"
                                    : ""}
                            </option>
                        ))}
                    </select>

                    <select
                        name="isActive"
                        aria-label="Product status"
                        value={filters.isActive}
                        onChange={handleChange}
                        className={INPUT_CLASS}
                    >
                        <option value="">
                            All statuses
                        </option>

                        <option value="true">
                            Published
                        </option>

                        <option value="false">
                            Inactive
                        </option>
                    </select>

                    <select
                        name="inStock"
                        aria-label="Stock availability"
                        value={filters.inStock}
                        onChange={handleChange}
                        className={INPUT_CLASS}
                    >
                        <option value="">
                            All stock statuses
                        </option>

                        <option value="true">
                            In stock
                        </option>

                        <option value="false">
                            Out of stock
                        </option>
                    </select>
                </div>

                {/* Additional filters */}
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">

                    <input
                        type="number"
                        name="minPrice"
                        aria-label="Minimum price"
                        min="0"
                        max="9999999999999999.99"
                        step="0.01"
                        value={filters.minPrice}
                        onChange={handleChange}
                        placeholder="Minimum price"
                        className={INPUT_CLASS}
                    />

                    <input
                        type="number"
                        name="maxPrice"
                        aria-label="Maximum price"
                        min="0"
                        max="9999999999999999.99"
                        step="0.01"
                        value={filters.maxPrice}
                        onChange={handleChange}
                        placeholder="Maximum price"
                        className={INPUT_CLASS}
                    />

                    <select
                        name="isFeatured"
                        aria-label="Featured status"
                        value={filters.isFeatured}
                        onChange={handleChange}
                        className={INPUT_CLASS}
                    >
                        <option value="">
                            All products
                        </option>

                        <option value="true">
                            Featured
                        </option>

                        <option value="false">
                            Not featured
                        </option>
                    </select>

                    <select
                        name="sortBy"
                        aria-label="Sort products"
                        value={filters.sortBy}
                        onChange={handleChange}
                        className={INPUT_CLASS}
                    >
                        {PRODUCT_SORT_OPTIONS.map((option) => (
                            <option
                                key={option.value}
                                value={option.value}
                            >
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Filter actions */}
                <div className="flex flex-wrap justify-end gap-3">
                    <button
                        type="button"
                        onClick={onReset}
                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
                    >
                        <RotateCcw size={16} />
                        Reset
                    </button>

                    <button
                        type="submit"
                        className="flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                    >
                        <SlidersHorizontal size={16} />
                        Apply Filters
                    </button>
                </div>
            </fieldset>
        </form>
    );
}

export default ProductFilters;