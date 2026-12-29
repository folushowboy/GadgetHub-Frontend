import {
    Pencil,
    Trash2,
    List,
    Plus
} from "lucide-react";

import {
    groupSpecifications
} from "../../../../utils/productSpecificationUtils";


const SpecificationTable = ({
    specifications = [],
    onEdit,
    onDelete,
    onCreate,
    disabled = false
}) => {
    const groups =
        groupSpecifications(specifications);


    if (specifications.length === 0) {
        return (
            <div className="flex flex-col items-center border-t border-slate-200 px-6 py-12 text-center">

                <div className="mb-4 rounded-full bg-slate-100 p-5 text-slate-400">
                    <List size={36} />
                </div>

                <h3 className="font-semibold text-slate-900">
                    No specifications found
                </h3>

                <p className="mt-2 max-w-sm text-sm text-slate-500">
                    Add technical information to help
                    customers understand this product.
                </p>

                <button
                    type="button"
                    onClick={onCreate}
                    disabled={disabled}
                    className="mt-5 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                >
                    <Plus size={17} />
                    Add First Specification
                </button>
            </div>
        );
    }


    return (
        <div className="space-y-5 p-5 pt-0">

            {groups.map((group) => (
                <div
                    key={group.name.toLowerCase()}
                    className="overflow-hidden rounded-xl border border-slate-200"
                >
                    <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">

                        <h3 className="text-sm font-semibold text-slate-800">
                            {group.name}
                        </h3>

                        <span className="rounded-full bg-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600">
                            {group.specifications.length}
                        </span>
                    </div>

                    <div className="overflow-x-auto">

                        <table className="w-full min-w-[540px] text-left text-sm">

                            <thead className="border-b border-slate-100 text-xs text-slate-500">

                                <tr>
                                    <th className="px-4 py-3 font-medium">
                                        Name
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Value
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Order
                                    </th>

                                    <th className="px-4 py-3 text-right font-medium">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">

                                {group.specifications.map(
                                    (specification) => (
                                        <tr
                                            key={specification.id}
                                            className="transition hover:bg-slate-50"
                                        >
                                            <td className="max-w-[200px] break-words px-4 py-4 font-medium text-slate-800">
                                                {specification.name}
                                            </td>

                                            <td className="max-w-[400px] whitespace-pre-wrap break-words px-4 py-4 text-slate-600">
                                                {specification.value}
                                            </td>

                                            <td className="px-4 py-4">

                                                <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                                                    {specification.displayOrder}
                                                </span>
                                            </td>

                                            <td className="px-4 py-4">

                                                <div className="flex justify-end gap-1">

                                                    <button
                                                        type="button"
                                                        title="Edit specification"
                                                        aria-label={`Edit ${specification.name}`}
                                                        disabled={disabled}
                                                        onClick={() =>
                                                            onEdit(specification)
                                                        }
                                                        className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 disabled:opacity-40"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        title="Delete specification"
                                                        aria-label={`Delete ${specification.name}`}
                                                        disabled={disabled}
                                                        onClick={() =>
                                                            onDelete(specification)
                                                        }
                                                        className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-40"
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default SpecificationTable;