import {
  LoaderCircle,
  ShieldCheck,
  Package,
  AlertCircle,
  RefreshCw,
} from "lucide-react";


function formatAmount(amount, currency = "NGN") {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}


function CheckoutSummary({
  preview,
  isLoading = false,
  isRefreshing = false,
  isPlacingOrder = false,
  errorMessage,
  onRetry,
  onPlaceOrder,
  canPlaceOrder = false,
}) {
  const currency = preview?.currency || "NGN";


  const summaryRows = preview
    ? [
        {
          label: "Subtotal",
          value: preview.subTotal,
        },
        {
          label: "Delivery Fee",
          value: preview.deliveryFee,
        },
        {
          label: "Discount",
          value: -preview.discountAmount,
        },
      ]
    : [];


  return (
    <aside className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 lg:sticky lg:top-6">

      <h2 className="text-xl font-bold text-slate-900">
        Order Summary
      </h2>


      {isLoading ? (

        <div className="flex flex-col items-center py-12">

          <LoaderCircle
            size={30}
            className="animate-spin text-blue-600"
          />

          <p className="mt-3 text-sm text-slate-500">
            Calculating your order...
          </p>

        </div>

      ) : errorMessage ? (

        <div className="mt-5 rounded-lg bg-red-50 p-4">

          <AlertCircle
            size={22}
            className="text-red-600"
          />

          <p className="mt-2 text-sm text-red-700">
            {errorMessage}
          </p>

          <button
            type="button"
            onClick={onRetry}
            disabled={isRefreshing}
            className="mt-3 flex items-center gap-2 text-sm font-semibold text-red-700 disabled:opacity-50"
          >
            <RefreshCw size={15} />

            Refresh Checkout
          </button>

        </div>

      ) : !preview ? (

        <div className="py-10 text-center">

          <Package
            size={36}
            className="mx-auto text-slate-300"
          />

          <p className="mt-3 text-sm text-slate-500">
            Select a delivery address to view
            your order summary.
          </p>

        </div>

      ) : (

        <>

          <p className="mt-1 text-sm text-slate-500">
            {preview.totalQuantity} item(s)
          </p>


          {/* Order items */}
          <div className="mt-6 max-h-80 space-y-4 overflow-y-auto">

            {preview.items.map((item) => (
              <div
                key={item.productVariantId}
                className="flex items-start gap-3"
              >

                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-100 bg-slate-50">

                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.productName}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <Package
                      size={25}
                      className="text-slate-300"
                    />
                  )}

                </div>


                <div className="min-w-0 flex-1">

                  <h3 className="break-words text-sm font-semibold text-slate-900">
                    {item.productName}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {item.variantName}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Qty: {item.quantity}
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {formatAmount(
                      item.subTotal,
                      currency
                    )}
                  </p>

                </div>

              </div>
            ))}

          </div>


          {/* Price breakdown */}
          <div className="mt-6 space-y-4 border-t border-slate-200 pt-5">

            {summaryRows.map((row) => (
              <div
                key={row.label}
                className="flex justify-between gap-3 text-sm"
              >

                <span className="text-slate-500">
                  {row.label}
                </span>

                <span className="font-medium text-slate-900">
                  {formatAmount(
                    row.value,
                    currency
                  )}
                </span>

              </div>
            ))}

          </div>


          {/* Final total */}
          <div className="mt-5 border-t border-slate-200 pt-5">

            <p className="text-sm font-medium text-slate-600">
              Total Amount
            </p>

            <p className="mt-1 break-words text-2xl font-bold text-slate-900">
              {formatAmount(
                preview.totalAmount,
                currency
              )}
            </p>

          </div>


          {/* Reservation information */}
          <div className="mt-5 rounded-lg bg-amber-50 p-3">

            <p className="text-xs leading-relaxed text-amber-800">
              After placing your order, your items
              will be reserved for up to{" "}
              {preview.reservationMinutes} minutes
              while you complete payment.
            </p>

          </div>


          {/* Place order */}
          <button
            type="button"
            onClick={onPlaceOrder}
            disabled={
              !canPlaceOrder ||
              isPlacingOrder ||
              isRefreshing
            }
            className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3.5 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >

            {(isPlacingOrder || isRefreshing) && (
              <LoaderCircle
                size={19}
                className="animate-spin"
              />
            )}

            {isPlacingOrder
              ? "Placing Order..."
              : isRefreshing
                ? "Updating Summary..."
                : "Place Order"}

          </button>


          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500">

            <ShieldCheck
              size={16}
              className="text-green-600"
            />

            Secure checkout

          </div>

        </>

      )}

    </aside>
  );
}

export default CheckoutSummary;