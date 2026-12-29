import { useProducts } from "../../../hooks/useCatalogue";

import ProductGrid from "../ProductGrid";
import SectionHeader from "../../common/SectionHeader";
import LoadingSpinner from "../../common/LoadingSpinner";
import ErrorState from "../../common/ErrorState";
import EmptyState from "../../common/EmptyState";

const featuredFilters = {
  IsFeatured: true,
  PageNumber: 1,
  PageSize: 8,
  SortBy: "newest",
};

function FeaturedProducts() {
  const {
    data,
    isPending,
    isError,
    refetch,
  } = useProducts(featuredFilters);

  const products = data?.items ?? [];

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">

      <SectionHeader
        title="Featured Products"
        description="Discover our handpicked selection of premium gadgets."
        link="/shop?featured=true"
        linkText="View All"
      />

      {isPending ? (
        <LoadingSpinner message="Loading featured products..." />
      ) : isError ? (
        <ErrorState
          message="Unable to load featured products."
          onRetry={() => refetch()}
        />
      ) : products.length === 0 ? (
        <EmptyState
          title="No featured products yet"
          message="Check back for our featured gadgets."
        />
      ) : (
        <ProductGrid products={products} />
      )}

    </section>
  );
}

export default FeaturedProducts;