import {
    CheckCircle2,
    CircleMinus,
} from "lucide-react";

function ProductStatusBadge({ isActive }) {
    const Icon = isActive
        ? CheckCircle2
        : CircleMinus;

    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                isActive
                    ? "bg-green-50 text-green-700"
                    : "bg-slate-100 text-slate-600"
            }`}
        >
            <Icon size={14} />

            {isActive
                ? "Published"
                : "Inactive"}
        </span>
    );
}

export default ProductStatusBadge;