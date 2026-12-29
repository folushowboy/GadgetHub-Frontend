const ICON_STYLES = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    purple: "bg-purple-50 text-purple-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
};

function StatCard({
    title,
    value,
    icon: Icon,
    color = "blue",
    description,
    isLoading = false,
}) {
    return (
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-slate-500">
                    {title}
                </p>

                {Icon && (
                    <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                            ICON_STYLES[color] ||
                            ICON_STYLES.blue
                        }`}
                    >
                        <Icon size={22} />
                    </div>
                )}
            </div>

            {isLoading ? (
                <div className="mt-4 h-8 w-28 animate-pulse rounded bg-slate-200" />
            ) : (
                <p className="mt-3 break-words text-2xl font-bold tracking-tight text-slate-900">
                    {value ?? "—"}
                </p>
            )}

            {description && (
                <p className="mt-3 text-xs text-slate-500">
                    {description}
                </p>
            )}
        </article>
    );
}

export default StatCard;