import { useState } from "react";

import {
    Layers,
    Pencil,
    Ban,
    RotateCcw,
    SearchX,
} from "lucide-react";

import StatusBadge from "../common/StatusBadge";

import {
    formatOrderDate,
} from "../../../utils/orderUtils";

function CategoryImage({ category }) {
    const [imageFailed, setImageFailed] =
        useState(false);

    if (!category.imageUrl || imageFailed) {
        return (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Layers size={23} />
            </div>
        );
    }

    return (
        <img
            src={category.imageUrl}
            alt={category.name}
            loading="lazy"
            onError={() => setImageFailed(true)}
            referrerPolicy="no-referrer"
            className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 object-cover"
        />
    );
}

function CategoryTable({
    categories,
    onEdit,
    onDeactivate,
    onReactivate,
    disabled = false,
    hasFilters = false,
    onReset,
    onCreate,
}) {
    if (categories.length === 0) {
        return (
            <div className="flex flex-col items-center px-6 py-16 text-center">

                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                    {hasFilters ? (
                        <SearchX
                            size={30}
                            className="text-slate-400"
                        />
                    ) : (
                        <Layers
                            size={30}
                            className="text-slate-400"
                        />
                    )}
                </div>

                <h3 className="mt-4 font-semibold text-slate-900">
                    {hasFilters
                        ? "No matching categories"
                        : "No categories yet"}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                    {hasFilters
                        ? "Try changing your search or filters."
                        : "Create your first product category."}
                </p>

                <button
                    type="button"
                    onClick={hasFilters ? onReset : onCreate}
                    disabled={disabled}
                    className="mt-5 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    {hasFilters
                        ? "Clear Filters"
                        : "Add Category"}
                </button>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">

            <table className="w-full min-w-[850px] text-left text-sm">

                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                        <th className="px-5 py-4 font-semibold">
                            Category
                        </th>

                        <th className="px-5 py-4 font-semibold">
                            Description
                        </th>

                        <th className="px-5 py-4 font-semibold">
                            Status
                        </th>

                        <th className="px-5 py-4 font-semibold">
                            Created
                        </th>

                        <th className="px-5 py-4 text-right font-semibold">
                            Actions
                        </th>
                    </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">

                    {categories.map((category) => (
                        <tr
                            key={category.id}
                            className="transition hover:bg-slate-50/70"
                        >

                            {/* Category */}
                            <td className="px-5 py-4">
                                <div className="flex items-center gap-3">

                                    <CategoryImage
                                        key={`${category.id}-${category.imageUrl}`}
                                        category={category}
                                    />

                                    <div className="min-w-0">
                                        <p className="font-semibold text-slate-900">
                                            {category.name}
                                        </p>

                                        <p className="mt-1 break-all text-xs text-slate-500">
                                            {category.slug}
                                        </p>
                                    </div>
                                </div>
                            </td>

                            {/* Description */}
                            <td className="px-5 py-4">
                                <p
                                    title={category.description || ""}
                                    className="max-w-xs line-clamp-2 text-slate-600"
                                >
                                    {category.description || "—"}
                                </p>
                            </td>

                            {/* Status */}
                            <td className="px-5 py-4">
                                <StatusBadge
                                    isActive={category.isActive}
                                />
                            </td>

                            {/* Created Date */}
                            <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                                {formatOrderDate(
                                    category.createdAt
                                )}
                            </td>

                            {/* Actions */}
                            <td className="px-5 py-4">
                                <div className="flex justify-end gap-2">

                                    <button
                                        type="button"
                                        onClick={() =>
                                            onEdit(category)
                                        }
                                        disabled={disabled}
                                        title="Edit category"
                                        aria-label={`Edit ${category.name}`}
                                        className="rounded-lg bg-blue-50 p-2.5 text-blue-600 hover:bg-blue-100 disabled:opacity-50"
                                    >
                                        <Pencil size={17} />
                                    </button>

                                    {category.isActive ? (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                onDeactivate(category)
                                            }
                                            disabled={disabled}
                                            title="Deactivate category"
                                            aria-label={`Deactivate ${category.name}`}
                                            className="rounded-lg bg-red-50 p-2.5 text-red-600 hover:bg-red-100 disabled:opacity-50"
                                        >
                                            <Ban size={17} />
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                onReactivate(category)
                                            }
                                            disabled={disabled}
                                            title="Reactivate category"
                                            aria-label={`Reactivate ${category.name}`}
                                            className="rounded-lg bg-green-50 p-2.5 text-green-600 hover:bg-green-100 disabled:opacity-50"
                                        >
                                            <RotateCcw size={17} />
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

export default CategoryTable;