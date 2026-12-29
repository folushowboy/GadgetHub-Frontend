function AddressSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading delivery addresses"
      className="grid animate-pulse gap-4 sm:grid-cols-2"
    >

      {[1, 2].map((item) => (
        <div
          key={item}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5"
        >

          <div className="h-5 w-24 rounded bg-slate-200" />

          <div className="h-4 w-36 rounded bg-slate-200" />

          <div className="h-4 w-28 rounded bg-slate-200" />

          <div className="h-4 w-full rounded bg-slate-200" />

          <div className="h-4 w-3/4 rounded bg-slate-200" />

          <div className="border-t border-slate-200" />

          <div className="flex justify-between">

            <div className="h-4 w-12 rounded bg-slate-200" />

            <div className="h-4 w-16 rounded bg-slate-200" />

          </div>

        </div>
      ))}

    </div>
  );
}

export default AddressSkeleton;