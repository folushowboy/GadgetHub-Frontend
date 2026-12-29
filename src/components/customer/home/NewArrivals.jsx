import { useProducts } from "../../../hooks/useCatalogue";

import ProductGrid from "../ProductGrid";
import SectionHeader from "../../common/SectionHeader";
import LoadingSpinner from "../../common/LoadingSpinner";
import ErrorState from "../../common/ErrorState";
import EmptyState from "../../common/EmptyState";

const newArrivalFilters = {
  PageNumber: 1,
  PageSize: 8,
  SortBy: "newest",
};

function NewArrivals() {
  const {
    data,
    isPending,
    isError,
    refetch,
  } = useProducts(newArrivalFilters);

  const products = data?.items ?? [];

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">

      <SectionHeader
        title="New Arrivals"
        description="Explore the latest additions to our gadget collection."
        link="/shop?sort=newest"
        linkText="View All"
      />

      {isPending ? (
        <LoadingSpinner message="Loading new arrivals..." />
      ) : isError ? (
        <ErrorState
          message="Unable to load new arrivals."
          onRetry={() => refetch()}
        />
      ) : products.length === 0 ? (
        <EmptyState
          title="No products available"
          message="New products will appear here soon."
        />
      ) : (
        <ProductGrid products={products} />
      )}

    </section>
  );
}

export default NewArrivals;