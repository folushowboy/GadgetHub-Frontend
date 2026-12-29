import { Link } from "react-router-dom";
import { PackageOpen, SearchX } from "lucide-react";

export default function EmptyOrders({
  hasFilters = false,
  onReset,
}) {
  const Icon = hasFilters ? SearchX : PackageOpen;

  return (
    <div className="flex flex-col items-center
      rounded-2xl border border-gray-200 bg-white
      px-6 py-16 text-center">

      <div className="mb-5 flex h-20 w-20 items-center
        justify-center rounded-full bg-blue-50">
        <Icon size={36} className="text-blue-600" />
      </div>

      <h2 className="text-xl font-bold text-gray-900">
        {hasFilters ? "No matching orders" : "No orders yet"}
      </h2>

      <p className="mt-2 max-w-sm text-sm text-gray-500">
        {hasFilters
          ? "Try changing your filters to find your orders."
          : "Your orders will appear here once you make a purchase."}
      </p>

      {hasFilters ? (
        <button
          type="button"
          onClick={onReset}
          className="mt-6 rounded-lg bg-blue-600
            px-5 py-3 text-sm font-semibold text-white
            hover:bg-blue-700"
        >
          Clear filters
        </button>
      ) : (
        <Link
          to="/shop"
          className="mt-6 rounded-lg bg-blue-600
            px-5 py-3 text-sm font-semibold text-white
            hover:bg-blue-700"
        >
          Start shopping
        </Link>
      )}
    </div>
  );
}