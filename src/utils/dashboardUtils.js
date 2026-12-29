
export const DEFAULT_DASHBOARD_FILTERS = {
  startDate: "",
  endDate: "",
};

// Backend OrderStatus enum
export const ORDER_STATUS = {
  0: "Placed",
  1: "Processing",
  2: "Shipped",
  3: "Out for delivery",
  4: "Delivered",
  5: "Cancelled",
};

// Backend PaymentStatus enum
export const PAYMENT_STATUS = {
  0: "Pending",
  1: "Paid",
  2: "Failed",
};

// Handles both numeric enums and string enum responses.
export const getEnumLabel = (value, enumMap) => {
  if (typeof value === "string") {
    const numericValue = Number(value);

    if (
      value.trim() !== "" &&
      Number.isInteger(numericValue) &&
      Object.prototype.hasOwnProperty.call(enumMap, numericValue)
    ) {
      return enumMap[numericValue];
    }

    return value
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/^\w/, (letter) => letter.toUpperCase());
  }

  return enumMap[value] ?? "Unknown";
};

// Convert the date filter to the query parameter names
// expected by the ASP.NET Core DTO.
export const buildDashboardDateFilters = (filters = {}) => {
  const params = {};

  if (filters.startDate) {
    params.StartDate = filters.startDate;
  }

  if (filters.endDate) {
    params.EndDate = filters.endDate;
  }

  return params;
};

// Format Nigerian currency.
export const formatDashboardCurrency = (
  amount,
  currency = "NGN"
) => {
  const value = Number(amount);

  if (!Number.isFinite(value)) {
    return "—";
  }

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
};

// Format ordinary numbers.
export const formatDashboardNumber = (value) => {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return "—";
  }

  return new Intl.NumberFormat("en-NG").format(number);
};

// Format timestamps returned by the backend.
// Backend timestamps are stored in UTC.
export const formatDashboardDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(date);
};

// Format a DateOnly value without accidentally changing its day.
export const formatDashboardDay = (value) => {
  if (!value) return "—";

  const date = new Date(`${value}T12:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Lagos",
  }).format(date);
};

// Returns a date range suitable for a date input.
export const getDefaultDashboardDateRange = (days = 30) => {
  const today = new Date();

  // Use local calendar dates, not UTC ISO dates.
  const endDate = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - (days - 1));

  const toDateInputValue = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  return {
    startDate: toDateInputValue(startDate),
    endDate: toDateInputValue(endDate),
  };
};
