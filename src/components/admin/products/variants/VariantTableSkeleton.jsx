const VariantTableSkeleton = () => {
    return (
        <div
            role="status"
            aria-label="Loading product variants"
            className="space-y-4 p-5"
        >
            {Array.from({ length: 3 }).map((_, index) => (
                <div
                    key={index}
                    className="grid animate-pulse grid-cols-2 items-center gap-4 border-b border-slate-100 pb-4 md:grid-cols-5"
                >
                    <div className="space-y-2">
                        <div className="h-4 w-32 max-w-full rounded bg-slate-200" />

                        <div className="h-3 w-24 max-w-full rounded bg-slate-100" />
                    </div>

                    <div className="h-4 w-20 rounded bg-slate-200" />

                    <div className="h-4 w-24 rounded bg-slate-200" />

                    <div className="h-6 w-16 rounded-full bg-slate-200" />

                    <div className="flex justify-end gap-2">
                        <div className="h-8 w-8 rounded bg-slate-200" />

                        <div className="h-8 w-8 rounded bg-slate-200" />
                    </div>
                </div>
            ))}
        </div>
    );
};

export default VariantTableSkeleton;