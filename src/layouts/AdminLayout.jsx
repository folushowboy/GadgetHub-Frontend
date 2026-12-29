import { useState, useCallback } from "react";
import { Outlet, useNavigate } from "react-router-dom";

import toast from "react-hot-toast";

import { useAuth } from "../hooks/useAuth";

import AdminSidebar from "../components/admin/layout/AdminSidebar";
import AdminHeader from "../components/admin/layout/AdminHeader";
import AdminMobileSidebar from "../components/admin/layout/AdminMobileSidebar";

function AdminLayout() {
    const { user, logout } = useAuth();

    const navigate = useNavigate();

    const [isMobileSidebarOpen, setIsMobileSidebarOpen] =
        useState(false);

    const closeMobileSidebar = useCallback(() => {
        setIsMobileSidebarOpen(false);
    }, []);

    function openMobileSidebar() {
        setIsMobileSidebarOpen(true);
    }

    function handleLogout() {
        closeMobileSidebar();

        logout();

        toast.success("Signed out successfully.");

        navigate("/admin/login", {
            replace: true,
        });
    }

    return (
        <div className="min-h-screen bg-slate-100">

            {/* Desktop Sidebar */}
            <div className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
                <AdminSidebar
                    onLogout={handleLogout}
                />
            </div>

            {/* Mobile Sidebar */}
            <AdminMobileSidebar
                isOpen={isMobileSidebarOpen}
                onClose={closeMobileSidebar}
                onLogout={handleLogout}
            />

            {/* Main Admin Workspace */}
            <div className="min-h-screen min-w-0 lg:ml-64">

                {/* Header */}
                <AdminHeader
                    user={user}
                    onOpenSidebar={openMobileSidebar}
                />

                {/* Page Content */}
                <main className="min-w-0 p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </main>

            </div>
        </div>
    );
}

export default AdminLayout;