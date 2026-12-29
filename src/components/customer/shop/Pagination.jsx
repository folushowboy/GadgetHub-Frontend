import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

function Pagination({
  pageNumber,
  totalPages,
  onPageChange,
}) {
  if (totalPages <= 1) return null;

  const buttonClass =
    "flex h-10 min-w-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition-colors hover:border-blue-600 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40";

  const startPage = Math.max(
    1,
    Math.min(pageNumber - 2, totalPages - 4)
  );

  const endPage = Math.min(
    totalPages,
    startPage + 4
  );

  const pages = Array.from(
    { length: endPage - startPage + 1 },
    (_, index) => startPage + index
  );

  return (
    <nav
      aria-label="Product pagination"
      className="mt-10 flex flex-wrap items-center justify-center gap-2"
    >

      <button
        type="button"
        aria-label="Previous page"
        disabled={pageNumber <= 1}
        onClick={() => onPageChange(pageNumber - 1)}
        className={buttonClass}
      >
        <ChevronLeft size={18} />
      </button>

      {pages.map((page) => (
        <button
          key={page}
          type="button"
          aria-current={
            page === pageNumber ? "page" : undefined
          }
          onClick={() => onPageChange(page)}
          className={`h-10 min-w-10 cursor-pointer rounded-lg border px-3 text-sm font-medium transition-colors ${
            page === pageNumber
              ? "border-blue-600 bg-blue-600 text-white"
              : "border-slate-200 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-600"
          }`}
        >
          {page}
        </button>
      ))}

      <button
        type="button"
        aria-label="Next page"
        disabled={pageNumber >= totalPages}
        onClick={() => onPageChange(pageNumber + 1)}
        className={buttonClass}
      >
        <ChevronRight size={18} />
      </button>

    </nav>
  );
}

export default Pagination;