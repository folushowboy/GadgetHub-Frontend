import { Construction } from "lucide-react";

import AdminPageHeader from "./AdminPageHeader";

function AdminPlaceholder({
    title,
    description,
}) {
    return (
        <section>
            <AdminPageHeader
                title={title}
                description={description}
            />

            <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-6 py-20 text-center">

                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-50">
                    <Construction
                        size={36}
                        className="text-blue-600"
                    />
                </div>

                <h2 className="mt-5 text-xl font-bold text-slate-900">
                    {title} Management
                </h2>

                <p className="mt-2 max-w-md text-sm text-slate-500">
                    This module is currently under development.
                </p>
            </div>
        </section>
    );
}

export default AdminPlaceholder;