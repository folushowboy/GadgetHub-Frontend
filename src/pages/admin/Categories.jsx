import {
    useState,
    useRef,
} from "react";

import {
    Plus,
    Layers,
    CheckCircle2,
    CircleMinus,
    RefreshCw,
    AlertCircle,
} from "lucide-react";

import {
    useAdminCategories,
    useCreateCategory,
    useUpdateCategory,
    useDeactivateCategory,
    useIsCategoryUpdating,
} from "../../hooks/admin/useAdminCategories";

import {
    getApiErrorMessage,
} from "../../utils/apiError";

import AdminPageHeader from "../../components/admin/common/AdminPageHeader";

import AdminModal from "../../components/admin/common/AdminModal";

import ConfirmModal from "../../components/admin/common/ConfirmModal";

import StatCard from "../../components/admin/dashboard/StatCard";

import CategoryForm from "../../components/admin/categories/CategoryForm";

import CategoryFilters from "../../components/admin/categories/CategoryFilters";

import CategoryTable from "../../components/admin/categories/CategoryTable";

import CategoryTableSkeleton from "../../components/admin/categories/CategoryTableSkeleton";


function Categories() {

    // ==========================================
    // LOCAL STATE
    // ==========================================

    const [search, setSearch] = useState("");

    const [status, setStatus] = useState("all");

    const [formModal, setFormModal] =
        useState(null);

    const [confirmation, setConfirmation] =
        useState(null);

    const actionLock = useRef(false);


    // ==========================================
    // QUERIES AND MUTATIONS
    // ==========================================

    const categoriesQuery = useAdminCategories();

    const createMutation = useCreateCategory();

    const updateMutation = useUpdateCategory();

    const deactivateMutation =
        useDeactivateCategory();

    const isCategoryUpdating =
        useIsCategoryUpdating();

    const categories = categoriesQuery.data ?? [];

    const isSaving =
        createMutation.isPending ||
        updateMutation.isPending;

    const isConfirming =
        deactivateMutation.isPending ||
        updateMutation.isPending;

    const isBusy =
        isCategoryUpdating ||
        isSaving ||
        isConfirming;


    // ==========================================
    // CATEGORY STATISTICS
    // ==========================================

    const totalCategories = categories.length;

    const activeCategories = categories.filter(
        (category) => category.isActive
    ).length;

    const inactiveCategories =
        totalCategories - activeCategories;

    const hasStatistics =
        categoriesQuery.isSuccess ||
        Boolean(categoriesQuery.data);


    // ==========================================
    // SEARCH AND FILTERING
    // ==========================================

    const normalizedSearch =
        search.trim().toLowerCase();

    const hasFilters =
        Boolean(normalizedSearch) ||
        status !== "all";

    const filteredCategories = categories.filter(
        (category) => {

            const matchesSearch =
                !normalizedSearch ||
                category.name
                    .toLowerCase()
                    .includes(normalizedSearch) ||
                category.slug
                    .toLowerCase()
                    .includes(normalizedSearch) ||
                (category.description ?? "")
                    .toLowerCase()
                    .includes(normalizedSearch);

            const matchesStatus =
                status === "all" ||
                (
                    status === "active" &&
                    category.isActive
                ) ||
                (
                    status === "inactive" &&
                    !category.isActive
                );

            return matchesSearch && matchesStatus;
        }
    );

    function handleResetFilters() {
        setSearch("");

        setStatus("all");
    }


    // ==========================================
    // OPEN AND CLOSE FORM MODAL
    // ==========================================

    function handleCreate() {
        if (isBusy) return;

        setFormModal({
            mode: "create",
            category: null,
        });
    }

    function handleEdit(category) {
        if (isBusy) return;

        setFormModal({
            mode: "edit",
            category,
        });
    }

    function handleCloseForm() {
        if (!isBusy && !actionLock.current) {
            setFormModal(null);
        }
    }


    // ==========================================
    // CREATE OR UPDATE CATEGORY
    // ==========================================

    async function handleSaveCategory(payload) {
        if (
            !formModal ||
            isBusy ||
            actionLock.current
        ) {
            return;
        }

        actionLock.current = true;

        try {
            if (formModal.mode === "edit") {
                await updateMutation.mutateAsync({
                    categoryId: formModal.category.id,
                    category: payload,
                });
            } else {
                await createMutation.mutateAsync(
                    payload
                );
            }

            setFormModal(null);

        } catch {
            // The mutation hook displays the API error.
            // Keep the form open so the admin can correct it.
        } finally {
            actionLock.current = false;
        }
    }


    // ==========================================
    // DEACTIVATION AND REACTIVATION
    // ==========================================

    function handleDeactivate(category) {
        if (isBusy) return;

        setConfirmation({
            action: "deactivate",
            category,
        });
    }

    function handleReactivate(category) {
        if (isBusy) return;

        setConfirmation({
            action: "reactivate",
            category,
        });
    }

    function handleCloseConfirmation() {
        if (!isBusy && !actionLock.current) {
            setConfirmation(null);
        }
    }

    async function handleConfirmAction() {
        if (
            !confirmation ||
            isBusy ||
            actionLock.current
        ) {
            return;
        }

        actionLock.current = true;

        try {
            const { action, category } = confirmation;

            if (action === "deactivate") {
                await deactivateMutation.mutateAsync(
                    category.id
                );
            } else {
                await reactivateMutation.mutateAsync(
                    category.id
                );
            }

            setConfirmation(null);

        } catch {
            // Errors are handled by the mutation hooks.
        } finally {
            actionLock.current = false;
        }
    }


    // ==========================================
    // PAGE CONTENT
    // ==========================================

    return (
        <section>

            {/* Page Header */}
            <AdminPageHeader
                title="Categories"
                description="Create, organize and manage your product categories."
            >

                <button
                    type="button"
                    onClick={() => categoriesQuery.refetch()}
                    disabled={
                        categoriesQuery.isFetching ||
                        isBusy
                    }
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                    <RefreshCw
                        size={17}
                        className={
                            categoriesQuery.isFetching
                                ? "animate-spin"
                                : ""
                        }
                    />

                    Refresh
                </button>

                <button
                    type="button"
                    onClick={handleCreate}
                    disabled={isBusy}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    <Plus size={19} />

                    Add Category
                </button>
            </AdminPageHeader>


            {/* Category Statistics */}
            <div className="grid gap-4 sm:grid-cols-3">

                <StatCard
                    title="Total Categories"
                    value={
                        hasStatistics
                            ? totalCategories
                            : null
                    }
                    icon={Layers}
                    color="blue"
                    description="All product categories"
                    isLoading={categoriesQuery.isPending}
                />

                <StatCard
                    title="Active Categories"
                    value={
                        hasStatistics
                            ? activeCategories
                            : null
                    }
                    icon={CheckCircle2}
                    color="green"
                    description="Visible in the storefront"
                    isLoading={categoriesQuery.isPending}
                />

                <StatCard
                    title="Inactive Categories"
                    value={
                        hasStatistics
                            ? inactiveCategories
                            : null
                    }
                    icon={CircleMinus}
                    color="red"
                    description="Hidden from customers"
                    isLoading={categoriesQuery.isPending}
                />
            </div>


            {/* Category Management Table */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">

                <CategoryFilters
                    search={search}
                    status={status}
                    onSearchChange={setSearch}
                    onStatusChange={setStatus}
                    onReset={handleResetFilters}
                />

                {categoriesQuery.isPending ? (

                    <CategoryTableSkeleton />

                ) : categoriesQuery.isError &&
                    !categoriesQuery.data ? (

                    <div className="flex flex-col items-center px-6 py-16 text-center">

                        <AlertCircle
                            size={40}
                            className="text-red-500"
                        />

                        <h3 className="mt-4 font-semibold text-slate-900">
                            Unable to load categories
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            {getApiErrorMessage(
                                categoriesQuery.error,
                                "Could not retrieve categories."
                            )}
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                categoriesQuery.refetch()
                            }
                            disabled={
                                categoriesQuery.isFetching
                            }
                            className="mt-5 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            Try Again
                        </button>
                    </div>

                ) : (

                    <>
                        {categoriesQuery.isError && (
                            <p className="bg-amber-50 px-5 py-3 text-sm text-amber-700">
                                Unable to refresh categories.
                                Showing previously loaded data.
                            </p>
                        )}

                        <CategoryTable
                            categories={filteredCategories}
                            onEdit={handleEdit}
                            onDeactivate={handleDeactivate}
                            onReactivate={handleReactivate}
                            disabled={
                                isBusy ||
                                categoriesQuery.isFetching ||
                                categoriesQuery.isError
                            }
                            hasFilters={hasFilters}
                            onReset={handleResetFilters}
                            onCreate={handleCreate}
                        />

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">

                            <p className="text-sm text-slate-500">
                                Showing{" "}
                                {filteredCategories.length}
                                {" "}of{" "}
                                {totalCategories}
                                {" "}categories
                            </p>

                            {categoriesQuery.isFetching && (
                                <span className="text-xs text-slate-500">
                                    Updating...
                                </span>
                            )}
                        </div>
                    </>
                )}
            </div>


            {/* Create and Edit Modal */}
            {formModal && (
                <AdminModal
                    title={
                        formModal.mode === "edit"
                            ? "Edit Category"
                            : "Add Category"
                    }
                    description={
                        formModal.mode === "edit"
                            ? "Update your category information."
                            : "Create a new product category."
                    }
                    onClose={handleCloseForm}
                    isBusy={isSaving}
                >
                    <CategoryForm
                        key={
                            formModal.category?.id ||
                            "create"
                        }
                        category={formModal.category}
                        onSubmit={handleSaveCategory}
                        onCancel={handleCloseForm}
                        isSubmitting={isSaving}
                    />
                </AdminModal>
            )}


            {/* Confirmation Modal */}
            {confirmation && (
                <ConfirmModal
                    title={
                        confirmation.action === "deactivate"
                            ? "Deactivate Category"
                            : "Reactivate Category"
                    }

                    message={
                        confirmation.action === "deactivate"
                            ? `Are you sure you want to deactivate "${confirmation.category.name}"? Products under this category may become unavailable to customers. You can reactivate the category later.`
                            : `Are you sure you want to reactivate "${confirmation.category.name}"? This will make the category active again.`
                    }

                    confirmLabel={
                        confirmation.action === "deactivate"
                            ? "Deactivate"
                            : "Reactivate"
                    }

                    variant={
                        confirmation.action === "deactivate"
                            ? "danger"
                            : "primary"
                    }

                    onConfirm={handleConfirmAction}

                    onCancel={handleCloseConfirmation}

                    isSubmitting={isConfirming}
                />
            )}
        </section>
    );
}

export default Categories;