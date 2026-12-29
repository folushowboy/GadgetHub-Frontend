import { useState } from "react";
import { LoaderCircle } from "lucide-react";

import {
    isValidDisplayOrder
} from "../../../../utils/productImageUtils";


const ImageEditForm = ({
    image,
    onSubmit,
    onCancel,
    isSubmitting = false
}) => {
    const [altText, setAltText] = useState(
        image.altText ?? ""
    );

    const [displayOrder, setDisplayOrder] = useState(
        String(image.displayOrder)
    );

    const [error, setError] = useState("");


    const handleSubmit = (event) => {
        event.preventDefault();

        if (isSubmitting) return;

        if (altText.trim().length > 200) {
            setError(
                "Alt text cannot exceed 200 characters."
            );

            return;
        }

        if (!isValidDisplayOrder(displayOrder)) {
            setError(
                "Enter a valid non-negative display order."
            );

            return;
        }

        setError("");

        onSubmit({
            altText: altText.trim() || null,
            displayOrder: Number(displayOrder)
        });
    };


    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5"
        >
            <div className="flex h-48 items-center justify-center rounded-xl bg-slate-50">

                <img
                    src={image.imageUrl}
                    alt={image.altText || "Product image"}
                    className="h-full w-full object-contain p-3"
                />
            </div>

            <div>
                <label
                    htmlFor="editAltText"
                    className="mb-2 block text-sm font-medium text-slate-700"
                >
                    Alternative Text
                </label>

                <textarea
                    id="editAltText"
                    rows={3}
                    maxLength={200}
                    value={altText}
                    disabled={isSubmitting}
                    onChange={(event) =>
                        setAltText(event.target.value)
                    }
                    className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <p className="mt-1 text-right text-xs text-slate-500">
                    {altText.length}/200
                </p>
            </div>

            <div>
                <label
                    htmlFor="editDisplayOrder"
                    className="mb-2 block text-sm font-medium text-slate-700"
                >
                    Display Order *
                </label>

                <input
                    id="editDisplayOrder"
                    type="text"
                    inputMode="numeric"
                    value={displayOrder}
                    disabled={isSubmitting}
                    onChange={(event) =>
                        setDisplayOrder(event.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
            </div>

            {error && (
                <p className="text-sm text-red-600">
                    {error}
                </p>
            )}

            <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">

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
                    disabled={isSubmitting}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                >
                    {isSubmitting && (
                        <LoaderCircle
                            size={17}
                            className="animate-spin"
                        />
                    )}

                    {isSubmitting
                        ? "Saving..."
                        : "Save Changes"}
                </button>
            </div>
        </form>
    );
};

export default ImageEditForm;