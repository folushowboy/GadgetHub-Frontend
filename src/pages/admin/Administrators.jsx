
import { useState } from "react";

import {
    Search,
    Users,
    Plus,
    Eye,
    Trash2,
    ChevronLeft,
    ChevronRight,
    X,
    LoaderCircle,
    ShieldCheck,
    Mail,
    Phone,
    AlertCircle,
    RefreshCw,
} from "lucide-react";

import {
    useAdminAdministrators,
    useAdminAdministratorDetails,
    useCreateAdminAdministrator,
    useDeleteAdminAdministrator,
} from "../../hooks/admin/useAdminAdministrators";

const PAGE_SIZE = 10;

const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString();
};

const StatusBadge = ({ active, children }) => (
    <span
        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
            active
                ? "bg-green-100 text-green-700"
                : "bg-gray-100 text-gray-600"
        }`}
    >
        {children}
    </span>
);

const DetailRow = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-3 py-3 border-b border-gray-100 last:border-0">
        <div className="mt-0.5 text-gray-400">
            <Icon size={17} />
        </div>

        <div className="min-w-0">
            <p className="text-xs text-gray-500">{label}</p>

            <p className="text-sm font-medium text-gray-800 break-words">
                {value || "Not provided"}
            </p>
        </div>
    </div>
);

const Modal = ({
    title,
    onClose,
    children,
    width = "max-w-lg",
}) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div
            className={`w-full ${width} max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-xl`}
        >
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                <h2 className="text-lg font-semibold text-gray-900">
                    {title}
                </h2>

                <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                >
                    <X size={20} />
                </button>
            </div>

            <div className="p-6">
                {children}
            </div>
        </div>
    </div>
);

const Administrators = () => {
    const [search, setSearch] = useState("");
    const [pageNumber, setPageNumber] = useState(1);

    const [selectedAdminId, setSelectedAdminId] = useState(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [adminToDelete, setAdminToDelete] = useState(null);

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phoneNumber: "",
        password: "",
    });

    const {
        data,
        isLoading,
        isError,
        error,
        refetch,
        isFetching,
    } = useAdminAdministrators({
        search,
        pageNumber,
        pageSize: PAGE_SIZE,
    });

    const {
        data: selectedAdmin,
        isLoading: isLoadingDetails,
        isError: isDetailsError,
        refetch: refetchDetails,
    } = useAdminAdministratorDetails(selectedAdminId);

    const createAdmin = useCreateAdminAdministrator();
    const deleteAdmin = useDeleteAdminAdministrator();

    const administrators = data?.items || [];

    const totalCount = data?.totalCount || 0;
    const totalPages = data?.totalPages || 0;

    const handleSearch = (value) => {
        setSearch(value);
        setPageNumber(1);
    };

    const handleFormChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleCreateAdministrator = async (event) => {
        event.preventDefault();

        try {
            await createAdmin.mutateAsync(formData);

            setShowCreateModal(false);

            setFormData({
                firstName: "",
                lastName: "",
                email: "",
                phoneNumber: "",
                password: "",
            });

            setPageNumber(1);
            setSearch("");
        } catch {
            // The mutation hook displays the error message.
        }
    };

    const handleDeleteAdministrator = (admin) => {
        setAdminToDelete(admin);
    };

    const confirmDeleteAdministrator = () => {
        if (!adminToDelete) return;

        deleteAdmin.mutate(adminToDelete.id, {
            onSuccess: () => {
                setAdminToDelete(null);
            },
        });
    };

    const closeDeleteModal = () => {
        if (deleteAdmin.isPending) return;

        setAdminToDelete(null);
    };

    const closeDetails = () => {
        setSelectedAdminId(null);
    };

    return (
        <div className="space-y-6">

            {/* Page heading */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <ShieldCheck
                            size={23}
                            className="text-primary-600"
                        />

                        <h1 className="text-2xl font-bold text-gray-900">
                            Administrators
                        </h1>
                    </div>

                    <p className="mt-1 text-sm text-gray-500">
                        Manage administrator accounts and access.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setShowCreateModal(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary-700"
                >
                    <Plus size={18} />
                    Add Administrator
                </button>
            </div>

            {/* Summary */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                        <Users size={24} />
                    </div>

                    <div>
                        <p className="text-sm text-gray-500">
                            Total Administrators
                        </p>

                        <p className="text-2xl font-bold text-gray-900">
                            {totalCount}
                        </p>
                    </div>
                </div>
            </div>

            {/* Search */}
            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="relative max-w-md">
                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                        type="text"
                        value={search}
                        onChange={(event) =>
                            handleSearch(event.target.value)
                        }
                        placeholder="Search name, email or phone..."
                        className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                    />
                </div>
            </div>

            {/* Administrators table */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                    <div>
                        <h2 className="font-semibold text-gray-900">
                            Administrator Accounts
                        </h2>

                        <p className="mt-1 text-xs text-gray-500">
                            Manage all registered administrators.
                        </p>
                    </div>

                    {isFetching && !isLoading && (
                        <LoaderCircle
                            size={18}
                            className="animate-spin text-gray-400"
                        />
                    )}
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center gap-3 py-16 text-sm text-gray-500">
                        <LoaderCircle
                            size={20}
                            className="animate-spin"
                        />
                        Loading administrators...
                    </div>
                ) : isError ? (
                    <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                        <AlertCircle
                            size={32}
                            className="text-red-500"
                        />

                        <p className="mt-3 font-medium text-gray-800">
                            Unable to load administrators
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                            {error?.response?.data?.message ||
                                error?.message ||
                                "Please try again."}
                        </p>

                        <button
                            type="button"
                            onClick={() => refetch()}
                            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            <RefreshCw size={15} />
                            Try Again
                        </button>
                    </div>
                ) : administrators.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                        <Users
                            size={34}
                            className="text-gray-300"
                        />

                        <p className="mt-3 font-medium text-gray-800">
                            No administrators found
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                            {search
                                ? "Try another search term."
                                : "Create your first administrator account."}
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[750px] text-left">
                                <thead className="bg-gray-50">
                                    <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        <th className="px-5 py-3">
                                            Administrator
                                        </th>

                                        <th className="px-5 py-3">
                                            Phone
                                        </th>

                                        <th className="px-5 py-3">
                                            Email Status
                                        </th>

                                        <th className="px-5 py-3">
                                            Account Status
                                        </th>

                                        <th className="px-5 py-3 text-right">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {administrators.map((admin) => (
                                        <tr
                                            key={admin.id}
                                            className="transition hover:bg-gray-50"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700">
                                                        {admin.firstName?.[0]}
                                                        {admin.lastName?.[0]}
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="font-medium text-gray-900">
                                                            {admin.firstName}{" "}
                                                            {admin.lastName}
                                                        </p>

                                                        <p className="text-xs text-gray-500">
                                                            {admin.email}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 text-sm text-gray-600">
                                                {admin.phoneNumber || "—"}
                                            </td>

                                            <td className="px-5 py-4">
                                                <StatusBadge
                                                    active={admin.emailConfirmed}
                                                >
                                                    {admin.emailConfirmed
                                                        ? "Verified"
                                                        : "Unverified"}
                                                </StatusBadge>
                                            </td>

                                            <td className="px-5 py-4">
                                                <StatusBadge
                                                    active={!admin.isLockedOut}
                                                >
                                                    {admin.isLockedOut
                                                        ? "Locked"
                                                        : "Active"}
                                                </StatusBadge>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setSelectedAdminId(
                                                                admin.id
                                                            )
                                                        }
                                                        title="View administrator"
                                                        className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                                                    >
                                                        <Eye size={17} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDeleteAdministrator(
                                                                admin
                                                            )
                                                        }
                                                        disabled={
                                                            deleteAdmin.isPending
                                                        }
                                                        title="Delete administrator"
                                                        className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-gray-500">
                                Showing{" "}
                                {totalCount === 0
                                    ? 0
                                    : (pageNumber - 1) * PAGE_SIZE + 1}
                                {" "}to{" "}
                                {Math.min(
                                    pageNumber * PAGE_SIZE,
                                    totalCount
                                )}
                                {" "}of {totalCount} administrators
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setPageNumber((previous) =>
                                            Math.max(1, previous - 1)
                                        )
                                    }
                                    disabled={pageNumber <= 1}
                                    className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ChevronLeft size={18} />
                                </button>

                                <span className="text-sm text-gray-600">
                                    Page {pageNumber} of{" "}
                                    {Math.max(totalPages, 1)}
                                </span>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setPageNumber((previous) =>
                                            Math.min(
                                                totalPages,
                                                previous + 1
                                            )
                                        )
                                    }
                                    disabled={
                                        pageNumber >= totalPages ||
                                        totalPages === 0
                                    }
                                    className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Create administrator modal */}
            {showCreateModal && (
                <Modal
                    title="Create Administrator"
                    onClose={() => setShowCreateModal(false)}
                >
                    <form
                        onSubmit={handleCreateAdministrator}
                        className="space-y-4"
                    >
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                    First Name
                                </label>

                                <input
                                    type="text"
                                    name="firstName"
                                    value={formData.firstName}
                                    onChange={handleFormChange}
                                    required
                                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                                    placeholder="First name"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                    Last Name
                                </label>

                                <input
                                    type="text"
                                    name="lastName"
                                    value={formData.lastName}
                                    onChange={handleFormChange}
                                    required
                                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                                    placeholder="Last name"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                Email Address
                            </label>

                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleFormChange}
                                required
                                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                                placeholder="admin@example.com"
                            />
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                Phone Number
                            </label>

                            <input
                                type="tel"
                                name="phoneNumber"
                                value={formData.phoneNumber}
                                onChange={handleFormChange}
                                required
                                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                                placeholder="08012345678"
                            />
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                Temporary Password
                            </label>

                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleFormChange}
                                required
                                minLength={6}
                                autoComplete="new-password"
                                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                                placeholder="Enter a password"
                            />

                            <p className="mt-1 text-xs text-gray-500">
                                The password must satisfy your ASP.NET Identity password requirements.
                            </p>
                        </div>

                        <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={() =>
                                    setShowCreateModal(false)
                                }
                                className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={createAdmin.isPending}
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {createAdmin.isPending && (
                                    <LoaderCircle
                                        size={17}
                                        className="animate-spin"
                                    />
                                )}

                                Create Administrator
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {/* Administrator details modal */}
            {selectedAdminId && (
                <Modal
                    title="Administrator Details"
                    onClose={closeDetails}
                >
                    {isLoadingDetails ? (
                        <div className="flex items-center justify-center gap-3 py-10 text-sm text-gray-500">
                            <LoaderCircle
                                size={20}
                                className="animate-spin"
                            />
                            Loading administrator details...
                        </div>
                    ) : isDetailsError || !selectedAdmin ? (
                        <div className="py-8 text-center">
                            <AlertCircle
                                size={30}
                                className="mx-auto text-red-500"
                            />

                            <p className="mt-3 text-sm text-gray-600">
                                Unable to load administrator details.
                            </p>

                            <button
                                type="button"
                                onClick={() => refetchDetails()}
                                className="mt-4 rounded-lg border border-gray-200 px-4 py-2 text-sm hover:bg-gray-50"
                            >
                                Try Again
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="mb-5 flex items-center gap-4">
                                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-lg font-bold text-blue-700">
                                    {selectedAdmin.firstName?.[0]}
                                    {selectedAdmin.lastName?.[0]}
                                </div>

                                <div>
                                    <h3 className="font-semibold text-gray-900">
                                        {selectedAdmin.firstName}{" "}
                                        {selectedAdmin.lastName}
                                    </h3>

                                    <p className="text-sm text-gray-500">
                                        Administrator
                                    </p>
                                </div>
                            </div>

                            <div className="divide-y divide-gray-100">
                                <DetailRow
                                    icon={Mail}
                                    label="Email Address"
                                    value={selectedAdmin.email}
                                />

                                <DetailRow
                                    icon={Phone}
                                    label="Phone Number"
                                    value={selectedAdmin.phoneNumber}
                                />

                                <DetailRow
                                    icon={ShieldCheck}
                                    label="Email Verification"
                                    value={
                                        selectedAdmin.emailConfirmed
                                            ? "Verified"
                                            : "Not verified"
                                    }
                                />

                                <DetailRow
                                    icon={ShieldCheck}
                                    label="Account Status"
                                    value={
                                        selectedAdmin.isLockedOut
                                            ? "Locked"
                                            : "Active"
                                    }
                                />

                                <DetailRow
                                    icon={ShieldCheck}
                                    label="Lockout Enabled"
                                    value={
                                        selectedAdmin.lockoutEnabled
                                            ? "Yes"
                                            : "No"
                                    }
                                />

                                <DetailRow
                                    icon={ShieldCheck}
                                    label="Lockout Until"
                                    value={
                                        selectedAdmin.lockoutEnd
                                            ? formatDate(
                                                selectedAdmin.lockoutEnd
                                            )
                                            : "Not locked"
                                    }
                                />
                            </div>

                            <div className="mt-5 flex justify-end">
                                <button
                                    type="button"
                                    onClick={closeDetails}
                                    className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                >
                                    Close
                                </button>
                            </div>
                        </>
                    )}
                </Modal>
            )}

            {/* Custom delete confirmation modal */}
            {adminToDelete && (
                <Modal
                    title="Delete Administrator"
                    onClose={closeDeleteModal}
                >
                    <div className="text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
                            <Trash2 size={26} />
                        </div>

                        <h3 className="mt-4 text-lg font-semibold text-gray-900">
                            Are you sure?
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            You are about to delete{" "}
                            <span className="font-semibold text-gray-900">
                                {adminToDelete.firstName}{" "}
                                {adminToDelete.lastName}
                            </span>
                            {" "}({adminToDelete.email}).
                        </p>

                        <p className="mt-2 text-sm text-red-600">
                            This action cannot be undone.
                        </p>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            disabled={deleteAdmin.isPending}
                            onClick={closeDeleteModal}
                            className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            disabled={deleteAdmin.isPending}
                            onClick={confirmDeleteAdministrator}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {deleteAdmin.isPending && (
                                <LoaderCircle
                                    size={16}
                                    className="animate-spin"
                                />
                            )}

                            Delete Administrator
                        </button>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default Administrators;
