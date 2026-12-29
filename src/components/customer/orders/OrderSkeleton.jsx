export default function OrderSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading orders"
      className="space-y-4"
    >
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse overflow-hidden
            rounded-2xl border border-gray-200 bg-white"
        >
          <div className="flex justify-between gap-4
            border-b border-gray-100 bg-gray-50 p-5">

            <div className="h-5 w-48 rounded bg-gray-200" />

            <div className="h-6 w-20 rounded-full
              bg-gray-200" />
          </div>

          <div className="flex gap-5 p-5">
            <div className="h-24 w-24 shrink-0
              rounded-xl bg-gray-200" />

            <div className="flex-1 space-y-3">
              <div className="h-6 w-32 rounded bg-gray-200" />

              <div className="h-4 w-40 rounded bg-gray-200" />

              <div className="h-4 w-48 max-w-full
                rounded bg-gray-200" />
            </div>
          </div>

          <div className="flex justify-end border-t
            border-gray-100 p-4">
            <div className="h-10 w-36 rounded-lg
              bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
  );
}