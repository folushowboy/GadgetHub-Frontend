import { Link } from "react-router-dom";
import { CircleCheck, CircleX } from "lucide-react";

import ProductPrice from "./ProductPrice";

function ProductInformation({
  product,
  selectedVariant,
}) {
  const isAvailable =
    selectedVariant?.isActive &&
    selectedVariant?.inStock &&
    selectedVariant.stockQuantity > 0;

  return (
    <div className="space-y-5">

      {/* Brand and category */}
      <p className="text-sm font-medium text-slate-500">
        {product.brandName} · {product.categoryName}
      </p>

      {/* Featured label */}
      {product.isFeatured && (
        <span className="inline-flex rounded-md bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
          Featured Product
        </span>
      )}

      {/* Product name */}
      <h1 className="break-words text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        {product.name}
      </h1>

      {/* Model number */}
      {product.modelNumber && (
        <p className="text-sm text-slate-500">
          Model: {product.modelNumber}
        </p>
      )}

      {/* Selected variant price */}
      <ProductPrice
        price={selectedVariant?.price}
        compareAtPrice={selectedVariant?.compareAtPrice}
      />

      {/* Stock availability */}
      <div aria-live="polite">

        {isAvailable ? (
          <div className="flex items-center gap-2 text-sm font-medium text-green-600">
            <CircleCheck size={18} />
            {selectedVariant.stockQuantity} units in stock
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm font-medium text-red-500">
            <CircleX size={18} />
            Out of Stock
          </div>
        )}

      </div>

      {/* SKU */}
      {selectedVariant?.sku && (
        <p className="text-sm text-slate-500">
          SKU:{" "}
          <span className="font-medium text-slate-700">
            {selectedVariant.sku}
          </span>
        </p>
      )}

      {/* Brand information */}
      <Link
        to="/shop"
        className="inline-block text-sm font-medium text-blue-600 hover:text-blue-800"
      >
        Explore more gadgets
      </Link>

    </div>
  );
}

export default ProductInformation;