import { Link } from "react-router-dom";
import {
  Package,
  ArrowRight,
  CalendarDays,
  Truck,
} from "lucide-react";

import OrderStatusBadge from "./OrderStatusBadge";
import PaymentStatus from "../payment/PaymentStatus";

import {
  formatOrderDate,
  formatOrderAmount,
} from "../../../utils/orderUtils";

export default function OrderCard({ order }) {
  return (
    <article className="overflow-hidden rounded-2xl border
      border-gray-200 bg-white">

      {/* Order header */}
      <div className="flex flex-wrap items-center
        justify-between gap-3 border-b border-gray-100
        bg-gray-50 px-5 py-4">

        <div className="min-w-0">
          <p className="text-xs text-gray-500">
            Order number
          </p>

          <p className="break-all text-sm font-semibold
            text-gray-900">
            {order.orderNumber}
          </p>
        </div>

        <OrderStatusBadge status={order.status} />
      </div>

      {/* Order information */}
      <div className="flex flex-col gap-5 p-5 sm:flex-row
        sm:items-center">

        <div className="flex h-24 w-24 shrink-0 items-center
          justify-center overflow-hidden rounded-xl bg-gray-100">

          {order.imageUrl ? (
            <img
              src={order.imageUrl}
              alt="Order product"
              loading="lazy"
              className="h-full w-full object-contain p-2"
            />
          ) : (
            <Package size={32} className="text-gray-400" />
          )}
        </div>

        <div className="flex-1 space-y-2">
          <p className="text-xl font-bold text-gray-900">
            {formatOrderAmount(
              order.totalAmount,
              order.currency
            )}
          </p>

          <p className="text-sm text-gray-600">
            {order.totalItems} distinct{" "}
            {order.totalItems === 1 ? "item" : "items"}
            {" · "}
            {order.totalQuantity} total quantity
          </p>

          <div className="flex items-center gap-2
            text-sm text-gray-500">
            <CalendarDays size={15} />
            {formatOrderDate(order.orderDate)}
          </div>

          {order.trackingNumber && (
            <div className="flex items-center gap-2
              text-sm text-gray-500">
              <Truck size={15} />

              <span className="break-all">
                Tracking: {order.trackingNumber}
              </span>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <p className="text-xs text-gray-500">
            Payment status
          </p>

          <PaymentStatus
            paymentStatus={order.paymentStatus}
          />
        </div>
      </div>

      {/* Order actions */}
      <div className="flex justify-end border-t
        border-gray-100 px-5 py-4">

        <Link
          to={`/orders/${order.orderId}`}
          className="inline-flex items-center gap-2
            rounded-lg bg-blue-600 px-4 py-2.5 text-sm
            font-semibold text-white transition
            hover:bg-blue-700"
        >
          View order details
          <ArrowRight size={16} />
        </Link>
      </div>
    </article>
  );
}