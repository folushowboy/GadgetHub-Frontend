import { useState } from "react";
import { Link } from "react-router-dom";
import { getCategoryIcon } from "../../utils/categoryIcons";

function CategoryCard({ category }) {
  const [failedImageUrl, setFailedImageUrl] = useState(null);

  const Icon = getCategoryIcon(category.slug);

  const showImage =
    category.imageUrl &&
    failedImageUrl !== category.imageUrl;

  return (
    <Link
      to={`/shop?category=${encodeURIComponent(category.slug)}`}
      className="group flex flex-col items-center rounded-xl border border-slate-200 bg-white p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-md"
    >
      {/* Category image or fallback icon */}
      <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-blue-50">

        {showImage ? (
          <img
            src={category.imageUrl}
            alt={category.name}
            loading="lazy"
            onError={() => setFailedImageUrl(category.imageUrl)}
            className="h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-110"
          />
        ) : (
          <Icon
            size={38}
            className="text-blue-600 transition-transform duration-300 group-hover:scale-110"
            aria-hidden="true"
          />
        )}

      </div>

      <h3 className="mt-4 text-sm font-semibold text-slate-900 group-hover:text-blue-600">
        {category.name}
      </h3>

      <span className="mt-2 text-xs text-slate-500">
        Explore Category
      </span>

    </Link>
  );
}

export default CategoryCard;