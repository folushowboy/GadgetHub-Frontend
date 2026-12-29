import { useProducts } from "../../../hooks/useCatalogue";

import ProductGrid from "../ProductGrid";
import SectionHeader from "../../common/SectionHeader";
import LoadingSpinner from "../../common/LoadingSpinner";
import ErrorState from "../../common/ErrorState";

function RelatedProducts({
  productId,
  categoryId,
}) {
  const filters = {
    CategoryId: categoryId,
    PageNumber: 1,
    PageSize: 5,
    SortBy: "newest",
  };

  const {
    data,
    isPending,
    isError,
    refetch,
  } = useProducts(
    filters,
    Boolean(categoryId)
  );

  const products = (data?.items ?? [])
    .filter((product) => product.id !== productId)
    .slice(0, 4);

  if (!categoryId) return null;

  if (
    !isPending &&
    !isError &&
    products.length === 0
  ) {
    return null;
  }

  return (
    <section>

      <SectionHeader
        title="Related Products"
        description="Discover more products you might like."
        link="/shop"
        linkText="Explore More"
      />

      {isPending ? (
        <LoadingSpinner
          message="Loading related products..."
        />
      ) : isError ? (
        <ErrorState
          message="Unable to load related products."
          onRetry={() => refetch()}
        />
      ) : (
        <ProductGrid products={products} />
      )}

    </section>
  );
}

export default RelatedProducts;