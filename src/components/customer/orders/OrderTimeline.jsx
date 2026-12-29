import {
  Check,
  Package,
  PackageCheck,
  Truck,
  MapPin,
  ClipboardCheck,
  XCircle,
  CircleHelp,
} from "lucide-react";

import { getOrderStatus } from "../../../utils/paymentUtils";

import {
  ORDER_TRACKING_STEPS,
  formatOrderDate,
} from "../../../utils/orderUtils";

const STEP_ICONS = {
  Placed: ClipboardCheck,
  Processing: Package,
  Shipped: Truck,
  OutForDelivery: MapPin,
  Delivered: PackageCheck,
};

export default function OrderTimeline({ order }) {
  const currentStatus = getOrderStatus(order.status);

  const isCancelled = currentStatus === "Cancelled";

  const currentIndex = ORDER_TRACKING_STEPS.findIndex(
    (step) => step.status === currentStatus
  );

  if (currentStatus === "Unknown" || 
      (!isCancelled && currentIndex === -1)) {
    return (
      <div className="rounded-2xl border border-gray-200
        bg-white p-6">

        <div className="flex items-center gap-3">
          <CircleHelp
            size={24}
            className="text-gray-400"
          />

          <div>
            <h2 className="font-semibold text-gray-900">
              Tracking unavailable
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              The current order status could not be determined.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section className="rounded-2xl border
      border-gray-200 bg-white p-6">

      <h2 className="text-lg font-bold text-gray-900">
        Track your order
      </h2>

      <p className="mt-1 text-sm text-gray-500">
        Follow the progress of your order.
      </p>

      {/* Cancelled order notice */}
      {isCancelled && (
        <div className="mt-5 flex items-start gap-3
          rounded-xl border border-red-100
          bg-red-50 p-4">

          <XCircle
            size={22}
            className="shrink-0 text-red-600"
          />

          <div>
            <p className="font-semibold text-red-700">
              Order cancelled
            </p>

            <p className="mt-1 text-sm text-red-600">
              This order is no longer being processed.
            </p>

            {order.cancelledAt && (
              <p className="mt-2 text-xs text-red-500">
                {formatOrderDate(order.cancelledAt)}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Tracking timeline */}
      <ol className="mt-7">
        {ORDER_TRACKING_STEPS.map((step, index) => {
          const timestamp = order[step.dateField];

          const isCompleted = isCancelled
            ? Boolean(timestamp)
            : index < currentIndex ||
              currentStatus === "Delivered";

          const isCurrent =
            !isCancelled &&
            index === currentIndex &&
            currentStatus !== "Delivered";

          const isLast =
            index === ORDER_TRACKING_STEPS.length - 1;

          const Icon = isCompleted
            ? Check
            : STEP_ICONS[step.status];

          const iconStyle = isCompleted
            ? "bg-green-600 text-white"
            : isCurrent
              ? "bg-blue-600 text-white ring-4 ring-blue-100"
              : "bg-gray-100 text-gray-400";

          return (
            <li
              key={step.status}
              aria-current={isCurrent ? "step" : undefined}
              className="relative flex gap-4 pb-8
                last:pb-0"
            >
              {/* Connecting line */}
              {!isLast && (
                <div
                  className={`absolute left-[19px] top-10
                    h-[calc(100%-40px)] w-0.5
                    ${
                      isCompleted
                        ? "bg-green-200"
                        : "bg-gray-200"
                    }`}
                />
              )}

              {/* Step icon */}
              <div
                className={`relative z-10 flex h-10 w-10
                  shrink-0 items-center justify-center
                  rounded-full ${iconStyle}`}
              >
                <Icon size={19} />
              </div>

              {/* Step information */}
              <div className="min-w-0 flex-1 pt-1">
                <div className="flex flex-wrap
                  items-center gap-2">

                  <h3
                    className={`text-sm font-semibold
                      ${
                        isCompleted || isCurrent
                          ? "text-gray-900"
                          : "text-gray-400"
                      }`}
                  >
                    {step.title}
                  </h3>

                  {isCurrent && (
                    <span className="rounded-full
                      bg-blue-50 px-2 py-0.5 text-xs
                      font-medium text-blue-700">
                      Current status
                    </span>
                  )}
                </div>

                <p className="mt-1 text-sm text-gray-500">
                  {isCompleted || isCurrent
                    ? step.description
                    : isCancelled
                      ? "Not reached"
                      : "Awaiting update"}
                </p>

                {timestamp && (
                  <p className="mt-1 text-xs text-gray-400">
                    {formatOrderDate(timestamp)}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}