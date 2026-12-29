import { useEffect, useRef } from "react";

import AdminSidebar from "./AdminSidebar";

function AdminMobileSidebar({
    isOpen,
    onClose,
    onLogout,
}) {
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) return;

        if (isOpen && !dialog.open) {
            dialog.showModal();
        }

        if (!isOpen && dialog.open) {
            dialog.close();
        }
    }, [isOpen]);

    useEffect(() => {
        const mediaQuery = window.matchMedia(
            "(min-width: 1024px)"
        );

        function handleResize(event) {
            if (event.matches) {
                onClose();
            }
        }

        mediaQuery.addEventListener(
            "change",
            handleResize
        );

        return () => {
            mediaQuery.removeEventListener(
                "change",
                handleResize
            );
        };
    }, [onClose]);

    function handleCancel(event) {
        event.preventDefault();

        onClose();
    }

    function handleBackdropClick(event) {
        if (event.target === event.currentTarget) {
            onClose();
        }
    }

    return (
        <dialog
            ref={dialogRef}
            onCancel={handleCancel}
            onClick={handleBackdropClick}
            aria-label="Admin mobile navigation"
            className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none border-0 bg-transparent p-0 backdrop:bg-black/50"
        >
            <div className="h-full w-64 shadow-xl">
                <AdminSidebar
                    isMobile
                    onClose={onClose}
                    onNavigate={onClose}
                    onLogout={onLogout}
                />
            </div>
        </dialog>
    );
}

export default AdminMobileSidebar;