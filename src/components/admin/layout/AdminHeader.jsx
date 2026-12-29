import { useLocation } from "react-router-dom";

import {
    Menu,
    UserRound,
} from "lucide-react";

import {
    ADMIN_NAVIGATION,
} from "../../../config/adminNavigation";

function AdminHeader({
    user,
    onOpenSidebar,
}) {
    const { pathname } = useLocation();

    const navigationItems =
        ADMIN_NAVIGATION.flatMap(
            (group) => group.items
        );

    const activeItem = navigationItems.find(
        (item) =>
            item.end
                ? pathname === item.path
                : pathname === item.path ||
                  pathname.startsWith(`${item.path}/`)
    );

    const pageTitle =
        activeItem?.label || "Admin Panel";

    const initials = user?.fullName
        ?.trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((name) => name.charAt(0).toUpperCase())
        .join("");

    return (
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-4 sm:px-6">

            {/* Page Title */}
            <div className="flex min-w-0 items-center gap-3">

                <button
                    type="button"
                    onClick={onOpenSidebar}
                    aria-label="Open admin navigation"
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
                >
                    <Menu size={22} />
                </button>

                <div className="min-w-0">
                    <p className="hidden text-xs text-slate-500 sm:block">
                        Admin workspace
                    </p>

                    <p className="truncate text-lg font-bold text-slate-900">
                        {pageTitle}
                    </p>
                </div>
            </div>

            {/* Administrator Information */}
            <div className="flex shrink-0 items-center gap-3">

                <div className="hidden text-right sm:block">
                    <p className="max-w-48 truncate text-sm font-semibold text-slate-900">
                        {user?.fullName || "Admin"}
                    </p>

                    <p className="text-xs text-slate-500">
                        Administrator
                    </p>
                </div>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                    {initials || <UserRound size={20} />}
                </div>
            </div>
        </header>
    );
}

export default AdminHeader;