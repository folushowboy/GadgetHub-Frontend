const ProductImageSkeleton = () => {
    return (
        <div
            role="status"
            aria-label="Loading product images"
            className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 xl:grid-cols-4"
        >
            {Array.from({ length: 4 }).map((_, index) => (
                <div
                    key={index}
                    className="animate-pulse overflow-hidden rounded-xl border border-slate-200"
                >
                    <div className="aspect-square bg-slate-200" />

                    <div className="space-y-4 p-4">

                        <div className="h-4 w-3/4 rounded bg-slate-200" />

                        <div className="h-3 w-1/2 rounded bg-slate-100" />

                        <div className="flex justify-between gap-2 border-t border-slate-100 pt-3">

                            {Array.from({
                                length: 4
                            }).map((_, actionIndex) => (
                                <div
                                    key={actionIndex}
                                    className="h-8 w-8 rounded bg-slate-200"
                                />
                            ))}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ProductImageSkeleton;