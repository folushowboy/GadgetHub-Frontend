import { Link } from "react-router-dom";

import {
  ShoppingCart,
  ArrowRight,
} from "lucide-react";


function EmptyCart() {
  return (
    <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white px-6 py-20 text-center">

      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-50">

        <ShoppingCart
          size={44}
          strokeWidth={1.5}
          className="text-blue-600"
        />

      </div>


      <h2 className="mt-6 text-2xl font-bold text-slate-900">
        Your cart is empty
      </h2>


      <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-500">
        Discover our collection of premium gadgets
        and accessories and add your favourites
        to your shopping cart.
      </p>


      <Link
        to="/shop"
        className="mt-8 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
      >
        Start Shopping

        <ArrowRight size={18} />

      </Link>

    </div>
  );
}

export default EmptyCart;