import {
    Tag,
    Pencil,
    CircleOff,
    CheckCircle2,
} from "lucide-react";

import { formatOrderDate } from "../../../utils/orderUtils";

function BrandTable({
    brands,
    onEdit,
    onDeactivate,
    onActivate,
    disabled = false,
}) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">

                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <tr>
                        <th className="px-5 py-4 font-medium">
                            Brand
                        </th>

                        <th className="px-5 py-4 font-medium">
                            Slug
                        </th>

                        <th className="px-5 py-4 font-medium">
                            Status
                        </th>

                        <th className="px-5 py-4 font-medium">
                            Created
                        </th>

                        <th className="px-5 py-4 text-right font-medium">
                            Actions
                        </th>
                    </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                    {brands.map((brand) => (
                        <tr
                            key={brand.id}
                            className="hover:bg-slate-50"
                        >
                            {/* Brand information */}
                            <td className="px-5 py-4">
                                <div className="flex items-center gap-3">

                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white">
                                        {brand.logoUrl ? (
                                            <img
                                                src={brand.logoUrl}
                                                alt={`${brand.name} logo`}
                                                loading="lazy"
                                                className="h-full w-full object-contain p-1"
                                            />
                                        ) : (
                                            <Tag
                                                size={22}
                                                className="text-slate-400"
                                            />
                                        )}
                                    </div>

                                    <div className="min-w-0">
                                        <p className="font-semibold text-slate-900">
                                            {brand.name}
                                        </p>

                                        <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                                            {brand.description ||
                                                "No description"}
                                        </p>
                                    </div>
                                </div>
                            </td>

                            {/* Slug */}
                            <td className="px-5 py-4 text-slate-500">
                                {brand.slug}
                            </td>

                            {/* Status */}
                            <td className="px-5 py-4">
                                <span
                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                                        brand.isActive
                                            ? "bg-green-50 text-green-700"
                                            : "bg-red-50 text-red-700"
                                    }`}
                                >
                                    {brand.isActive
                                        ? "Active"
                                        : "Inactive"}
                                </span>
                            </td>

                            {/* Date */}
                            <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                                {formatOrderDate(brand.createdAt)}
                            </td>

                            {/* Actions */}
                            <td className="px-5 py-4">
                                <div className="flex justify-end gap-2">

                                    <button
                                        type="button"
                                        title="Edit brand"
                                        aria-label={`Edit ${brand.name}`}
                                        onClick={() => onEdit(brand)}
                                        disabled={disabled}
                                        className="cursor-pointer rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100 disabled:opacity-50"
                                    >
                                        <Pencil size={17} />
                                    </button>

                                    {brand.isActive ? (
                                        <button
                                            type="button"
                                            title="Deactivate brand"
                                            aria-label={`Deactivate ${brand.name}`}
                                            onClick={() =>
                                                onDeactivate(brand)
                                            }
                                            disabled={disabled}
                                            className="cursor-pointer rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100 disabled:opacity-50"
                                        >
                                            <CircleOff size={17} />
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            title="Reactivate brand"
                                            aria-label={`Reactivate ${brand.name}`}
                                            onClick={() =>
                                                onActivate(brand)
                                            }
                                            disabled={disabled}
                                            className="cursor-pointer rounded-lg bg-green-50 p-2 text-green-600 hover:bg-green-100 disabled:opacity-50"
                                        >
                                            <CheckCircle2 size={17} />
                                        </button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default BrandTable;