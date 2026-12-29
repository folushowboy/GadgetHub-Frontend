import { Link } from "react-router-dom";

function AuthCard({
  title,
  description,
  children,
  footer,
}) {
  return (
    <section className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 py-12 sm:py-16">

      <div className="w-full max-w-lg">

        <div className="mb-8 text-center">

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            {title}
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            {description}
          </p>

        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

          {children}

          {footer && (
            <div className="mt-6 border-t border-slate-100 pt-6 text-center text-sm text-slate-600">
              {footer}
            </div>
          )}

        </div>

        <div className="mt-6 text-center">

          <Link
            to="/"
            className="text-sm font-medium text-slate-500 hover:text-blue-600"
          >
            Back to GadgetHub
          </Link>

        </div>

      </div>

    </section>
  );
}

export default AuthCard;