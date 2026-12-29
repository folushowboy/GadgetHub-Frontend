import { ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

function AccessDenied() {
  const { isAdmin, logout } = useAuth();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">

      <ShieldAlert
        size={64}
        className="text-red-500"
      />

      <h1 className="mt-6 text-3xl font-bold text-slate-900">
        Access Denied
      </h1>

      <p className="mt-3 max-w-md text-slate-500">
        You do not have permission to access this page.
      </p>

      <Link
        to={isAdmin ? "/admin" : "/"}
        className="mt-8 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
      >
        Return to {isAdmin ? "Dashboard" : "Home"}
      </Link>

      <button
        type="button"
        onClick={logout}
        className="mt-4 cursor-pointer text-sm font-medium text-slate-600 hover:text-red-600"
      >
        Sign Out
      </button>

    </main>
  );
}

export default AccessDenied;