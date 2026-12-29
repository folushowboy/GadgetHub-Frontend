import { useState } from "react";

import {
    LoaderCircle,
    Upload,
    Info
} from "lucide-react";

import ImageFilePicker from "./ImageFilePicker";

import {
    validateImageFile,
    isValidDisplayOrder,
    getNextDisplayOrder
} from "../../../../utils/productImageUtils";


const ImageUploadForm = ({
    images = [],
    onSubmit,
    onCancel,
    isSubmitting = false,
    uploadProgress = 0
}) => {
    const isFirstImage = images.length === 0;

    const [file, setFile] = useState(null);
    const [altText, setAltText] = useState("");

    const [displayOrder, setDisplayOrder] = useState(
        String(getNextDisplayOrder(images))
    );

    const [isPrimary, setIsPrimary] = useState(
        isFirstImage
    );

    const [errors, setErrors] = useState({});


    const handleSubmit = (event) => {
        event.preventDefault();

        if (isSubmitting) return;

        const nextErrors = {};

        const fileError = validateImageFile(file);

        if (fileError) {
            nextErrors.file = fileError;
        }

        if (altText.trim().length > 200) {
            nextErrors.altText =
                "Alt text cannot exceed 200 characters.";
        }

        if (!isValidDisplayOrder(displayOrder)) {
            nextErrors.displayOrder =
                "Enter a valid non-negative whole number.";
        }

        setErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            return;
        }

        onSubmit({
            file,
            altText: altText.trim() || null,
            displayOrder: Number(displayOrder),
            isPrimary: isFirstImage || isPrimary
        });
    };


    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5"
        >
            <div>
                <p className="mb-2 text-sm font-medium text-slate-700">
                    Product Image *
                </p>

                <ImageFilePicker
                    file={file}
                    onChange={(selectedFile) => {
                        setFile(selectedFile);

                        setErrors((previous) => ({
                            ...previous,
                            file: undefined
                        }));
                    }}
                    disabled={isSubmitting}
                />

                {errors.file && (
                    <p className="mt-2 text-sm text-red-600">
                        {errors.file}
                    </p>
                )}
            </div>

            <div>
                <label
                    htmlFor="uploadAltText"
                    className="mb-2 block text-sm font-medium text-slate-700"
                >
                    Alternative Text
                </label>

                <textarea
                    id="uploadAltText"
                    rows={2}
                    maxLength={200}
                    value={altText}
                    disabled={isSubmitting}
                    onChange={(event) =>
                        setAltText(event.target.value)
                    }
                    placeholder="Samsung Galaxy S25 Ultra Titanium Black front view"
                    className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <div className="mt-1 flex justify-between gap-3 text-xs text-slate-500">
                    <span>
                        Describe the image for accessibility.
                    </span>

                    <span>{altText.length}/200</span>
                </div>

                {errors.altText && (
                    <p className="mt-1 text-sm text-red-600">
                        {errors.altText}
                    </p>
                )}
            </div>

            <div>
                <label
                    htmlFor="uploadDisplayOrder"
                    className="mb-2 block text-sm font-medium text-slate-700"
                >
                    Display Order *
                </label>

                <input
                    id="uploadDisplayOrder"
                    type="text"
                    inputMode="numeric"
                    value={displayOrder}
                    disabled={isSubmitting}
                    onChange={(event) =>
                        setDisplayOrder(event.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <p className="mt-1 text-xs text-slate-500">
                    Lower numbers appear first after the
                    primary image.
                </p>

                {errors.displayOrder && (
                    <p className="mt-1 text-sm text-red-600">
                        {errors.displayOrder}
                    </p>
                )}
            </div>

            <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-4">
                <input
                    type="checkbox"
                    checked={isFirstImage || isPrimary}
                    disabled={
                        isSubmitting || isFirstImage
                    }
                    onChange={(event) =>
                        setIsPrimary(event.target.checked)
                    }
                    className="mt-1 h-4 w-4 accent-blue-600"
                />

                <div>
                    <p className="text-sm font-medium text-slate-800">
                        Set as primary image
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                        The primary image is used as the
                        main product thumbnail.
                    </p>
                </div>
            </label>

            {isFirstImage && (
                <div className="flex gap-2 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                    <Info size={18} className="shrink-0" />

                    The first product image automatically
                    becomes the primary image.
                </div>
            )}

            {isSubmitting && (
                <div className="space-y-2">

                    <div className="flex justify-between text-sm">
                        <span className="text-slate-600">
                            {uploadProgress >= 100
                                ? "Processing image..."
                                : "Uploading image..."}
                        </span>

                        <span className="font-medium text-blue-600">
                            {uploadProgress}%
                        </span>
                    </div>

                    <div
                        role="progressbar"
                        aria-label="Image upload progress"
                        aria-valuenow={uploadProgress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="h-2 overflow-hidden rounded-full bg-slate-200"
                    >
                        <div
                            className="h-full rounded-full bg-blue-600 transition-all"
                            style={{
                                width: `${uploadProgress}%`
                            }}
                        />
                    </div>
                </div>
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
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    {isSubmitting ? (
                        <LoaderCircle
                            size={17}
                            className="animate-spin"
                        />
                    ) : (
                        <Upload size={17} />
                    )}

                    {isSubmitting
                        ? "Uploading..."
                        : "Upload Image"}
                </button>
            </div>
        </form>
    );
};

export default ImageUploadForm;