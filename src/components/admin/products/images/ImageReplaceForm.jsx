import { useState } from "react";

import {
    LoaderCircle,
    Info,
    RefreshCw
} from "lucide-react";

import ImageFilePicker from "./ImageFilePicker";

import {
    validateImageFile
} from "../../../../utils/productImageUtils";


const ImageReplaceForm = ({
    image,
    onSubmit,
    onCancel,
    isSubmitting = false,
    uploadProgress = 0
}) => {
    const [file, setFile] = useState(null);
    const [error, setError] = useState("");


    const handleSubmit = (event) => {
        event.preventDefault();

        if (isSubmitting) return;

        const validationError =
            validateImageFile(file);

        if (validationError) {
            setError(validationError);
            return;
        }

        setError("");

        onSubmit(file);
    };


    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-5"
        >
            <div>
                <p className="mb-2 text-sm font-medium text-slate-700">
                    Current Image
                </p>

                <div className="flex h-36 items-center justify-center rounded-lg border border-slate-200 bg-slate-50">

                    <img
                        src={image.imageUrl}
                        alt={image.altText || "Current image"}
                        className="h-full w-full object-contain p-2"
                    />
                </div>
            </div>

            <div>
                <p className="mb-2 text-sm font-medium text-slate-700">
                    Replacement Image *
                </p>

                <ImageFilePicker
                    file={file}
                    onChange={(selectedFile) => {
                        setFile(selectedFile);
                        setError("");
                    }}
                    disabled={isSubmitting}
                />
            </div>

            {error && (
                <p className="text-sm text-red-600">
                    {error}
                </p>
            )}

            <div className="flex gap-2 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">

                <Info size={18} className="shrink-0" />

                <p>
                    Replacing this image preserves its
                    primary status, alternative text and
                    display order. The old image is cleaned
                    up by the backend when appropriate.
                </p>
            </div>

            {isSubmitting && (
                <div className="space-y-2">

                    <div className="flex justify-between text-sm text-slate-600">
                        <span>
                            {uploadProgress >= 100
                                ? "Processing replacement..."
                                : "Uploading replacement..."}
                        </span>

                        <span>{uploadProgress}%</span>
                    </div>

                    <div
                        role="progressbar"
                        aria-label="Replacement upload progress"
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
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                >
                    {isSubmitting ? (
                        <LoaderCircle
                            size={17}
                            className="animate-spin"
                        />
                    ) : (
                        <RefreshCw size={17} />
                    )}

                    {isSubmitting
                        ? "Replacing..."
                        : "Replace Image"}
                </button>
            </div>
        </form>
    );
};

export default ImageReplaceForm;