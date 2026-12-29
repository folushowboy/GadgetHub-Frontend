import { Link, NavLink } from "react-router-dom";

import {
    LogOut,
    Store,
    X,
} from "lucide-react";

import Logo from "../../common/Logo";

import {
    ADMIN_NAVIGATION,
} from "../../../config/adminNavigation";

function navLinkClass({ isActive }) {
    return `
        flex items-center gap-3 rounded-lg px-3 py-3
        text-sm font-medium transition-colors
        ${
            isActive
                ? "bg-blue-600 text-white"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
        }
    `;
}

function AdminSidebar({
    onLogout,
    onNavigate,
    onClose,
    isMobile = false,
}) {
    return (
        <aside className="flex h-full w-64 flex-col bg-slate-900 text-white">

            {/* Logo */}
            <div className="flex items-start justify-between border-b border-slate-800 p-5">
                <div>
                    <div className="inline-flex overflow-hidden rounded-lg bg-white p-1">
                        <Logo to="/admin" />
                    </div>

                    <p className="mt-3 text-xs font-medium uppercase tracking-wider text-slate-400">
                        Administration
                    </p>
                </div>

                {isMobile && (
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close navigation"
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                    >
                        <X size={22} />
                    </button>
                )}
            </div>

            {/* Navigation */}
            <nav
                aria-label="Admin navigation"
                className="flex-1 space-y-6 overflow-y-auto px-4 py-6"
            >
                {ADMIN_NAVIGATION.map((group) => (
                    <div key={group.title}>

                        <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            {group.title}
                        </p>

                        <div className="space-y-1">
                            {group.items.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <NavLink
                                        key={item.path}
                                        to={item.path}
                                        end={item.end}
                                        onClick={onNavigate}
                                        className={navLinkClass}
                                    >
                                        <Icon
                                            size={19}
                                            className="shrink-0"
                                        />

                                        <span>
                                            {item.label}
                                        </span>
                                    </NavLink>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            {/* Sidebar Footer */}
            <div className="space-y-2 border-t border-slate-800 p-4">

                <Link
                    to="/"
                    onClick={onNavigate}
                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
                >
                    <Store size={19} />
                    View Store
                </Link>

                <button
                    type="button"
                    onClick={onLogout}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
                >
                    <LogOut size={19} />
                    Sign Out
                </button>

                <p className="px-3 pt-3 text-xs text-slate-500">
                    GadgetHub Admin
                </p>
            </div>
        </aside>
    );
}

export default AdminSidebar;