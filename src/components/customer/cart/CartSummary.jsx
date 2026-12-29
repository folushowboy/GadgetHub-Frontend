import {
    ArrowRight,
    ShieldCheck,
    AlertCircle,
} from "lucide-react";

import { formatCurrency } from "../../../utils/formatCurrency";


function CartSummary({
    cart,
    onCheckout,
    disabled = false,
}) {
    const canCheckout =
        cart.canCheckout && !disabled;


    return (
        <aside className="h-fit rounded-xl border border-slate-200 bg-white p-6 lg:sticky lg:top-44">

            <h2 className="text-lg font-bold text-slate-900">
                Order Summary
            </h2>


            <div className="mt-6 space-y-4">

                <div className="flex justify-between gap-3 text-sm">

                    <span className="text-slate-500">
                        Products
                    </span>

                    <span className="font-medium text-slate-900">
                        {cart.totalItems}
                    </span>

                </div>


                <div className="flex justify-between gap-3 text-sm">

                    <span className="text-slate-500">
                        Total quantity
                    </span>

                    <span className="font-medium text-slate-900">
                        {cart.totalQuantity}
                    </span>

                </div>


                <div className="flex justify-between gap-3 text-sm">

                    <span className="text-slate-500">
                        Subtotal
                    </span>

                    <span className="font-semibold text-slate-900">
                        {formatCurrency(cart.totalPrice)}
                    </span>

                </div>


                <div className="flex justify-between gap-3 text-sm">

                    <span className="text-slate-500">
                        Delivery
                    </span>

                    <span className="text-right text-xs text-slate-500">
                        Calculated at checkout
                    </span>

                </div>

            </div>


            <div className="my-6 border-t border-slate-200" />


            <div className="flex items-center justify-between gap-3">

                <span className="text-sm font-semibold text-slate-900">
                    Subtotal
                </span>

                <span className="text-xl font-bold text-slate-900">
                    {formatCurrency(cart.totalPrice)}
                </span>

            </div>

            <p className="mt-2 text-xs text-slate-500">
                Excludes delivery charges.
            </p>


            {/* Checkout warning */}
            {!cart.canCheckout && (
                <div className="mt-5 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3">

                    <AlertCircle
                        size={17}
                        className="shrink-0 text-amber-600"
                    />

                    <p className="text-xs leading-relaxed text-amber-800">
                        Resolve unavailable items or quantity
                        issues before proceeding to checkout.
                    </p>

                </div>
            )}


            {/* Checkout button */}
            {/* Checkout button */}
            <button
                type="button"
                onClick={onCheckout}
                disabled={!canCheckout}
                className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3.5 font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
                Proceed to Checkout

                <ArrowRight size={18} />
            </button>


            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">

                <ShieldCheck
                    size={17}
                    className="text-green-600"
                />

                Secure checkout

            </div>

        </aside>
    );
}

export default CartSummary;