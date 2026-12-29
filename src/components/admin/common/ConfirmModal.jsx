import {
    AlertTriangle,
    LoaderCircle,
} from "lucide-react";

import AdminModal from "./AdminModal";

function ConfirmModal({
    title,
    message,
    confirmLabel = "Confirm",
    onConfirm,
    onCancel,
    isSubmitting = false,
    variant = "danger",
}) {
    const isDanger = variant === "danger";

    return (
        <AdminModal
            title={title}
            onClose={onCancel}
            isBusy={isSubmitting}
        >
            <div className="flex items-start gap-4">

                <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
                        isDanger
                            ? "bg-red-50 text-red-600"
                            : "bg-blue-50 text-blue-600"
                    }`}
                >
                    <AlertTriangle size={25} />
                </div>

                <p className="text-sm leading-6 text-slate-600">
                    {message}
                </p>
            </div>

            <div className="mt-7 flex justify-end gap-3">

                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isSubmitting}
                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                    Cancel
                </button>

                <button
                    type="button"
                    onClick={onConfirm}
                    disabled={isSubmitting}
                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50 ${
                        isDanger
                            ? "bg-red-600 hover:bg-red-700"
                            : "bg-blue-600 hover:bg-blue-700"
                    }`}
                >
                    {isSubmitting && (
                        <LoaderCircle
                            size={17}
                            className="animate-spin"
                        />
                    )}

                    {isSubmitting
                        ? "Please wait..."
                        : confirmLabel}
                </button>
            </div>
        </AdminModal>
    );
}

export default ConfirmModal;