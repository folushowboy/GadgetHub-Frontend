import { useRef, useState } from "react";

import {
    List,
    ListPlus,
    Plus,
    RefreshCw,
    AlertCircle
} from "lucide-react";

import toast from "react-hot-toast";

import AdminModal from "../../common/AdminModal";
import ConfirmModal from "../../common/ConfirmModal";

import SpecificationForm from "./SpecificationForm";
import BulkSpecificationForm from "./BulkSpecificationForm";
import SpecificationTable from "./SpecificationTable";
import SpecificationSkeleton from "./SpecificationSkeleton";

import {
    MAX_PRODUCT_SPECIFICATIONS
} from "../../../../utils/productSpecificationUtils";

import {
    getApiErrorMessage
} from "../../../../utils/apiError";

import {
    useAdminProductSpecifications,
    useCreateProductSpecification,
    useBulkCreateProductSpecifications,
    useUpdateProductSpecification,
    useDeleteProductSpecification,
    useIsSpecificationUpdating
} from "../../../../hooks/admin/useAdminProductSpecifications";


const ProductSpecifications = ({
    productId
}) => {
    const [modal, setModal] = useState(null);

    const [selectedSpecification, setSelectedSpecification] =
        useState(null);

    const actionLock = useRef(false);


    // ==========================================
    // QUERY
    // ==========================================

    const {
        data: specifications = [],
        isPending,
        isFetching,
        isError,
        error,
        refetch
    } = useAdminProductSpecifications(productId);


    // ==========================================
    // MUTATIONS
    // ==========================================

    const createMutation =
        useCreateProductSpecification(productId);

    const bulkCreateMutation =
        useBulkCreateProductSpecifications(productId);

    const updateMutation =
        useUpdateProductSpecification(productId);

    const deleteMutation =
        useDeleteProductSpecification(productId);

    const isUpdating =
        useIsSpecificationUpdating(productId);


    // ==========================================
    // DERIVED STATE
    // ==========================================

    const remainingCapacity = Math.max(
        0,
        MAX_PRODUCT_SPECIFICATIONS -
        specifications.length
    );

    const hasReachedLimit =
        remainingCapacity === 0;

    const actionsDisabled =
        isPending ||
        isFetching ||
        isError ||
        isUpdating;

    const isFormSubmitting =
        createMutation.isPending ||
        bulkCreateMutation.isPending ||
        updateMutation.isPending;

    const isDeleting =
        deleteMutation.isPending;


    // ==========================================
    // OPEN CREATE MODAL
    // ==========================================

    const handleOpenCreate = () => {
        if (
            actionsDisabled ||
            hasReachedLimit
        ) return;

        setModal({
            type: "create",
            specification: null
        });
    };


    // ==========================================
    // OPEN BULK MODAL
    // ==========================================

    const handleOpenBulk = () => {
        if (
            actionsDisabled ||
            hasReachedLimit
        ) return;

        setModal({
            type: "bulk",
            specification: null
        });
    };


    // ==========================================
    // OPEN EDIT MODAL
    // ==========================================

    const handleOpenEdit = (specification) => {
        if (actionsDisabled) return;

        setModal({
            type: "edit",
            specification
        });
    };


    // ==========================================
    // OPEN DELETE CONFIRMATION
    // ==========================================

    const handleOpenDelete = (specification) => {
        if (actionsDisabled) return;

        setSelectedSpecification(specification);
    };


    // ==========================================
    // CREATE OR UPDATE SPECIFICATION
    // ==========================================

    const handleSaveSpecification = async (
        payload
    ) => {
        if (
            !modal ||
            actionsDisabled ||
            actionLock.current
        ) return;

        if (
            modal.type === "create" &&
            hasReachedLimit
        ) {
            toast.error(
                "Maximum specification limit reached."
            );

            return;
        }

        actionLock.current = true;

        try {
            if (modal.type === "edit") {
                await updateMutation.mutateAsync({
                    specificationId:
                        modal.specification.id,

                    specification: payload
                });
            } else {
                await createMutation.mutateAsync(
                    payload
                );
            }

            setModal(null);
        } catch (error) {
            if (
                modal.type === "edit" &&
                error.response?.status === 404
            ) {
                setModal(null);
            }

            // Keep the form open for other errors.
            // The mutation hook displays the error.
        } finally {
            actionLock.current = false;
        }
    };


    // ==========================================
    // BULK CREATE
    // ==========================================

    const handleBulkCreate = async (payload) => {
        if (
            actionsDisabled ||
            actionLock.current
        ) return;

        if (
            payload.length === 0 ||
            payload.length > remainingCapacity
        ) {
            toast.error(
                `You can add a maximum of ${remainingCapacity} more specifications.`
            );

            return;
        }

        actionLock.current = true;

        try {
            await bulkCreateMutation.mutateAsync(
                payload
            );

            setModal(null);
        } catch {
            // Keep all entered rows for correction.
        } finally {
            actionLock.current = false;
        }
    };


    // ==========================================
    // DELETE SPECIFICATION
    // ==========================================

    const handleDelete = async () => {
        if (
            !selectedSpecification ||
            actionsDisabled ||
            actionLock.current
        ) return;

        actionLock.current = true;

        try {
            await deleteMutation.mutateAsync(
                selectedSpecification.id
            );

            setSelectedSpecification(null);
        } catch (error) {
            if (error.response?.status === 404) {
                setSelectedSpecification(null);
            }
        } finally {
            actionLock.current = false;
        }
    };


    // ==========================================
    // CLOSE MODAL
    // ==========================================

    const handleCloseModal = () => {
        if (
            !isFormSubmitting &&
            !actionLock.current
        ) {
            setModal(null);
        }
    };


    const modalTitles = {
        create: "Add Product Specification",
        edit: "Edit Product Specification",
        bulk: "Bulk Add Specifications"
    };

    const modalDescriptions = {
        create:
            "Add technical information about this product.",

        edit:
            "Update the selected product specification.",

        bulk:
            "Create multiple specifications in one request."
    };


    return (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

            {/* HEADER */}

            <div className="flex flex-wrap items-center justify-between gap-4 p-5">

                <div className="flex items-start gap-3">

                    <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                        <List size={22} />
                    </div>

                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            Product Specifications

                            {!isPending && !isError && (
                                <span className="ml-2 text-sm font-normal text-slate-500">
                                    ({specifications.length})
                                </span>
                            )}
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Manage technical product
                            information and display order.
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2">

                    <button
                        type="button"
                        title="Refresh specifications"
                        aria-label="Refresh specifications"
                        onClick={() => refetch()}
                        disabled={
                            isFetching ||
                            isUpdating
                        }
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
                        onClick={handleOpenBulk}
                        disabled={
                            actionsDisabled ||
                            hasReachedLimit
                        }
                        className="flex items-center gap-2 rounded-lg border border-blue-600 px-4 py-2.5 text-sm font-medium text-blue-600 hover:bg-blue-50 disabled:opacity-50"
                    >
                        <ListPlus size={18} />
                        Bulk Add
                    </button>

                    <button
                        type="button"
                        onClick={handleOpenCreate}
                        disabled={
                            actionsDisabled ||
                            hasReachedLimit
                        }
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        <Plus size={18} />
                        Add Specification
                    </button>
                </div>
            </div>


            {/* SPECIFICATION CAPACITY */}

            {!isPending && !isError && (
                <div className="space-y-3 px-5 pb-5">

                    <div className="flex flex-wrap justify-between gap-2 text-sm">

                        <span className="text-slate-600">
                            {specifications.length} of{" "}
                            {MAX_PRODUCT_SPECIFICATIONS} specifications used
                        </span>

                        <span className="font-medium text-slate-700">
                            {remainingCapacity} remaining
                        </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">

                        <div
                            className="h-full rounded-full bg-blue-600 transition-all"
                            style={{
                                width: `${
                                    Math.min(
                                        100,
                                        specifications.length /
                                        MAX_PRODUCT_SPECIFICATIONS *
                                        100
                                    )
                                }%`
                            }}
                        />
                    </div>

                    {hasReachedLimit && (
                        <p className="text-sm text-amber-600">
                            Maximum specification limit
                            reached. Delete an existing
                            specification to add another.
                        </p>
                    )}
                </div>
            )}


            {/* LOADING STATE */}

            {isPending ? (
                <SpecificationSkeleton />
            ) : isError ? (

                /* ERROR STATE */

                <div className="flex flex-col items-center border-t border-slate-200 px-6 py-12 text-center">

                    <AlertCircle
                        size={32}
                        className="mb-3 text-red-500"
                    />

                    <h3 className="font-semibold text-slate-900">
                        Unable to load specifications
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

            ) : (

                /* SPECIFICATION TABLE */

                <SpecificationTable
                    specifications={specifications}
                    onCreate={handleOpenCreate}
                    onEdit={handleOpenEdit}
                    onDelete={handleOpenDelete}
                    disabled={actionsDisabled}
                />
            )}


            {/* CREATE, EDIT AND BULK MODALS */}

            {modal && (
                <AdminModal
                    title={modalTitles[modal.type]}
                    description={
                        modalDescriptions[modal.type]
                    }
                    onClose={handleCloseModal}
                    isBusy={isFormSubmitting}
                >
                    {modal.type === "bulk" ? (
                        <BulkSpecificationForm
                            specifications={specifications}
                            onSubmit={handleBulkCreate}
                            onCancel={handleCloseModal}
                            isSubmitting={isFormSubmitting}
                        />
                    ) : (
                        <SpecificationForm
                            key={
                                modal.specification?.id ||
                                "create-specification"
                            }
                            specification={
                                modal.specification
                            }
                            specifications={specifications}
                            onSubmit={handleSaveSpecification}
                            onCancel={handleCloseModal}
                            isSubmitting={isFormSubmitting}
                        />
                    )}
                </AdminModal>
            )}


            {/* DELETE CONFIRMATION */}

            {selectedSpecification && (
                <ConfirmModal
                    title="Delete Product Specification"

                    message={`Are you sure you want to permanently delete "${selectedSpecification.name}"? This action cannot be undone.`}

                    confirmLabel="Delete Specification"

                    variant="danger"

                    onConfirm={handleDelete}

                    onCancel={() => {
                        if (
                            !isDeleting &&
                            !actionLock.current
                        ) {
                            setSelectedSpecification(null);
                        }
                    }}

                    isSubmitting={isDeleting}
                />
            )}
        </section>
    );
};

export default ProductSpecifications;