import { useCategories } from "../../../hooks/useCatalogue";

import CategoryCard from "../CategoryCard";
import SectionHeader from "../../common/SectionHeader";
import LoadingSpinner from "../../common/LoadingSpinner";
import ErrorState from "../../common/ErrorState";
import EmptyState from "../../common/EmptyState";

function CategorySection() {
  const {
    data: categories = [],
    isPending,
    isError,
    refetch,
  } = useCategories();

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">

      <SectionHeader
        title="Shop by Category"
        description="Find the right technology for your lifestyle."
        link="/shop"
        linkText="Explore All"
      />

      {isPending ? (
        <LoadingSpinner message="Loading categories..." />
      ) : isError ? (
        <ErrorState
          message="Unable to load categories."
          onRetry={() => refetch()}
        />
      ) : categories.length === 0 ? (
        <EmptyState
          title="No categories available"
          message="Our product categories will appear here."
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">

          {categories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
            />
          ))}

        </div>
      )}

    </section>
  );
}

export default CategorySection;