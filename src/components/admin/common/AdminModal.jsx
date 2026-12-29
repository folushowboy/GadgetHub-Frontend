import {
    useEffect,
    useRef,
    useId,
} from "react";

import { X } from "lucide-react";

function AdminModal({
    title,
    description,
    children,
    onClose,
    isBusy = false,
}) {
    const dialogRef = useRef(null);

    const titleId = useId();

    useEffect(() => {
        const dialog = dialogRef.current;

        if (dialog && !dialog.open) {
            dialog.showModal();
        }

        return () => {
            if (dialog?.open) {
                dialog.close();
            }
        };
    }, []);

    function handleClose() {
        if (!isBusy) {
            onClose();
        }
    }

    function handleCancel(event) {
        event.preventDefault();

        handleClose();
    }

    function handleBackdropClick(event) {
        if (event.target === event.currentTarget) {
            handleClose();
        }
    }

    return (
        <dialog
            ref={dialogRef}
            onCancel={handleCancel}
            onClick={handleBackdropClick}
            aria-labelledby={titleId}
            className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border-0 bg-white p-0 shadow-2xl backdrop:bg-black/50"
        >
            <div>

                {/* Modal Header */}
                <div className="flex items-start justify-between gap-4 border-b border-slate-200 p-5 sm:p-6">

                    <div>
                        <h2
                            id={titleId}
                            className="text-xl font-bold text-slate-900"
                        >
                            {title}
                        </h2>

                        {description && (
                            <p className="mt-2 text-sm text-slate-500">
                                {description}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={isBusy}
                        aria-label="Close modal"
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                    >
                        <X size={21} />
                    </button>
                </div>

                {/* Modal Content */}
                <div className="p-5 sm:p-6">
                    {children}
                </div>
            </div>
        </dialog>
    );
}

export default AdminModal;