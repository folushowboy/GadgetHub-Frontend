import { useState } from "react";

import {
    Package,
    Pencil,
    Eye,
    Star,
    Ban,
} from "lucide-react";

import ProductStatusBadge from "./ProductStatusBadge";

import {
    formatProductPriceRange,
    getPrimaryProductImage,
    getProductStockQuantity,
} from "../../../utils/adminProductUtils";


// Product image with fallback
function ProductThumbnail({ product }) {
    const [imageFailed, setImageFailed] =
        useState(false);

    const image = getPrimaryProductImage(
        product.images ?? []
    );

    return (
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white">
            {image?.imageUrl && !imageFailed ? (
                <img
                    src={image.imageUrl}
                    alt={image.altText || product.name}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setImageFailed(true)}
                    className="h-full w-full object-contain p-1"
                />
            ) : (
                <Package
                    size={25}
                    className="text-slate-400"
                />
            )}
        </div>
    );
}


function ProductTable({
    products,
    onView,
    onEdit,
    onDeactivate,
    disabled = false,
}) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">

                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <tr>
                        <th className="px-5 py-4 font-medium">
                            Product
                        </th>

                        <th className="px-5 py-4 font-medium">
                            Category
                        </th>

                        <th className="px-5 py-4 font-medium">
                            Price
                        </th>

                        <th className="px-5 py-4 font-medium">
                            Inventory
                        </th>

                        <th className="px-5 py-4 font-medium">
                            Status
                        </th>

                        <th className="px-5 py-4 text-right font-medium">
                            Actions
                        </th>
                    </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                    {products.map((product) => {
                        const stockQuantity =
                            getProductStockQuantity(
                                product.variants
                            );

                        const primaryImage =
                            getPrimaryProductImage(
                                product.images
                            );

                        return (
                            <tr
                                key={product.id}
                                className="hover:bg-slate-50"
                            >
                                {/* Product */}
                                <td className="px-5 py-4">
                                    <div className="flex items-center gap-3">

                                        <ProductThumbnail
                                            key={`${product.id}-${primaryImage?.imageUrl ?? ""}`}
                                            product={product}
                                        />

                                        <div>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onView(product)
                                                }
                                                disabled={disabled}
                                                className="cursor-pointer text-left font-semibold text-slate-900 hover:text-blue-600 disabled:opacity-50"
                                            >
                                                {product.name}
                                            </button>

                                            <p className="mt-1 text-xs text-slate-500">
                                                {product.brandName}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-400">
                                                {product.modelNumber ||
                                                    "No model number"}
                                            </p>

                                            {product.isFeatured && (
                                                <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-amber-600">
                                                    <Star size={13} />
                                                    Featured
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </td>

                                {/* Category */}
                                <td className="px-5 py-4 text-slate-600">
                                    {product.categoryName}
                                </td>

                                {/* Price */}
                                <td className="px-5 py-4">
                                    <p className="whitespace-nowrap font-medium text-slate-900">
                                        {formatProductPriceRange(
                                            product.minPrice,
                                            product.maxPrice
                                        )}
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                        {product.variants?.length ?? 0} variants
                                    </p>
                                </td>

                                {/* Inventory */}
                                <td className="px-5 py-4">
                                    <p className="font-medium text-slate-900">
                                        {stockQuantity} units
                                    </p>

                                    <p
                                        className={`mt-1 text-xs font-medium ${
                                            product.inStock
                                                ? "text-green-600"
                                                : "text-red-600"
                                        }`}
                                    >
                                        {!product.variants?.length
                                            ? "No variants"
                                            : product.inStock
                                                ? "In stock"
                                                : "Out of stock"}
                                    </p>
                                </td>

                                {/* Status */}
                                <td className="px-5 py-4">
                                    <ProductStatusBadge
                                        isActive={product.isActive}
                                    />
                                </td>

                                {/* Actions */}
                                <td className="px-5 py-4">
                                    <div className="flex justify-end gap-2">

                                        <button
                                            type="button"
                                            title="View product"
                                            aria-label={`View ${product.name}`}
                                            onClick={() =>
                                                onView(product)
                                            }
                                            disabled={disabled}
                                            className="cursor-pointer rounded-lg bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 disabled:opacity-50"
                                        >
                                            <Eye size={17} />
                                        </button>

                                        <button
                                            type="button"
                                            title="Edit product"
                                            aria-label={`Edit ${product.name}`}
                                            onClick={() =>
                                                onEdit(product)
                                            }
                                            disabled={disabled}
                                            className="cursor-pointer rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100 disabled:opacity-50"
                                        >
                                            <Pencil size={17} />
                                        </button>

                                        {product.isActive && (
                                            <button
                                                type="button"
                                                title="Deactivate product"
                                                aria-label={`Deactivate ${product.name}`}
                                                onClick={() =>
                                                    onDeactivate(product)
                                                }
                                                disabled={disabled}
                                                className="cursor-pointer rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100 disabled:opacity-50"
                                            >
                                                <Ban size={17} />
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

export default ProductTable;