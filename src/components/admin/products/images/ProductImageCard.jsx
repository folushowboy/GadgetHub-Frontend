import { useState } from "react";

import {
    Star,
    Pencil,
    RefreshCw,
    Trash2,
    ImageOff
} from "lucide-react";


const ImageAction = ({
    icon: Icon,
    label,
    onClick,
    disabled = false,
    color = "blue"
}) => {
    const colors = {
        blue: "text-blue-600 hover:bg-blue-50",
        amber: "text-amber-600 hover:bg-amber-50",
        purple: "text-purple-600 hover:bg-purple-50",
        red: "text-red-600 hover:bg-red-50"
    };

    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            onClick={onClick}
            disabled={disabled}
            className={`rounded-lg p-2.5 transition disabled:cursor-not-allowed disabled:opacity-40 ${colors[color]}`}
        >
            <Icon size={18} />
        </button>
    );
};


const ProductImageCard = ({
    image,
    onEdit,
    onReplace,
    onSetPrimary,
    onDelete,
    disabled = false
}) => {
    const [imageFailed, setImageFailed] =
        useState(false);


    return (
        <article className="overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:shadow-md">

            <div className="relative flex aspect-square items-center justify-center bg-slate-50">

                {!imageFailed ? (
                    <img
                        src={image.imageUrl}
                        alt={image.altText || "Product image"}
                        loading="lazy"
                        onError={() => setImageFailed(true)}
                        className="h-full w-full object-contain p-4"
                    />
                ) : (
                    <div className="flex flex-col items-center gap-2 text-slate-400">

                        <ImageOff size={38} />

                        <span className="text-xs">
                            Image unavailable
                        </span>
                    </div>
                )}

                {image.isPrimary && (
                    <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">

                        <Star
                            size={12}
                            fill="currentColor"
                        />

                        Primary
                    </span>
                )}
            </div>

            <div className="space-y-3 border-t border-slate-200 p-4">

                <p
                    title={image.altText || "No alternative text"}
                    className="truncate text-sm font-medium text-slate-900"
                >
                    {image.altText || "No alternative text"}
                </p>

                <div className="flex items-center justify-between text-xs text-slate-500">

                    <span>Display Order</span>

                    <span className="rounded-md bg-slate-100 px-2 py-1 font-semibold text-slate-700">
                        {image.displayOrder}
                    </span>
                </div>

                <div className="flex items-center justify-between gap-1 border-t border-slate-100 pt-3">

                    <ImageAction
                        icon={Star}
                        label={
                            image.isPrimary
                                ? "Already primary image"
                                : "Set as primary image"
                        }
                        onClick={() => onSetPrimary(image)}
                        disabled={
                            disabled || image.isPrimary
                        }
                        color="amber"
                    />

                    <ImageAction
                        icon={Pencil}
                        label="Edit image information"
                        onClick={() => onEdit(image)}
                        disabled={disabled}
                    />

                    <ImageAction
                        icon={RefreshCw}
                        label="Replace image"
                        onClick={() => onReplace(image)}
                        disabled={disabled}
                        color="purple"
                    />

                    <ImageAction
                        icon={Trash2}
                        label="Delete image"
                        onClick={() => onDelete(image)}
                        disabled={disabled}
                        color="red"
                    />
                </div>
            </div>
        </article>
    );
};

export default ProductImageCard;