import { ShieldCheck } from "lucide-react";

import Logo from "../../components/common/Logo";
import LoginForm from "../../components/auth/LoginForm";

function AdminLogin() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-900 px-4 py-12">

      <div className="w-full max-w-md">

        <div className="mb-8 text-center">

          <div className="inline-flex overflow-hidden rounded-xl bg-white p-2">
            <Logo />
          </div>

          <h1 className="mt-6 text-3xl font-bold text-white">
            Admin Portal
          </h1>

          <p className="mt-3 text-sm text-slate-400">
            Sign in to manage your GadgetHub store.
          </p>

        </div>

        <div className="rounded-2xl bg-white p-6 shadow-xl sm:p-8">

          <div className="mb-6 flex items-center gap-3 rounded-lg bg-blue-50 p-4">

            <ShieldCheck
              size={25}
              className="shrink-0 text-blue-600"
            />

            <div>

              <h2 className="text-sm font-semibold text-slate-900">
                Administrator Access
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Authorized administrators only.
              </p>

            </div>

          </div>

          <LoginForm role="Admin" />

        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} GadgetHub Administration
        </p>

      </div>

    </main>
  );
}

export default AdminLogin;