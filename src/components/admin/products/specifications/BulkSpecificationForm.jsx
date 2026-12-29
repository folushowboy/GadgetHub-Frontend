import { useRef, useState } from "react";

import {
    Plus,
    Trash2,
    LoaderCircle,
    Info,
    ListPlus
} from "lucide-react";

import SpecificationFields from "./SpecificationFields";

import {
    MAX_PRODUCT_SPECIFICATIONS,
    MAX_DISPLAY_ORDER,
    createSpecificationForm,
    validateSpecification,
    buildSpecificationPayload,
    normalizeSpecificationName,
    hasDuplicateSpecificationName,
    getNextSpecificationOrder
} from "../../../../utils/productSpecificationUtils";


const BulkSpecificationForm = ({
    specifications = [],
    onSubmit,
    onCancel,
    isSubmitting = false
}) => {
    const nextId = useRef(2);

    const [rows, setRows] = useState(() => [
        {
            id: 1,

            ...createSpecificationForm(
                null,
                getNextSpecificationOrder(specifications)
            )
        }
    ]);

    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState("");

    const remainingCapacity = Math.max(
        0,
        MAX_PRODUCT_SPECIFICATIONS -
        specifications.length
    );

    const existingGroups = [
        ...specifications.map((item) => item.group),
        ...rows.map((row) => row.group)
    ];


    // ==========================================
    // ADD NEW ROW
    // ==========================================

    const handleAddRow = () => {
        if (
            isSubmitting ||
            rows.length >= remainingCapacity
        ) {
            return;
        }

        const highestOrder = Math.max(
            getNextSpecificationOrder(
                specifications
            ) - 1,

            ...rows.map((row) => {
                const order = Number(
                    row.displayOrder
                );

                return Number.isInteger(order) &&
                    order >= 0 &&
                    order <= MAX_DISPLAY_ORDER
                    ? order
                    : -1;
            })
        );

        const newOrder = Math.min(
            highestOrder + 1,
            MAX_DISPLAY_ORDER
        );

        const newRow = {
            id: nextId.current++,

            ...createSpecificationForm(
                null,
                newOrder
            )
        };

        setRows((previous) => [
            ...previous,
            newRow
        ]);

        setFormError("");
    };


    // ==========================================
    // REMOVE ROW
    // ==========================================

    const handleRemoveRow = (rowId) => {
        if (isSubmitting || rows.length <= 1) {
            return;
        }

        setRows((previous) =>
            previous.filter(
                (row) => row.id !== rowId
            )
        );

        setErrors((previous) => {
            const nextErrors = { ...previous };

            delete nextErrors[rowId];

            return nextErrors;
        });

        setFormError("");
    };


    // ==========================================
    // UPDATE ROW
    // ==========================================

    const handleChange = (
        rowId,
        field,
        value
    ) => {
        setRows((previous) =>
            previous.map((row) =>
                row.id === rowId
                    ? {
                        ...row,
                        [field]: value
                    }
                    : row
            )
        );

        setErrors((previous) => ({
            ...previous,

            [rowId]: {
                ...previous[rowId],
                [field]: undefined
            }
        }));

        setFormError("");
    };


    // ==========================================
    // SUBMIT ALL SPECIFICATIONS
    // ==========================================

    const handleSubmit = (event) => {
        event.preventDefault();

        if (isSubmitting) return;

        setFormError("");

        if (
            rows.length === 0 ||
            rows.length > remainingCapacity
        ) {
            setFormError(
                `You can add a maximum of ${remainingCapacity} more specifications.`
            );

            return;
        }

        const nextErrors = {};
        const nameCounts = new Map();

        rows.forEach((row) => {
            const name =
                normalizeSpecificationName(row.name);

            if (name) {
                nameCounts.set(
                    name,
                    (nameCounts.get(name) || 0) + 1
                );
            }
        });

        rows.forEach((row) => {
            const rowErrors =
                validateSpecification(row);

            const normalizedName =
                normalizeSpecificationName(row.name);

            if (!rowErrors.name) {
                if (
                    nameCounts.get(normalizedName) > 1
                ) {
                    rowErrors.name =
                        "Duplicate name in this batch.";
                } else if (
                    hasDuplicateSpecificationName(
                        row.name,
                        specifications
                    )
                ) {
                    rowErrors.name =
                        "This specification already exists.";
                }
            }

            if (Object.keys(rowErrors).length > 0) {
                nextErrors[row.id] = rowErrors;
            }
        });

        setErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            setFormError(
                "Please correct the highlighted specifications."
            );

            return;
        }

        const payload = rows.map(
            buildSpecificationPayload
        );

        onSubmit(payload);
    };


    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5"
        >
            <div className="flex gap-2 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">

                <Info size={18} className="shrink-0" />

                <div>
                    <p className="font-medium">
                        Bulk specification creation
                    </p>

                    <p className="mt-1 text-xs">
                        All specifications are submitted
                        together. Duplicate or invalid
                        entries will prevent the batch
                        from being saved.
                    </p>
                </div>
            </div>

            <div className="flex justify-between text-sm">

                <span className="text-slate-600">
                    {rows.length} specification(s)
                </span>

                <span className="font-medium text-slate-700">
                    {remainingCapacity} available slots
                </span>
            </div>

            <div className="max-h-[55vh] space-y-4 overflow-y-auto pr-1">

                {rows.map((row, index) => (
                    <div
                        key={row.id}
                        className="rounded-xl border border-slate-200 p-4"
                    >
                        <div className="mb-4 flex items-center justify-between">

                            <h3 className="text-sm font-semibold text-slate-800">
                                Specification {index + 1}
                            </h3>

                            <button
                                type="button"
                                title="Remove specification"
                                aria-label={`Remove specification ${index + 1}`}
                                disabled={
                                    isSubmitting ||
                                    rows.length === 1
                                }
                                onClick={() =>
                                    handleRemoveRow(row.id)
                                }
                                className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-30"
                            >
                                <Trash2 size={17} />
                            </button>
                        </div>

                        <SpecificationFields
                            specification={row}
                            onChange={(field, value) =>
                                handleChange(
                                    row.id,
                                    field,
                                    value
                                )
                            }
                            errors={errors[row.id] || {}}
                            disabled={isSubmitting}
                            existingGroups={existingGroups}
                        />
                    </div>
                ))}
            </div>

            <button
                type="button"
                onClick={handleAddRow}
                disabled={
                    isSubmitting ||
                    rows.length >= remainingCapacity
                }
                className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 py-3 text-sm font-medium text-blue-600 hover:border-blue-400 hover:bg-blue-50 disabled:opacity-50"
            >
                <Plus size={18} />
                Add Another Specification
            </button>

            {formError && (
                <p
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
                >
                    {formError}
                </p>
            )}

            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-4">

                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isSubmitting}
                    className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 disabled:opacity-50"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={
                        isSubmitting ||
                        rows.length > remainingCapacity
                    }
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    {isSubmitting ? (
                        <LoaderCircle
                            size={17}
                            className="animate-spin"
                        />
                    ) : (
                        <ListPlus size={17} />
                    )}

                    {isSubmitting
                        ? "Saving Specifications..."
                        : `Save ${rows.length} Specification(s)`}
                </button>
            </div>
        </form>
    );
};

export default BulkSpecificationForm;