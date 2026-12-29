import api from "../api/axios";


// Preview checkout
export async function previewCheckout(payload, signal) {
  const response = await api.post(
    "/orders/checkout/preview",
    payload,
    { signal }
  );

  return response.data.data;
}


// Create an order
export async function checkout(payload) {
  const response = await api.post(
    "/orders/checkout",
    payload
  );

  return response.data;
}


// Retrieve customer orders
export async function getCustomerOrders(
  filters = {},
  signal
) {
  const response = await api.get("/orders", {
    params: filters,
    signal,
  });

  return response.data.data;
}


// Retrieve a specific order
export async function getCustomerOrderById(
  orderId,
  signal
) {
  const response = await api.get(
    `/orders/${orderId}`,
    { signal }
  );

  return response.data.data;
}


// Cancel an eligible order
export async function cancelCustomerOrder(orderId) {
  const response = await api.patch(
    `/orders/${orderId}/cancel`
  );

  return response.data;
}