import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, X, SearchX } from "lucide-react";

import {
  useCategories,
  useBrands,
  useProducts,
} from "../../hooks/useCatalogue";

import { useShopFilters } from "../../hooks/useShopFilters";
import { SHOP_PAGE_SIZE } from "../../utils/shopFilters";

import ProductGrid from "../../components/customer/ProductGrid";

import ShopToolbar from "../../components/customer/shop/ShopToolbar";
import ShopFilters from "../../components/customer/shop/ShopFilters";
import ActiveFilters from "../../components/customer/shop/ActiveFilters";
import Pagination from "../../components/customer/shop/Pagination";

import LoadingSpinner from "../../components/common/LoadingSpinner";
import ErrorState from "../../components/common/ErrorState";
import EmptyState from "../../components/common/EmptyState";

function Shop() {
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] =
    useState(false);

  const {
    filters,
    updateFilters,
    clearFilters,
  } = useShopFilters();

  // Retrieve categories
  const categoriesQuery = useCategories();

  const categories = categoriesQuery.data ?? [];

  // Retrieve brands
  const brandsQuery = useBrands();

  const brands = brandsQuery.data ?? [];

  // Resolve category slug to category GUID
  const selectedCategory = categories.find(
    (category) => category.slug === filters.category
  );

  // Resolve brand slug to brand GUID
  const selectedBrand = brands.find(
    (brand) => brand.slug === filters.brand
  );

  // Wait for required filter data
  const isResolvingFilters =
    (Boolean(filters.category) &&
      categoriesQuery.isPending) ||
    (Boolean(filters.brand) &&
      brandsQuery.isPending);

  const hasFilterLookupError =
    (Boolean(filters.category) &&
      categoriesQuery.isError) ||
    (Boolean(filters.brand) &&
      brandsQuery.isError);

  // Validate category and brand slugs
  const hasInvalidCategory =
    Boolean(filters.category) &&
    categoriesQuery.isSuccess &&
    !selectedCategory;

  const hasInvalidBrand =
    Boolean(filters.brand) &&
    brandsQuery.isSuccess &&
    !selectedBrand;

  // Validate price filters
  const hasInvalidPriceRange =
    filters.minPrice !== undefined &&
    filters.maxPrice !== undefined &&
    filters.minPrice > filters.maxPrice;

  const hasInvalidPriceAmount = [
    filters.minPrice,
    filters.maxPrice,
  ].some(
    (price) =>
      price !== undefined &&
      price > 9999999999999999
  );

  const hasInvalidFilters =
    hasInvalidCategory ||
    hasInvalidBrand ||
    hasInvalidPriceRange ||
    hasInvalidPriceAmount ||
    filters.search.length > 200;

  // Convert frontend filters into backend parameters
  const apiFilters = {
    Search: filters.search.trim() || undefined,
    CategoryId: selectedCategory?.id,
    BrandId: selectedBrand?.id,
    MinPrice: filters.minPrice,
    MaxPrice: filters.maxPrice,
    InStock: filters.inStock,
    IsFeatured: filters.featured,
    SortBy: filters.sort,
    PageNumber: filters.page,
    PageSize: SHOP_PAGE_SIZE,
  };

  // Only fetch products when filters are ready
  const canFetchProducts =
    !isResolvingFilters &&
    !hasFilterLookupError &&
    !hasInvalidFilters;

  const productsQuery = useProducts(
    apiFilters,
    canFetchProducts
  );

  const products = productsQuery.data?.items ?? [];

  const totalCount =
    productsQuery.data?.totalCount ?? 0;

  const totalPages =
    productsQuery.data?.totalPages ?? 0;

  const pageNumber =
    productsQuery.data?.pageNumber ?? filters.page;

  const isPageOutOfRange =
    productsQuery.isSuccess &&
    filters.page > Math.max(totalPages, 1);

  function handlePageChange(page) {
    updateFilters({ page });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function handleRemoveFilter(key) {
    updateFilters({
      [key]: undefined,
    });
  }

  function handleRetryFilters() {
    if (categoriesQuery.isError) {
      categoriesQuery.refetch();
    }

    if (brandsQuery.isError) {
      brandsQuery.refetch();
    }
  }

  const filterProps = {
    categories,
    brands,
    filters,
    onFilterChange: updateFilters,
    onClearFilters: clearFilters,
    isCategoriesPending: categoriesQuery.isPending,
    isBrandsPending: brandsQuery.isPending,
    isCategoriesError: categoriesQuery.isError,
    isBrandsError: brandsQuery.isError,
    onRetryCategories: () => categoriesQuery.refetch(),
    onRetryBrands: () => brandsQuery.refetch(),
  };

  const priceFilterKey =
    `${filters.minPrice ?? ""}-${filters.maxPrice ?? ""}`;

  return (
    <div className="min-h-screen bg-slate-50">

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">

        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-2 text-sm text-slate-500"
        >
          <Link
            to="/"
            className="hover:text-blue-600"
          >
            Home
          </Link>

          <ChevronRight size={15} />

          <span className="font-medium text-slate-900">
            Shop
          </span>
        </nav>

        {/* Page heading */}
        <div className="mb-8">

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {selectedCategory?.name ?? "Shop Products"}
          </h1>

          <p className="mt-3 text-sm text-slate-500 sm:text-base">
            Explore our collection of premium gadgets,
            electronics and accessories.
          </p>

        </div>

        {/* Shop layout */}
        <div className="grid items-start gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">

          {/* Desktop filters */}
          <div className="hidden lg:block">

            <ShopFilters
              key={`desktop-${priceFilterKey}`}
              {...filterProps}
            />

          </div>

          {/* Main product content */}
          <div className="min-w-0 space-y-6">

            <ShopToolbar
              key={filters.search}
              search={filters.search}
              sort={filters.sort}
              totalCount={totalCount}
              isFetching={
                isResolvingFilters ||
                productsQuery.isFetching
              }
              onSearch={(search) =>
                updateFilters({ search })
              }
              onSortChange={(sort) =>
                updateFilters({ sort })
              }
              onOpenFilters={() =>
                setIsMobileFiltersOpen(true)
              }
            />

            <ActiveFilters
              filters={filters}
              categories={categories}
              brands={brands}
              onRemoveFilter={handleRemoveFilter}
              onClearFilters={clearFilters}
            />

            {/* Product results */}
            {isResolvingFilters ? (
              <LoadingSpinner message="Loading filters..." />
            ) : hasFilterLookupError ? (
              <ErrorState
                message="Unable to load the selected filters."
                onRetry={handleRetryFilters}
              />
            ) : hasInvalidFilters ? (
              <div className="rounded-xl border border-slate-200 bg-white p-6">

                <EmptyState
                  icon={SearchX}
                  title="Invalid filters"
                  message="The selected category, brand, search or price range is invalid."
                />

                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="cursor-pointer rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Clear Filters
                  </button>
                </div>

              </div>
            ) : productsQuery.isPending ? (
              <LoadingSpinner message="Loading products..." />
            ) : productsQuery.isError ? (
              <ErrorState
                message="Unable to load products."
                onRetry={() => productsQuery.refetch()}
              />
            ) : isPageOutOfRange ? (
              <div className="rounded-xl border border-slate-200 bg-white p-6">

                <EmptyState
                  title="Page not available"
                  message="Return to the first page to view available products."
                />

                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => handlePageChange(1)}
                    className="cursor-pointer rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Back to First Page
                  </button>
                </div>

              </div>
            ) : products.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-6">

                <EmptyState
                  icon={SearchX}
                  title="No products found"
                  message="Try adjusting your search or filters."
                />

                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="cursor-pointer rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Clear Filters
                  </button>
                </div>

              </div>
            ) : (
              <>
                <ProductGrid
                  products={products}
                  columns="shop"
                />

                <Pagination
                  pageNumber={pageNumber}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </>
            )}

          </div>
        </div>

      </section>

      {/* Mobile filter panel */}
      {isMobileFiltersOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">

          {/* Background overlay */}
          <button
            type="button"
            aria-label="Close filters"
            onClick={() =>
              setIsMobileFiltersOpen(false)
            }
            className="absolute inset-0 bg-slate-900/50"
          />

          {/* Filter panel */}
          <div
            role="dialog"
            aria-label="Product filters"
            className="absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col bg-white shadow-xl"
          >

            <div className="flex items-center justify-between border-b border-slate-200 p-4">

              <h2 className="text-lg font-bold text-slate-900">
                Filter Products
              </h2>

              <button
                type="button"
                aria-label="Close filters"
                onClick={() =>
                  setIsMobileFiltersOpen(false)
                }
                className="cursor-pointer rounded-lg p-2 text-slate-600 hover:bg-slate-100"
              >
                <X size={24} />
              </button>

            </div>

            <div className="flex-1 overflow-y-auto p-4">

              <ShopFilters
                key={`mobile-${priceFilterKey}`}
                {...filterProps}
              />

            </div>

            <div className="border-t border-slate-200 p-4">

              <button
                type="button"
                onClick={() =>
                  setIsMobileFiltersOpen(false)
                }
                className="w-full cursor-pointer rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                View Products
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default Shop;