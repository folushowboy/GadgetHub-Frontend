function BrandTableSkeleton() {
    return (
        <div className="divide-y divide-slate-100">

            {Array.from({ length: 6 }, (_, index) => (
                <div
                    key={index}
                    className="flex animate-pulse items-center gap-5 px-5 py-5"
                >
                    <div className="h-12 w-12 shrink-0 rounded-lg bg-slate-200" />

                    <div className="flex-1 space-y-2">
                        <div className="h-4 w-32 rounded bg-slate-200" />

                        <div className="h-3 w-48 max-w-full rounded bg-slate-100" />
                    </div>

                    <div className="hidden h-4 w-24 rounded bg-slate-200 md:block" />

                    <div className="h-6 w-16 rounded-full bg-slate-200" />

                    <div className="h-8 w-8 rounded-lg bg-slate-200" />

                    <div className="h-8 w-8 rounded-lg bg-slate-200" />
                </div>
            ))}

        </div>
    );
}

export default BrandTableSkeleton;