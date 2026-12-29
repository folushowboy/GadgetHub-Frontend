function CartSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading shopping cart"
      className="grid animate-pulse items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]"
    >

      {/* Cart items skeleton */}
      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">

        <div className="p-6">

          <div className="h-5 w-28 rounded bg-slate-200" />

        </div>


        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="flex gap-4 p-6"
          >

            <div className="h-24 w-24 shrink-0 rounded-lg bg-slate-200 sm:h-32 sm:w-32" />

            <div className="flex-1 space-y-4">

              <div className="h-5 w-3/4 rounded bg-slate-200" />

              <div className="h-3 w-1/2 rounded bg-slate-200" />

              <div className="h-3 w-20 rounded bg-slate-200" />

              <div className="h-5 w-28 rounded bg-slate-200" />

              <div className="flex justify-between gap-4">

                <div className="h-9 w-24 rounded bg-slate-200" />

                <div className="h-5 w-20 rounded bg-slate-200" />

              </div>

            </div>

          </div>
        ))}

      </div>


      {/* Order summary skeleton */}
      <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6">

        <div className="h-6 w-36 rounded bg-slate-200" />

        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="flex justify-between gap-4"
          >

            <div className="h-4 w-24 rounded bg-slate-200" />

            <div className="h-4 w-16 rounded bg-slate-200" />

          </div>
        ))}

        <div className="border-t border-slate-200" />

        <div className="h-6 w-full rounded bg-slate-200" />

        <div className="h-12 w-full rounded-lg bg-slate-200" />

      </div>

    </div>
  );
}

export default CartSkeleton;