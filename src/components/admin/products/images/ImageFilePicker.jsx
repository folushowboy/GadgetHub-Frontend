import {
    useEffect,
    useRef,
    useState
} from "react";

import {
    CloudUpload,
    ImageIcon,
    X,
    AlertCircle
} from "lucide-react";

import {
    validateImageFile,
    formatFileSize
} from "../../../../utils/productImageUtils";


const ImageFilePicker = ({
    file,
    onChange,
    disabled = false
}) => {
    const inputRef = useRef(null);

    const [previewUrl, setPreviewUrl] = useState("");
    const [error, setError] = useState("");
    const [isDragging, setIsDragging] = useState(false);


    useEffect(() => {
        if (!file) {
            setPreviewUrl("");
            return;
        }

        const url = URL.createObjectURL(file);

        setPreviewUrl(url);

        return () => {
            URL.revokeObjectURL(url);
        };
    }, [file]);


    const handleFile = (selectedFile) => {
        if (disabled || !selectedFile) return;

        const validationError =
            validateImageFile(selectedFile);

        if (validationError) {
            setError(validationError);
            onChange(null);
            return;
        }

        setError("");
        onChange(selectedFile);
    };


    const handleInputChange = (event) => {
        handleFile(event.target.files?.[0]);

        event.target.value = "";
    };


    const handleDrop = (event) => {
        event.preventDefault();

        setIsDragging(false);

        if (disabled) return;

        const files = event.dataTransfer.files;

        if (files.length > 1) {
            setError("Please select one image at a time.");
            return;
        }

        handleFile(files[0]);
    };


    const handleRemove = () => {
        if (disabled) return;

        onChange(null);
        setError("");

        if (inputRef.current) {
            inputRef.current.value = "";
        }
    };


    return (
        <div className="space-y-3">

            <input
                ref={inputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={handleInputChange}
                disabled={disabled}
                className="hidden"
            />

            {!file ? (
                <div
                    onDragOver={(event) => {
                        event.preventDefault();

                        if (!disabled) {
                            setIsDragging(true);
                        }
                    }}

                    onDragLeave={() =>
                        setIsDragging(false)
                    }

                    onDrop={handleDrop}

                    className={`flex flex-col items-center rounded-xl border-2 border-dashed px-5 py-10 text-center transition ${
                        isDragging
                            ? "border-blue-500 bg-blue-50"
                            : "border-slate-300 bg-slate-50"
                    }`}
                >
                    <CloudUpload
                        size={42}
                        className="mb-4 text-slate-400"
                    />

                    <p className="font-semibold text-slate-800">
                        Drag and drop an image here
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                        Or select an image from your computer
                    </p>

                    <button
                        type="button"
                        disabled={disabled}
                        onClick={() =>
                            inputRef.current?.click()
                        }
                        className="mt-4 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        Browse Files
                    </button>

                    <p className="mt-4 text-xs text-slate-500">
                        JPG, JPEG, PNG or WebP — Max 5 MB
                    </p>
                </div>
            ) : (
                <div className="overflow-hidden rounded-xl border border-slate-200">

                    <div className="relative flex h-56 items-center justify-center bg-slate-50">

                        {previewUrl && (
                            <img
                                src={previewUrl}
                                alt="Selected product image preview"
                                className="h-full w-full object-contain p-3"
                            />
                        )}

                        <button
                            type="button"
                            onClick={handleRemove}
                            disabled={disabled}
                            aria-label="Remove selected image"
                            className="absolute right-3 top-3 rounded-full bg-white p-2 text-slate-600 shadow hover:text-red-600 disabled:opacity-50"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    <div className="flex items-center gap-3 border-t border-slate-200 p-3">

                        <ImageIcon
                            size={22}
                            className="shrink-0 text-blue-600"
                        />

                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-slate-800">
                                {file.name}
                            </p>

                            <p className="text-xs text-slate-500">
                                {formatFileSize(file.size)}
                            </p>
                        </div>

                        <button
                            type="button"
                            disabled={disabled}
                            onClick={() =>
                                inputRef.current?.click()
                            }
                            className="text-sm font-medium text-blue-600 disabled:opacity-50"
                        >
                            Change
                        </button>
                    </div>
                </div>
            )}

            {error && (
                <div className="flex items-center gap-2 text-sm text-red-600">
                    <AlertCircle size={17} />
                    {error}
                </div>
            )}
        </div>
    );
};

export default ImageFilePicker;