import {
    CheckCircle2,
    CircleMinus,
} from "lucide-react";

function StatusBadge({ isActive }) {
    const Icon = isActive
        ? CheckCircle2
        : CircleMinus;

    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                isActive
                    ? "bg-green-50 text-green-700"
                    : "bg-slate-100 text-slate-600"
            }`}
        >
            <Icon size={13} />

            {isActive ? "Active" : "Inactive"}
        </span>
    );
}

export default StatusBadge;