import { useRef, useState } from "react";

import {
    Images,
    Upload,
    RefreshCw,
    AlertCircle,
    ImagePlus
} from "lucide-react";

import toast from "react-hot-toast";

import AdminModal from "../../common/AdminModal";
import ConfirmModal from "../../common/ConfirmModal";

import ImageUploadForm from "./ImageUploadForm";
import ImageEditForm from "./ImageEditForm";
import ImageReplaceForm from "./ImageReplaceForm";
import ProductImageCard from "./ProductImageCard";
import ProductImageSkeleton from "./ProductImageSkeleton";

import {
    MAX_PRODUCT_IMAGES,
    sortProductImages
} from "../../../../utils/productImageUtils";

import {
    getApiErrorMessage
} from "../../../../utils/apiError";

import {
    useAdminProductImages,
    useUploadProductImage,
    useUpdateProductImage,
    useReplaceProductImage,
    useSetPrimaryProductImage,
    useDeleteProductImage,
    useIsImageUpdating
} from "../../../../hooks/admin/useAdminProductImages";


const ProductImages = ({
    productId,
    isProductActive = false
}) => {
    const [modal, setModal] = useState(null);

    const [confirmation, setConfirmation] =
        useState(null);

    const [uploadProgress, setUploadProgress] =
        useState(0);

    const actionLock = useRef(false);


    // ==========================================
    // QUERIES
    // ==========================================

    const {
        data: images = [],
        isPending,
        isFetching,
        isError,
        error,
        refetch
    } = useAdminProductImages(productId);


    // ==========================================
    // MUTATIONS
    // ==========================================

    const uploadMutation =
        useUploadProductImage(productId);

    const updateMutation =
        useUpdateProductImage(productId);

    const replaceMutation =
        useReplaceProductImage(productId);

    const primaryMutation =
        useSetPrimaryProductImage(productId);

    const deleteMutation =
        useDeleteProductImage(productId);

    const isUpdating =
        useIsImageUpdating(productId);


    // ==========================================
    // DERIVED STATE
    // ==========================================

    const sortedImages = sortProductImages(images);

    const primaryImage = images.find(
        (image) => image.isPrimary
    );

    const hasReachedLimit =
        images.length >= MAX_PRODUCT_IMAGES;

    const actionsDisabled =
        isPending ||
        isFetching ||
        isError ||
        isUpdating;

    const isFormSubmitting =
        uploadMutation.isPending ||
        updateMutation.isPending ||
        replaceMutation.isPending;

    const isConfirming =
        primaryMutation.isPending ||
        deleteMutation.isPending;


    // ==========================================
    // UPLOAD PROGRESS
    // ==========================================

    const handleUploadProgress = (event) => {
        if (event.total > 0) {
            const progress = Math.round(
                (event.loaded / event.total) * 100
            );

            setUploadProgress(
                Math.min(100, Math.max(0, progress))
            );
        }
    };


    // ==========================================
    // OPEN MODALS
    // ==========================================

    const handleOpenUpload = () => {
        if (actionsDisabled) return;

        if (hasReachedLimit) {
            toast.error(
                `A product cannot have more than ${MAX_PRODUCT_IMAGES} images.`
            );

            return;
        }

        setUploadProgress(0);

        setModal({
            type: "upload",
            image: null
        });
    };


    const handleOpenEdit = (image) => {
        if (actionsDisabled) return;

        setModal({
            type: "edit",
            image
        });
    };


    const handleOpenReplace = (image) => {
        if (actionsDisabled) return;

        setUploadProgress(0);

        setModal({
            type: "replace",
            image
        });
    };


    const handleOpenPrimary = (image) => {
        if (actionsDisabled || image.isPrimary) {
            return;
        }

        setConfirmation({
            type: "primary",
            image
        });
    };


    const handleOpenDelete = (image) => {
        if (actionsDisabled) return;

        if (isProductActive && images.length <= 1) {
            toast.error(
                "Deactivate the product before deleting its last image."
            );

            return;
        }

        setConfirmation({
            type: "delete",
            image
        });
    };


    // ==========================================
    // UPLOAD IMAGE
    // ==========================================

    const handleUpload = async (payload) => {
        if (
            isUpdating ||
            actionLock.current ||
            hasReachedLimit
        ) return;

        actionLock.current = true;

        setUploadProgress(0);

        try {
            await uploadMutation.mutateAsync({
                image: payload,
                onUploadProgress: handleUploadProgress
            });

            setModal(null);
        } catch {
            // Keep the form open for review.
            // Error notification is handled by the hook.
        } finally {
            actionLock.current = false;
            setUploadProgress(0);
        }
    };


    // ==========================================
    // UPDATE IMAGE INFORMATION
    // ==========================================

    const handleEdit = async (payload) => {
        if (
            !modal?.image ||
            isUpdating ||
            actionLock.current
        ) return;

        actionLock.current = true;

        try {
            await updateMutation.mutateAsync({
                imageId: modal.image.id,
                image: payload
            });

            setModal(null);
        } catch (error) {
            if (
                error.response?.status === 409 ||
                error.response?.status === 404
            ) {
                setModal(null);
            }
        } finally {
            actionLock.current = false;
        }
    };


    // ==========================================
    // REPLACE IMAGE
    // ==========================================

    const handleReplace = async (file) => {
        if (
            !modal?.image ||
            isUpdating ||
            actionLock.current
        ) return;

        actionLock.current = true;

        setUploadProgress(0);

        try {
            await replaceMutation.mutateAsync({
                imageId: modal.image.id,
                file,
                onUploadProgress: handleUploadProgress
            });

            setModal(null);
        } catch (error) {
            if (
                error.response?.status === 409 ||
                error.response?.status === 404
            ) {
                setModal(null);
            }
        } finally {
            actionLock.current = false;
            setUploadProgress(0);
        }
    };


    // ==========================================
    // PRIMARY IMAGE OR DELETE
    // ==========================================

    const handleConfirmAction = async () => {
        if (
            !confirmation ||
            isUpdating ||
            actionLock.current
        ) return;

        if (
            confirmation.type === "delete" &&
            isProductActive &&
            images.length <= 1
        ) {
            toast.error(
                "Deactivate the product before deleting its last image."
            );

            setConfirmation(null);
            return;
        }

        actionLock.current = true;

        try {
            if (confirmation.type === "primary") {
                await primaryMutation.mutateAsync(
                    confirmation.image.id
                );
            } else {
                await deleteMutation.mutateAsync(
                    confirmation.image.id
                );
            }

            setConfirmation(null);
        } catch (error) {
            if (
                error.response?.status === 409 ||
                error.response?.status === 404
            ) {
                setConfirmation(null);
            }
        } finally {
            actionLock.current = false;
        }
    };


    const handleCloseModal = () => {
        if (!isFormSubmitting && !actionLock.current) {
            setModal(null);
            setUploadProgress(0);
        }
    };


    const modalTitles = {
        upload: "Upload Product Image",
        edit: "Edit Image Information",
        replace: "Replace Product Image"
    };

    const modalDescriptions = {
        upload: "Add a new image to this product.",
        edit: "Update the alternative text and display order.",
        replace: "Upload a new file for the existing image."
    };


    return (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

            {/* HEADER */}

            <div className="flex flex-wrap items-center justify-between gap-4 p-5">

                <div className="flex items-start gap-3">

                    <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                        <Images size={22} />
                    </div>

                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            Product Images

                            {!isPending && !isError && (
                                <span className="ml-2 text-sm font-normal text-slate-500">
                                    ({images.length})
                                </span>
                            )}
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Manage product images and
                            display order.
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2">

                    <button
                        type="button"
                        onClick={() => refetch()}
                        disabled={isFetching || isUpdating}
                        title="Refresh images"
                        aria-label="Refresh images"
                        className="rounded-lg border border-slate-300 p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                    >
                        <RefreshCw
                            size={18}
                            className={
                                isFetching
                                    ? "animate-spin"
                                    : ""
                            }
                        />
                    </button>

                    <button
                        type="button"
                        onClick={handleOpenUpload}
                        disabled={
                            actionsDisabled ||
                            hasReachedLimit
                        }
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Upload size={18} />
                        Upload Image
                    </button>
                </div>
            </div>


            {/* IMAGE COUNT */}

            {!isPending && !isError && (
                <div className="space-y-3 px-5 pb-5">

                    <div className="flex items-center justify-between text-sm">

                        <span className="text-slate-600">
                            {images.length} of{" "}
                            {MAX_PRODUCT_IMAGES} images used
                        </span>

                        <span className="font-medium text-slate-700">
                            {MAX_PRODUCT_IMAGES - images.length} remaining
                        </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">

                        <div
                            className="h-full rounded-full bg-blue-600 transition-all"
                            style={{
                                width: `${
                                    Math.min(
                                        100,
                                        images.length /
                                        MAX_PRODUCT_IMAGES *
                                        100
                                    )
                                }%`
                            }}
                        />
                    </div>

                    {hasReachedLimit && (
                        <p className="text-sm text-amber-600">
                            Maximum image limit reached.
                            Delete or replace an existing
                            image.
                        </p>
                    )}

                    {images.length > 0 && !primaryImage && (
                        <p className="text-sm text-amber-600">
                            No primary image is currently set.
                        </p>
                    )}
                </div>
            )}


            {/* LOADING STATE */}

            {isPending ? (
                <ProductImageSkeleton />
            ) : isError ? (

                /* ERROR STATE */

                <div className="flex flex-col items-center border-t border-slate-200 px-6 py-12 text-center">

                    <AlertCircle
                        size={32}
                        className="mb-3 text-red-500"
                    />

                    <h3 className="font-semibold text-slate-900">
                        Unable to load product images
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                        {getApiErrorMessage(
                            error,
                            "Please try again."
                        )}
                    </p>

                    <button
                        type="button"
                        onClick={() => refetch()}
                        disabled={isFetching}
                        className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                    >
                        Try Again
                    </button>
                </div>

            ) : images.length === 0 ? (

                /* EMPTY STATE */

                <div className="flex flex-col items-center border-t border-slate-200 px-6 py-14 text-center">

                    <div className="mb-4 rounded-full bg-slate-100 p-5 text-slate-400">
                        <ImagePlus size={36} />
                    </div>

                    <h3 className="font-semibold text-slate-900">
                        No product images yet
                    </h3>

                    <p className="mt-2 max-w-sm text-sm text-slate-500">
                        Upload your first product image.
                        It will automatically become the
                        primary image.
                    </p>

                    <button
                        type="button"
                        onClick={handleOpenUpload}
                        disabled={actionsDisabled}
                        className="mt-5 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                    >
                        <Upload size={17} />
                        Upload First Image
                    </button>
                </div>

            ) : (

                /* IMAGE GALLERY */

                <div className="grid grid-cols-1 gap-4 p-5 pt-0 sm:grid-cols-2 xl:grid-cols-4">

                    {sortedImages.map((image) => (
                        <ProductImageCard
                            key={`${image.id}-${image.imageUrl}`}
                            image={image}
                            onEdit={handleOpenEdit}
                            onReplace={handleOpenReplace}
                            onSetPrimary={handleOpenPrimary}
                            onDelete={handleOpenDelete}
                            disabled={actionsDisabled}
                        />
                    ))}
                </div>
            )}


            {/* UPLOAD, EDIT AND REPLACE MODALS */}

            {modal && (
                <AdminModal
                    title={modalTitles[modal.type]}
                    description={
                        modalDescriptions[modal.type]
                    }
                    onClose={handleCloseModal}
                    isBusy={isFormSubmitting}
                >
                    {modal.type === "upload" && (
                        <ImageUploadForm
                            images={images}
                            onSubmit={handleUpload}
                            onCancel={handleCloseModal}
                            isSubmitting={isFormSubmitting}
                            uploadProgress={uploadProgress}
                        />
                    )}

                    {modal.type === "edit" && (
                        <ImageEditForm
                            key={modal.image.id}
                            image={modal.image}
                            onSubmit={handleEdit}
                            onCancel={handleCloseModal}
                            isSubmitting={isFormSubmitting}
                        />
                    )}

                    {modal.type === "replace" && (
                        <ImageReplaceForm
                            key={modal.image.id}
                            image={modal.image}
                            onSubmit={handleReplace}
                            onCancel={handleCloseModal}
                            isSubmitting={isFormSubmitting}
                            uploadProgress={uploadProgress}
                        />
                    )}
                </AdminModal>
            )}


            {/* CONFIRMATION MODAL */}

            {confirmation && (
                <ConfirmModal
                    title={
                        confirmation.type === "primary"
                            ? "Set Primary Image"
                            : "Delete Product Image"
                    }

                    message={
                        confirmation.type === "primary"
                            ? "This image will become the main product thumbnail and replace the current primary image."
                            : confirmation.image.isPrimary
                                ? "Are you sure you want to delete this primary image? Another image will automatically become primary if one is available."
                                : "Are you sure you want to permanently delete this product image?"
                    }

                    confirmLabel={
                        confirmation.type === "primary"
                            ? "Set Primary"
                            : "Delete Image"
                    }

                    variant={
                        confirmation.type === "primary"
                            ? "primary"
                            : "danger"
                    }

                    onConfirm={handleConfirmAction}

                    onCancel={() => {
                        if (
                            !isConfirming &&
                            !actionLock.current
                        ) {
                            setConfirmation(null);
                        }
                    }}

                    isSubmitting={isConfirming}
                />
            )}
        </section>
    );
};

export default ProductImages;