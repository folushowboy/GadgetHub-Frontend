import { useState } from "react";

import {
    LoaderCircle,
    Plus,
    Save
} from "lucide-react";

import SpecificationFields from "./SpecificationFields";

import {
    createSpecificationForm,
    validateSpecification,
    buildSpecificationPayload,
    hasDuplicateSpecificationName,
    getNextSpecificationOrder
} from "../../../../utils/productSpecificationUtils";


const SpecificationForm = ({
    specification = null,
    specifications = [],
    onSubmit,
    onCancel,
    isSubmitting = false
}) => {
    const isEditing = Boolean(specification);

    const [form, setForm] = useState(() =>
        createSpecificationForm(
            specification,
            getNextSpecificationOrder(specifications)
        )
    );

    const [errors, setErrors] = useState({});

    const existingGroups = specifications.map(
        (item) => item.group
    );


    const handleChange = (field, value) => {
        setForm((previous) => ({
            ...previous,
            [field]: value
        }));

        setErrors((previous) => ({
            ...previous,
            [field]: undefined
        }));
    };


    const handleSubmit = (event) => {
        event.preventDefault();

        if (isSubmitting) return;

        const nextErrors =
            validateSpecification(form);

        if (
            !nextErrors.name &&
            hasDuplicateSpecificationName(
                form.name,
                specifications,
                specification?.id ?? null
            )
        ) {
            nextErrors.name =
                "A specification with this name already exists.";
        }

        setErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            return;
        }

        onSubmit(
            buildSpecificationPayload(form)
        );
    };


    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5"
        >
            <SpecificationFields
                specification={form}
                onChange={handleChange}
                errors={errors}
                disabled={isSubmitting}
                existingGroups={existingGroups}
            />

            <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">

                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isSubmitting}
                    className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    {isSubmitting ? (
                        <LoaderCircle
                            size={17}
                            className="animate-spin"
                        />
                    ) : isEditing ? (
                        <Save size={17} />
                    ) : (
                        <Plus size={17} />
                    )}

                    {isSubmitting
                        ? "Saving..."
                        : isEditing
                            ? "Save Changes"
                            : "Add Specification"}
                </button>
            </div>
        </form>
    );
};

export default SpecificationForm;