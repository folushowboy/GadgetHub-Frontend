import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export default function OrderPagination({
  pagination,
  onPageChange,
  disabled = false,
}) {
  if (!pagination || pagination.totalCount === 0) {
    return null;
  }

  const {
    pageNumber,
    pageSize,
    totalCount,
    totalPages,
    hasPreviousPage,
    hasNextPage,
  } = pagination;

  const firstItem = (pageNumber - 1) * pageSize + 1;

  const lastItem = Math.min(
    pageNumber * pageSize,
    totalCount
  );

  const buttonClass =
    "inline-flex items-center justify-center gap-1 " +
    "rounded-lg border border-gray-200 px-3 py-2 " +
    "text-sm font-medium hover:bg-gray-50 " +
    "disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex flex-col items-center
      justify-between gap-4 rounded-xl border
      border-gray-200 bg-white p-4 sm:flex-row">

      <p className="text-sm text-gray-500">
        Showing {firstItem}–{lastItem} of {totalCount} orders
      </p>

      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={disabled || !hasPreviousPage}
          onClick={() => onPageChange(pageNumber - 1)}
          className={buttonClass}
        >
          <ChevronLeft size={16} />
          Previous
        </button>

        <span className="text-sm font-medium text-gray-700">
          {pageNumber} / {totalPages}
        </span>

        <button
          type="button"
          disabled={disabled || !hasNextPage}
          onClick={() => onPageChange(pageNumber + 1)}
          className={buttonClass}
        >
          Next
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}