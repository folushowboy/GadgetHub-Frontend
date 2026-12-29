import { getOrderStatus } from "../../../utils/paymentUtils";

const STATUS_STYLES = {
  Placed: "bg-blue-50 text-blue-700",
  Processing: "bg-amber-50 text-amber-700",
  Shipped: "bg-purple-50 text-purple-700",
  OutForDelivery: "bg-indigo-50 text-indigo-700",
  Delivered: "bg-green-50 text-green-700",
  Cancelled: "bg-red-50 text-red-700",
  Unknown: "bg-gray-100 text-gray-600",
};

const STATUS_LABELS = {
  Placed: "Placed",
  Processing: "Processing",
  Shipped: "Shipped",
  OutForDelivery: "Out for delivery",
  Delivered: "Delivered",
  Cancelled: "Cancelled",
  Unknown: "Unknown",
};

export default function OrderStatusBadge({ status }) {
  const normalizedStatus = getOrderStatus(status);

  return (
    <span
      className={`inline-flex items-center rounded-full
        px-3 py-1 text-xs font-semibold
        ${
          STATUS_STYLES[normalizedStatus] ||
          STATUS_STYLES.Unknown
        }`}
    >
      {STATUS_LABELS[normalizedStatus] || "Unknown"}
    </span>
  );
}