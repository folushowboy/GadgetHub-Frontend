import {
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

function ProductPagination({
    pageNumber,
    pageSize,
    totalCount,
    totalPages,
    hasPreviousPage,
    hasNextPage,
    onPageChange,
    onPageSizeChange,
    disabled = false,
}) {
    const firstItem = totalCount === 0
        ? 0
        : Math.min(
            (pageNumber - 1) * pageSize + 1,
            totalCount
        );

    const lastItem = Math.min(
        pageNumber * pageSize,
        totalCount
    );

    const buttonClass =
        "flex cursor-pointer items-center gap-1 rounded-lg " +
        "border border-slate-300 px-3 py-2 text-sm " +
        "text-slate-600 hover:bg-slate-50 " +
        "disabled:cursor-not-allowed disabled:opacity-40";

    return (
        <div className="flex flex-col gap-4 border-t border-slate-200 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">

            <p className="text-sm text-slate-500">
                Showing {firstItem}–{lastItem} of{" "}
                {totalCount} products
            </p>

            <div className="flex flex-wrap items-center gap-3">

                <select
                    aria-label="Products per page"
                    value={pageSize}
                    disabled={disabled}
                    onChange={(event) =>
                        onPageSizeChange(
                            Number(event.target.value)
                        )
                    }
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600"
                >
                    <option value={10}>
                        10 per page
                    </option>

                    <option value={20}>
                        20 per page
                    </option>

                    <option value={50}>
                        50 per page
                    </option>
                </select>

                <button
                    type="button"
                    onClick={() =>
                        onPageChange(pageNumber - 1)
                    }
                    disabled={
                        disabled || !hasPreviousPage
                    }
                    className={buttonClass}
                >
                    <ChevronLeft size={17} />
                    Previous
                </button>

                <span className="text-sm text-slate-600">
                    Page {pageNumber} of{" "}
                    {Math.max(totalPages, 1)}
                </span>

                <button
                    type="button"
                    onClick={() =>
                        onPageChange(pageNumber + 1)
                    }
                    disabled={
                        disabled || !hasNextPage
                    }
                    className={buttonClass}
                >
                    Next
                    <ChevronRight size={17} />
                </button>
            </div>
        </div>
    );
}

export default ProductPagination;