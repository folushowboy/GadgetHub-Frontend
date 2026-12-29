import { UserRound, LogOut, Package, ChevronRight, } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import AddressList from "../../components/customer/address/AddressList";

import { useAuth } from "../../hooks/useAuth";

function Account() {
    const { user, logout } = useAuth();

    const navigate = useNavigate();


    function handleLogout() {
        logout();

        toast.success("Signed out successfully.");

        navigate("/login", {
            replace: true,
        });
    }


    const profileDetails = [
        {
            label: "First Name",
            value: user?.firstName,
        },
        {
            label: "Last Name",
            value: user?.lastName,
        },
        {
            label: "Email Address",
            value: user?.email,
        },
        {
            label: "Phone Number",
            value: user?.phoneNumber,
        },
    ];


    return (
        <section className="min-h-[60vh] bg-slate-50">

            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">

                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

                    <div>

                        <h1 className="text-3xl font-bold text-slate-900">
                            My Account
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            Manage your GadgetHub account.
                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                        <LogOut size={18} />
                        Sign Out
                    </button>

                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

                    <div className="flex items-center gap-4">

                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                            <UserRound size={32} />
                        </div>

                        <div>

                            <h2 className="text-xl font-semibold text-slate-900">
                                {user?.fullName}
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                GadgetHub Customer
                            </p>

                        </div>

                    </div>

                    <div className="mt-8 grid gap-6 border-t border-slate-100 pt-8 sm:grid-cols-2">

                        {profileDetails.map((detail) => (
                            <div key={detail.label}>

                                <p className="text-sm text-slate-500">
                                    {detail.label}
                                </p>

                                <p className="mt-2 break-words font-medium text-slate-900">
                                    {detail.value || "Not provided"}
                                </p>

                            </div>
                        ))}

                    </div>

                </div>

                <div className="mt-8">
                    <Link
                        to="/orders"
                        className="flex items-center justify-between gap-4
      rounded-2xl border border-gray-200 bg-white p-5
      transition hover:border-blue-300 hover:shadow-sm"
                    >
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center
        justify-center rounded-xl bg-blue-50">
                                <Package size={24} className="text-blue-600" />
                            </div>

                            <div>
                                <h2 className="font-semibold text-gray-900">
                                    My Orders
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    View your order history and track purchases.
                                </p>
                            </div>
                        </div>

                        <ChevronRight
                            size={20}
                            className="shrink-0 text-gray-400"
                        />
                    </Link>
                </div>

                <div className="mt-10">
                    <AddressList />
                </div>

            </div>

        </section>
    );
}

export default Account;