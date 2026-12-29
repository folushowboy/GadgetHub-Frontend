import { Truck, Copy } from "lucide-react";
import toast from "react-hot-toast";

export default function OrderTracking({ trackingNumber }) {
  if (!trackingNumber) {
    return null;
  }

  async function handleCopyTrackingNumber() {
    try {
      await navigator.clipboard.writeText(trackingNumber);

      toast.success("Tracking number copied.");
    } catch {
      toast.error("Unable to copy tracking number.");
    }
  }

  return (
    <section className="rounded-2xl border
      border-gray-200 bg-white p-6">

      <div className="flex items-start gap-4">

        <div className="flex h-12 w-12 shrink-0
          items-center justify-center rounded-xl
          bg-blue-50">

          <Truck
            size={24}
            className="text-blue-600"
          />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="font-semibold text-gray-900">
            Delivery tracking
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Your shipment tracking number.
          </p>

          <div className="mt-4 flex items-center
            justify-between gap-3 rounded-lg
            border border-gray-200 bg-gray-50 p-3">

            <span className="break-all text-sm
              font-semibold text-gray-800">
              {trackingNumber}
            </span>

            <button
              type="button"
              onClick={handleCopyTrackingNumber}
              aria-label="Copy tracking number"
              title="Copy tracking number"
              className="shrink-0 rounded-md p-2
                text-gray-500 hover:bg-gray-200
                hover:text-blue-600"
            >
              <Copy size={17} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}