import { useId } from "react";

import {
    SPECIFICATION_GROUPS
} from "../../../../utils/productSpecificationUtils";


const inputClass =
    "w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100";


const FormField = ({
    label,
    htmlFor,
    error,
    children
}) => (
    <div>
        <label
            htmlFor={htmlFor}
            className="mb-2 block text-sm font-medium text-slate-700"
        >
            {label}
        </label>

        {children}

        {error && (
            <p
                role="alert"
                className="mt-1 text-xs text-red-600"
            >
                {error}
            </p>
        )}
    </div>
);


const SpecificationFields = ({
    specification,
    onChange,
    errors = {},
    disabled = false,
    existingGroups = []
}) => {
    const id = useId();

    const groups = Array.from(
        new Set([
            ...SPECIFICATION_GROUPS,
            ...existingGroups.filter(Boolean)
        ])
    ).sort();

    return (
        <fieldset
            disabled={disabled}
            className="min-w-0 space-y-4"
        >
            <FormField
                label="Specification Name *"
                htmlFor={`${id}-name`}
                error={errors.name}
            >
                <input
                    id={`${id}-name`}
                    type="text"
                    maxLength={100}
                    value={specification.name}
                    onChange={(event) =>
                        onChange(
                            "name",
                            event.target.value
                        )
                    }
                    placeholder="e.g. Battery Capacity"
                    className={inputClass}
                />
            </FormField>

            <FormField
                label="Specification Value *"
                htmlFor={`${id}-value`}
                error={errors.value}
            >
                <textarea
                    id={`${id}-value`}
                    rows={2}
                    maxLength={500}
                    value={specification.value}
                    onChange={(event) =>
                        onChange(
                            "value",
                            event.target.value
                        )
                    }
                    placeholder="e.g. 5000mAh"
                    className={`${inputClass} resize-y`}
                />

                <p className="mt-1 text-right text-xs text-slate-500">
                    {specification.value.length}/500
                </p>
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">

                <FormField
                    label="Group"
                    htmlFor={`${id}-group`}
                    error={errors.group}
                >
                    <input
                        id={`${id}-group`}
                        type="text"
                        list={`${id}-groups`}
                        maxLength={100}
                        value={specification.group}
                        onChange={(event) =>
                            onChange(
                                "group",
                                event.target.value
                            )
                        }
                        placeholder="e.g. Battery"
                        className={inputClass}
                    />

                    <datalist id={`${id}-groups`}>
                        {groups.map((group) => (
                            <option
                                key={group}
                                value={group}
                            />
                        ))}
                    </datalist>

                    <p className="mt-1 text-xs text-slate-500">
                        Select or enter a custom group.
                    </p>
                </FormField>

                <FormField
                    label="Display Order *"
                    htmlFor={`${id}-order`}
                    error={errors.displayOrder}
                >
                    <input
                        id={`${id}-order`}
                        type="text"
                        inputMode="numeric"
                        value={specification.displayOrder}
                        onChange={(event) =>
                            onChange(
                                "displayOrder",
                                event.target.value
                            )
                        }
                        className={inputClass}
                    />

                    <p className="mt-1 text-xs text-slate-500">
                        Lower numbers appear first.
                    </p>
                </FormField>
            </div>
        </fieldset>
    );
};

export default SpecificationFields;