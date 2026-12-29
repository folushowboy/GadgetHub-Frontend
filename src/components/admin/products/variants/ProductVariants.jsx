import { useRef, useState } from "react";

import {
    Plus,
    RefreshCw,
    AlertCircle,
    Layers
} from "lucide-react";

import toast from "react-hot-toast";

import AdminModal from "../../common/AdminModal";
import ConfirmModal from "../../common/ConfirmModal";

import VariantForm from "./VariantForm";
import VariantStockForm from "./VariantStockForm";
import VariantTable from "./VariantTable";
import VariantTableSkeleton from "./VariantTableSkeleton";

import { getApiErrorMessage } from "../../../../utils/apiError";

import {
    useAdminProductVariants,
    useCreateProductVariant,
    useUpdateProductVariant,
    useUpdateProductVariantStock,
    useActivateProductVariant,
    useDeactivateProductVariant,
    useIsVariantUpdating
} from "../../../../hooks/admin/useAdminProductVariants";


const ProductVariants = ({
    productId,
    isProductActive = false
}) => {
    const [formModal, setFormModal] = useState(null);
    const [stockModal, setStockModal] = useState(null);
    const [confirmation, setConfirmation] = useState(null);

    const actionLock = useRef(false);

    const {
        data: variants = [],
        isPending,
        isFetching,
        isError,
        error,
        refetch
    } = useAdminProductVariants(productId);

    const createMutation =
        useCreateProductVariant(productId);

    const updateMutation =
        useUpdateProductVariant(productId);

    const stockMutation =
        useUpdateProductVariantStock(productId);

    const activateMutation =
        useActivateProductVariant(productId);

    const deactivateMutation =
        useDeactivateProductVariant(productId);

    const isUpdating =
        useIsVariantUpdating(productId);


    const isSaving =
        createMutation.isPending ||
        updateMutation.isPending;

    const isConfirming =
        activateMutation.isPending ||
        deactivateMutation.isPending;

    const isUpdatingStock =
        stockMutation.isPending;

    const actionsDisabled =
        isUpdating || isFetching || isError;


    // ==========================================
    // STATISTICS
    // ==========================================

    const activeVariants = variants.filter(
        (variant) => variant.isActive
    );

    const inactiveCount =
        variants.length - activeVariants.length;

    const totalStock = variants.reduce(
        (total, variant) =>
            total + Number(variant.stockQuantity || 0),
        0
    );


    // ==========================================
    // OPEN MODALS
    // ==========================================

    const handleCreate = () => {
        if (actionsDisabled) return;

        setFormModal({
            type: "create",
            variant: null
        });
    };


    const handleEdit = (variant) => {
        if (actionsDisabled) return;

        setFormModal({
            type: "edit",
            variant
        });
    };


    const handleOpenStock = (variant) => {
        if (actionsDisabled) return;

        setStockModal(variant);
    };


    const handleActivate = (variant) => {
        if (actionsDisabled) return;

        setConfirmation({
            type: "activate",
            variant
        });
    };


    const handleDeactivate = (variant) => {
        if (actionsDisabled) return;

        const hasOtherActiveVariants = variants.some(
            (item) =>
                item.id !== variant.id &&
                item.isActive
        );

        if (
            isProductActive &&
            !hasOtherActiveVariants
        ) {
            toast.error(
                "Deactivate the product before disabling its last active variant."
            );

            return;
        }

        setConfirmation({
            type: "deactivate",
            variant
        });
    };


    // ==========================================
    // CREATE OR UPDATE VARIANT
    // ==========================================

    const handleSaveVariant = async (payload) => {
        if (
            !formModal ||
            isUpdating ||
            actionLock.current
        ) return;

        actionLock.current = true;

        try {
            if (formModal.type === "edit") {
                await updateMutation.mutateAsync({
                    variantId: formModal.variant.id,
                    variant: payload
                });
            } else {
                await createMutation.mutateAsync(payload);
            }

            setFormModal(null);
        } catch {
            // Error notification is handled by the hook.
            // Keep the form open for corrections.
        } finally {
            actionLock.current = false;
        }
    };


    // ==========================================
    // UPDATE STOCK
    // ==========================================

    const handleSaveStock = async (payload) => {
        if (
            !stockModal ||
            isUpdating ||
            actionLock.current
        ) return;

        actionLock.current = true;

        try {
            await stockMutation.mutateAsync({
                variantId: stockModal.id,
                stock: payload
            });

            setStockModal(null);
        } catch (error) {
            if (error.response?.status === 409) {
                // Close the stale stock form.
                // Query invalidation has requested fresh data.
                setStockModal(null);
            }

            // Other errors leave the form open.
        } finally {
            actionLock.current = false;
        }
    };


    // ==========================================
    // ACTIVATE OR DEACTIVATE
    // ==========================================

    const handleConfirmAction = async () => {
        if (
            !confirmation ||
            isUpdating ||
            actionLock.current
        ) return;

        actionLock.current = true;

        try {
            if (confirmation.type === "activate") {
                await activateMutation.mutateAsync(
                    confirmation.variant.id
                );
            } else {
                await deactivateMutation.mutateAsync(
                    confirmation.variant.id
                );
            }

            setConfirmation(null);
        } catch {
            // The mutation hook displays the backend error.
        } finally {
            actionLock.current = false;
        }
    };


    return (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

            {/* HEADER */}

            <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                        <Layers size={22} />
                    </div>

                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            Product Variants

                            {!isPending && !isError && (
                                <span className="ml-2 text-sm font-normal text-slate-500">
                                    ({variants.length})
                                </span>
                            )}
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Manage product options,
                            pricing and inventory.
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => refetch()}
                        disabled={isFetching || isUpdating}
                        title="Refresh variants"
                        aria-label="Refresh variants"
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
                        onClick={handleCreate}
                        disabled={actionsDisabled || isPending}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        <Plus size={18} />
                        Add Variant
                    </button>
                </div>
            </div>


            {/* STATISTICS */}

            {!isPending && !isError && (
                <div className="grid grid-cols-2 gap-3 px-5 pb-5 lg:grid-cols-4">
                    <div className="rounded-lg border border-slate-200 p-4">
                        <p className="text-xs text-slate-500">
                            Total Variants
                        </p>

                        <p className="mt-2 text-2xl font-bold text-slate-900">
                            {variants.length}
                        </p>
                    </div>

                    <div className="rounded-lg border border-slate-200 p-4">
                        <p className="text-xs text-slate-500">
                            Active
                        </p>

                        <p className="mt-2 text-2xl font-bold text-green-600">
                            {activeVariants.length}
                        </p>
                    </div>

                    <div className="rounded-lg border border-slate-200 p-4">
                        <p className="text-xs text-slate-500">
                            Inactive
                        </p>

                        <p className="mt-2 text-2xl font-bold text-slate-500">
                            {inactiveCount}
                        </p>
                    </div>

                    <div className="rounded-lg border border-slate-200 p-4">
                        <p className="text-xs text-slate-500">
                            Total Stock
                        </p>

                        <p className="mt-2 text-2xl font-bold text-blue-600">
                            {totalStock.toLocaleString()}
                        </p>
                    </div>
                </div>
            )}


            {/* LOADING, ERROR AND TABLE */}

            {isPending ? (
                <VariantTableSkeleton />
            ) : isError ? (
                <div className="flex flex-col items-center border-t border-slate-200 px-6 py-12 text-center">
                    <AlertCircle
                        size={32}
                        className="mb-3 text-red-500"
                    />

                    <h3 className="font-semibold text-slate-900">
                        Unable to load variants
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
                        className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50"
                    >
                        Try Again
                    </button>
                </div>
            ) : (
                <VariantTable
                    variants={variants}
                    onCreate={handleCreate}
                    onEdit={handleEdit}
                    onUpdateStock={handleOpenStock}
                    onActivate={handleActivate}
                    onDeactivate={handleDeactivate}
                    disabled={actionsDisabled}
                />
            )}


            {/* CREATE AND EDIT MODAL */}

            {formModal && (
                <AdminModal
                    title={
                        formModal.type === "edit"
                            ? "Edit Product Variant"
                            : "Add Product Variant"
                    }
                    description="Enter the variant information and pricing."
                    onClose={() => {
                        if (!isSaving) {
                            setFormModal(null);
                        }
                    }}
                    isBusy={isSaving}
                >
                    <VariantForm
                        key={
                            formModal.variant?.id ||
                            "create-variant"
                        }
                        variant={formModal.variant}
                        onSubmit={handleSaveVariant}
                        onCancel={() =>
                            setFormModal(null)
                        }
                        isSubmitting={isSaving}
                    />
                </AdminModal>
            )}


            {/* STOCK UPDATE MODAL */}

            {stockModal && (
                <AdminModal
                    title="Update Stock Quantity"
                    description="Manage available inventory for this variant."
                    onClose={() => {
                        if (!isUpdatingStock) {
                            setStockModal(null);
                        }
                    }}
                    isBusy={isUpdatingStock}
                >
                    <VariantStockForm
                        key={stockModal.id}
                        variant={stockModal}
                        onSubmit={handleSaveStock}
                        onCancel={() =>
                            setStockModal(null)
                        }
                        isSubmitting={isUpdatingStock}
                    />
                </AdminModal>
            )}


            {/* CONFIRMATION MODAL */}

            {confirmation && (
                <ConfirmModal
                    title={
                        confirmation.type === "activate"
                            ? "Activate Variant"
                            : "Deactivate Variant"
                    }

                    message={
                        confirmation.type === "activate"
                            ? `Are you sure you want to activate "${confirmation.variant.name}"? It will become eligible for purchase if the product is published and stock is available.`
                            : `Are you sure you want to deactivate "${confirmation.variant.name}"? Customers will no longer be able to purchase this variant.`
                    }

                    confirmLabel={
                        confirmation.type === "activate"
                            ? "Activate"
                            : "Deactivate"
                    }

                    variant={
                        confirmation.type === "activate"
                            ? "primary"
                            : "danger"
                    }

                    onConfirm={handleConfirmAction}

                    onCancel={() => {
                        if (!isConfirming) {
                            setConfirmation(null);
                        }
                    }}

                    isSubmitting={isConfirming}
                />
            )}
        </section>
    );
};

export default ProductVariants;