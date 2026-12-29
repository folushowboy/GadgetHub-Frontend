
function InventoryTableSkeleton() {
    return (
        <div className="space-y-6 animate-pulse">
            {/* Summary cards skeleton */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[1, 2, 3, 4].map((item) => (
                    <div
                        key={item}
                        className="h-28 rounded-xl bg-slate-200"
                    />
                ))}
            </div>

            {/* Filter skeleton */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="mb-4 h-5 w-40 rounded bg-slate-200" />

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className="h-11 rounded-lg bg-slate-200"
                        />
                    ))}
                </div>
            </div>

            {/* Table skeleton */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="border-b border-slate-200 p-5">
                    <div className="h-5 w-40 rounded bg-slate-200" />
                </div>

                <div className="space-y-5 p-5">
                    {[1, 2, 3, 4, 5].map((item) => (
                        <div
                            key={item}
                            className="grid grid-cols-6 gap-4"
                        >
                            {[1, 2, 3, 4, 5, 6].map((column) => (
                                <div
                                    key={column}
                                    className="h-5 rounded bg-slate-200"
                                />
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default InventoryTableSkeleton;
