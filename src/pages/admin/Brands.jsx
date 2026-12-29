import { useState, useRef, useEffect } from "react";

import {
    Plus,
    Tag,
    CheckCircle2,
    CircleOff,
    RefreshCw,
    AlertCircle,
    SearchX,
    X,
    LoaderCircle,
} from "lucide-react";

import {
    useAdminBrands,
    useCreateBrand,
    useUpdateBrand,
    useDeactivateBrand,
    useIsBrandUpdating,
} from "../../hooks/admin/useAdminBrands";

import { getApiErrorMessage } from "../../utils/apiError";

import BrandForm from "../../components/admin/brands/BrandForm";
import BrandFilters from "../../components/admin/brands/BrandFilters";
import BrandTable from "../../components/admin/brands/BrandTable";
import BrandTableSkeleton from "../../components/admin/brands/BrandTableSkeleton";


// Temporary local modal
function BrandDialog({
    title,
    children,
    onClose,
    disabled,
}) {
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        dialog.showModal();

        return () => {
            dialog.close();
        };
    }, []);

    return (
        <dialog
            ref={dialogRef}
            onCancel={(event) => {
                event.preventDefault();

                if (!disabled) {
                    onClose();
                }
            }}
            className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl bg-white p-0 shadow-xl backdrop:bg-black/50"
        >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
                <h2 className="text-xl font-semibold text-slate-900">
                    {title}
                </h2>

                <button
                    type="button"
                    aria-label="Close dialog"
                    onClick={onClose}
                    disabled={disabled}
                    className="cursor-pointer rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                >
                    <X size={20} />
                </button>
            </div>

            <div className="p-6">
                {children}
            </div>
        </dialog>
    );
}


function Brands() {
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("all");

    const [showForm, setShowForm] = useState(false);
    const [editingBrand, setEditingBrand] = useState(null);

    const [confirmation, setConfirmation] = useState(null);

    const actionLock = useRef(false);

    // Queries
    const {
        data: brands = [],
        isPending,
        isFetching,
        isError,
        error,
        refetch,
    } = useAdminBrands();

    // Mutations
    const createMutation = useCreateBrand();
    const updateMutation = useUpdateBrand();
    const deactivateMutation = useDeactivateBrand();

    const isUpdating = useIsBrandUpdating();

    const isSaving =
        createMutation.isPending ||
        updateMutation.isPending;

    // Statistics
    const totalBrands = brands.length;

    const activeBrands = brands.filter(
        (brand) => brand.isActive
    ).length;

    const inactiveBrands = totalBrands - activeBrands;

    // Search and status filtering
    const searchTerm = search.trim().toLowerCase();

    const filteredBrands = brands.filter((brand) => {
        const matchesSearch =
            brand.name.toLowerCase().includes(searchTerm) ||
            brand.slug.toLowerCase().includes(searchTerm) ||
            (brand.description ?? "")
                .toLowerCase()
                .includes(searchTerm);

        const matchesStatus =
            status === "all" ||
            (status === "active" && brand.isActive) ||
            (status === "inactive" && !brand.isActive);

        return matchesSearch && matchesStatus;
    });

    // Open creation form
    function handleAddBrand() {
        setEditingBrand(null);
        setShowForm(true);
    }

    // Open editing form
    function handleEditBrand(brand) {
        setEditingBrand(brand);
        setShowForm(true);
    }

    // Close form
    function handleCloseForm() {
        if (actionLock.current || isSaving) return;

        setShowForm(false);
        setEditingBrand(null);
    }

    // Create or update brand
    async function handleSaveBrand(payload) {
        if (isUpdating || actionLock.current) return;

        actionLock.current = true;

        try {
            if (editingBrand) {
                await updateMutation.mutateAsync({
                    brandId: editingBrand.id,
                    brand: payload,
                });
            } else {
                await createMutation.mutateAsync(payload);
            }

            setShowForm(false);
            setEditingBrand(null);
        } catch {
            // Error notification is handled by the mutation hook
        } finally {
            actionLock.current = false;
        }
    }

    // Open deactivation confirmation
    function handleDeactivateBrand(brand) {
        setConfirmation({
            brand,
            action: "deactivate",
        });
    }

    // Open reactivation confirmation
    function handleActivateBrand(brand) {
        setConfirmation({
            brand,
            action: "activate",
        });
    }

    // Confirm status change
    async function handleConfirmStatus() {
        if (
            !confirmation ||
            isUpdating ||
            actionLock.current
        ) {
            return;
        }

        actionLock.current = true;

        const { brand, action } = confirmation;

        try {
            if (action === "deactivate") {
                await deactivateMutation.mutateAsync(
                    brand.id
                );
            } else {
                // Reactivation uses the update endpoint
                await updateMutation.mutateAsync({
                    brandId: brand.id,

                    brand: {
                        name: brand.name,
                        description: brand.description ?? null,
                        logoUrl: brand.logoUrl ?? null,
                        isActive: true,
                    },
                });
            }

            setConfirmation(null);
        } catch {
            // Error notification is handled by the mutation hook
        } finally {
            actionLock.current = false;
        }
    }

    // Reset filters
    function handleResetFilters() {
        setSearch("");
        setStatus("all");
    }

    const statistics = [
        {
            title: "Total Brands",
            value: totalBrands,
            icon: Tag,
            color: "bg-blue-50 text-blue-600",
        },
        {
            title: "Active Brands",
            value: activeBrands,
            icon: CheckCircle2,
            color: "bg-green-50 text-green-600",
        },
        {
            title: "Inactive Brands",
            value: inactiveBrands,
            icon: CircleOff,
            color: "bg-red-50 text-red-600",
        },
    ];

    return (
        <section className="space-y-6">

            {/* Page header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">
                        Brands
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Manage brands in your product catalogue.
                    </p>
                </div>

                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={() => refetch()}
                        disabled={isFetching || isUpdating}
                        className="cursor-pointer rounded-lg border border-slate-300 bg-white p-3 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                        aria-label="Refresh brands"
                    >
                        <RefreshCw
                            size={19}
                            className={
                                isFetching ? "animate-spin" : ""
                            }
                        />
                    </button>

                    <button
                        type="button"
                        onClick={handleAddBrand}
                        disabled={isUpdating}
                        className="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        <Plus size={19} />
                        Add Brand
                    </button>
                </div>
            </div>

            {/* Statistics */}
            <div className="grid gap-4 sm:grid-cols-3">
                {statistics.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.title}
                            className="rounded-xl border border-slate-200 bg-white p-5"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-slate-500">
                                    {stat.title}
                                </p>

                                <div className={`rounded-lg p-3 ${stat.color}`}>
                                    <Icon size={22} />
                                </div>
                            </div>

                            <p className="mt-3 text-3xl font-bold text-slate-900">
                                {isPending || isError
                                    ? "—"
                                    : stat.value}
                            </p>
                        </div>
                    );
                })}
            </div>

            {/* Brand listing */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">

                {/* Table header */}
                <div className="space-y-5 border-b border-slate-200 p-5">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            All Brands
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            View and manage your registered brands.
                        </p>
                    </div>

                    <BrandFilters
                        search={search}
                        status={status}
                        onSearchChange={setSearch}
                        onStatusChange={setStatus}
                        onReset={handleResetFilters}
                    />
                </div>

                {/* Loading state */}
                {isPending ? (
                    <BrandTableSkeleton />

                /* Error state */
                ) : isError ? (
                    <div className="flex flex-col items-center px-5 py-16 text-center">
                        <AlertCircle
                            size={40}
                            className="text-red-500"
                        />

                        <h3 className="mt-4 font-semibold text-slate-900">
                            Unable to load brands
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            {getApiErrorMessage(error)}
                        </p>

                        <button
                            type="button"
                            onClick={() => refetch()}
                            disabled={isFetching}
                            className="mt-5 cursor-pointer rounded-lg bg-blue-600 px-5 py-2.5 text-sm text-white disabled:opacity-50"
                        >
                            Try Again
                        </button>
                    </div>

                /* Empty state */
                ) : filteredBrands.length === 0 ? (
                    <div className="flex flex-col items-center px-5 py-16 text-center">
                        <SearchX
                            size={44}
                            className="text-slate-400"
                        />

                        <h3 className="mt-4 font-semibold text-slate-900">
                            {brands.length === 0
                                ? "No brands yet"
                                : "No matching brands"}
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            {brands.length === 0
                                ? "Create your first brand to get started."
                                : "Try changing your search or filters."}
                        </p>

                        <button
                            type="button"
                            onClick={
                                brands.length === 0
                                    ? handleAddBrand
                                    : handleResetFilters
                            }
                            disabled={isUpdating}
                            className="mt-5 cursor-pointer rounded-lg bg-blue-600 px-5 py-2.5 text-sm text-white disabled:opacity-50"
                        >
                            {brands.length === 0
                                ? "Add Brand"
                                : "Reset Filters"}
                        </button>
                    </div>

                /* Brand table */
                ) : (
                    <>
                        <BrandTable
                            brands={filteredBrands}
                            onEdit={handleEditBrand}
                            onDeactivate={handleDeactivateBrand}
                            onActivate={handleActivateBrand}
                            disabled={isUpdating || isFetching}
                        />

                        <div className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">
                            Showing {filteredBrands.length} of{" "}
                            {totalBrands} brands
                        </div>
                    </>
                )}
            </div>

            {/* Create and edit modal */}
            {showForm && (
                <BrandDialog
                    title={
                        editingBrand
                            ? "Edit Brand"
                            : "Add Brand"
                    }
                    onClose={handleCloseForm}
                    disabled={isSaving}
                >
                    <BrandForm
                        key={editingBrand?.id ?? "new-brand"}
                        brand={editingBrand}
                        onSubmit={handleSaveBrand}
                        onCancel={handleCloseForm}
                        isSubmitting={isSaving}
                    />
                </BrandDialog>
            )}

            {/* Status confirmation modal */}
            {confirmation && (
                <BrandDialog
                    title={
                        confirmation.action === "deactivate"
                            ? "Deactivate Brand"
                            : "Reactivate Brand"
                    }
                    onClose={() => {
                        if (!isUpdating && !actionLock.current) {
                            setConfirmation(null);
                        }
                    }}
                    disabled={isUpdating}
                >
                    <div className="space-y-5">
                        <p className="text-sm leading-6 text-slate-600">
                            Are you sure you want to{" "}
                            {confirmation.action === "deactivate"
                                ? "deactivate"
                                : "reactivate"}{" "}
                            <strong>
                                {confirmation.brand.name}
                            </strong>
                            ?
                        </p>

                        {confirmation.action === "deactivate" && (
                            <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
                                This brand and its associated products
                                may become unavailable to customers.
                                Existing records will not be deleted.
                            </div>
                        )}

                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() => setConfirmation(null)}
                                className="cursor-pointer rounded-lg border border-slate-300 px-5 py-2.5 text-sm disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={handleConfirmStatus}
                                disabled={isUpdating}
                                className={`flex cursor-pointer items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50 ${
                                    confirmation.action === "deactivate"
                                        ? "bg-red-600 hover:bg-red-700"
                                        : "bg-green-600 hover:bg-green-700"
                                }`}
                            >
                                {isUpdating && (
                                    <LoaderCircle
                                        size={17}
                                        className="animate-spin"
                                    />
                                )}

                                {isUpdating
                                    ? "Please wait..."
                                    : confirmation.action === "deactivate"
                                        ? "Deactivate"
                                        : "Reactivate"}
                            </button>
                        </div>
                    </div>
                </BrandDialog>
            )}
        </section>
    );
}

export default Brands;