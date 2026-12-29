import { Search, RotateCcw } from "lucide-react";

import {
  ORDER_STATUS_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
} from "../../../utils/orderUtils";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white " +
  "px-3 py-2.5 text-sm outline-none transition " +
  "focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function OrderFilters({
  filters,
  onChange,
  onApply,
  onReset,
  disabled = false,
}) {
  const invalidDateRange =
    filters.startDate &&
    filters.endDate &&
    filters.startDate > filters.endDate;

  function handleSubmit(event) {
    event.preventDefault();

    if (invalidDateRange || disabled) return;

    onApply();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border
        border-gray-200 bg-white p-5"
    >
      <div className="grid gap-4 md:grid-cols-3">

        {/* Order number */}
        <div>
          <label
            htmlFor="orderNumber"
            className="mb-1.5 block text-sm font-medium"
          >
            Order number
          </label>

          <input
            id="orderNumber"
            type="search"
            maxLength={50}
            placeholder="Search order number"
            value={filters.orderNumber}
            onChange={(event) =>
              onChange("orderNumber", event.target.value)
            }
            className={inputClass}
          />
        </div>

        {/* Order status */}
        <div>
          <label
            htmlFor="orderStatus"
            className="mb-1.5 block text-sm font-medium"
          >
            Order status
          </label>

          <select
            id="orderStatus"
            value={filters.status}
            onChange={(event) =>
              onChange("status", event.target.value)
            }
            className={inputClass}
          >
            {ORDER_STATUS_OPTIONS.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Payment status */}
        <div>
          <label
            htmlFor="paymentStatus"
            className="mb-1.5 block text-sm font-medium"
          >
            Payment status
          </label>

          <select
            id="paymentStatus"
            value={filters.paymentStatus}
            onChange={(event) =>
              onChange("paymentStatus", event.target.value)
            }
            className={inputClass}
          >
            {PAYMENT_STATUS_OPTIONS.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Date filters */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="startDate"
            className="mb-1.5 block text-sm font-medium"
          >
            From
          </label>

          <input
            id="startDate"
            type="date"
            value={filters.startDate}
            max={filters.endDate || undefined}
            onChange={(event) =>
              onChange("startDate", event.target.value)
            }
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="endDate"
            className="mb-1.5 block text-sm font-medium"
          >
            To
          </label>

          <input
            id="endDate"
            type="date"
            value={filters.endDate}
            min={filters.startDate || undefined}
            max="9999-12-30"
            onChange={(event) =>
              onChange("endDate", event.target.value)
            }
            className={inputClass}
          />
        </div>
      </div>

      {invalidDateRange && (
        <p role="alert" className="text-sm text-red-600">
          Start date cannot be after the end date.
        </p>
      )}

      {/* Filter actions */}
      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={onReset}
          disabled={disabled}
          className="inline-flex items-center gap-2
            rounded-lg border border-gray-200 px-4 py-2.5
            text-sm font-medium hover:bg-gray-50
            disabled:opacity-50"
        >
          <RotateCcw size={16} />
          Reset
        </button>

        <button
          type="submit"
          disabled={disabled || Boolean(invalidDateRange)}
          className="inline-flex items-center gap-2
            rounded-lg bg-blue-600 px-4 py-2.5
            text-sm font-semibold text-white
            hover:bg-blue-700 disabled:opacity-50"
        >
          <Search size={16} />
          Apply filters
        </button>
      </div>
    </form>
  );
}