import ProductCard from "./ProductCard";

function ProductGrid({
  products = [],
  columns = "default",
}) {
  const gridClass =
    columns === "shop"
      ? "grid-cols-2 xl:grid-cols-3"
      : "grid-cols-2 md:grid-cols-3 lg:grid-cols-4";

  return (
    <div className={`grid gap-3 sm:gap-5 ${gridClass}`}>

      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
        />
      ))}

    </div>
  );
}

export default ProductGrid;