export const ORDER_STATUS_OPTIONS = [
  { value: "", label: "All order statuses" },
  { value: "0", label: "Placed" },
  { value: "1", label: "Processing" },
  { value: "2", label: "Shipped" },
  { value: "3", label: "Out for delivery" },
  { value: "4", label: "Delivered" },
  { value: "5", label: "Cancelled" },
];

export const PAYMENT_STATUS_OPTIONS = [
  { value: "", label: "All payment statuses" },
  { value: "0", label: "Pending" },
  { value: "1", label: "Paid" },
  { value: "2", label: "Failed" },
];

export const INITIAL_ORDER_FILTERS = {
  orderNumber: "",
  status: "",
  paymentStatus: "",
  startDate: "",
  endDate: "",
};

export const ORDER_TRACKING_STEPS = [
  {
    status: "Placed",
    title: "Order placed",
    description: "Your order has been received.",
    dateField: "orderDate",
  },
  {
    status: "Processing",
    title: "Processing",
    description: "Your order is being prepared.",
    dateField: "processingAt",
  },
  {
    status: "Shipped",
    title: "Shipped",
    description: "Your order has been dispatched.",
    dateField: "shippedAt",
  },
  {
    status: "OutForDelivery",
    title: "Out for delivery",
    description: "Your order is on its way to you.",
    dateField: "outForDeliveryAt",
  },
  {
    status: "Delivered",
    title: "Delivered",
    description: "Your order has been delivered.",
    dateField: "deliveredAt",
  },
];

export function formatOrderDate(value) {
  if (!value) return "—";

  const hasTimezone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(value);

  const date = new Date(
    hasTimezone ? value : `${value}Z`
  );

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function formatOrderAmount(amount, currency = "NGN") {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
  }).format(amount);
}

export function buildOrderFilters(filters, pageNumber, pageSize) {
  const params = {
    PageNumber: pageNumber,
    PageSize: pageSize,
  };

  if (filters.orderNumber.trim()) {
    params.OrderNumber = filters.orderNumber.trim();
  }

  if (filters.status !== "") {
    params.Status = Number(filters.status);
  }

  if (filters.paymentStatus !== "") {
    params.PaymentStatus = Number(filters.paymentStatus);
  }

  if (filters.startDate) {
    params.StartDate = filters.startDate;
  }

  if (filters.endDate) {
    params.EndDate = filters.endDate;
  }
  

  return params;
  
}