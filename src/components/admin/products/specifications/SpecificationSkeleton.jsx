const SpecificationSkeleton = () => {
    return (
        <div
            role="status"
            aria-label="Loading product specifications"
            className="space-y-5 p-5"
        >
            {Array.from({ length: 2 }).map(
                (_, groupIndex) => (
                    <div
                        key={groupIndex}
                        className="animate-pulse overflow-hidden rounded-xl border border-slate-200"
                    >
                        <div className="border-b border-slate-200 bg-slate-50 p-4">

                            <div className="h-4 w-28 rounded bg-slate-200" />
                        </div>

                        {Array.from({
                            length: 3
                        }).map((_, rowIndex) => (
                            <div
                                key={rowIndex}
                                className="flex items-center gap-4 border-b border-slate-100 p-4 last:border-b-0"
                            >
                                <div className="h-4 w-1/4 rounded bg-slate-200" />

                                <div className="h-4 flex-1 rounded bg-slate-100" />

                                <div className="h-7 w-8 rounded bg-slate-200" />

                                <div className="h-7 w-8 rounded bg-slate-200" />
                            </div>
                        ))}
                    </div>
                )
            )}
        </div>
    );
};

export default SpecificationSkeleton;