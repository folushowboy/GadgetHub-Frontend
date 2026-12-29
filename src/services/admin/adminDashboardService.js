
import api from "../../api/axios";

const DASHBOARD_URL = "/admin/dashboard";

// 1. Dashboard overview
export const getDashboardOverview = async (signal) => {
  const response = await api.get(`${DASHBOARD_URL}/overview`, {
    signal,
  });

  return response.data.data;
};

// 2. Sales report
export const getDashboardSales = async (filters = {}, signal) => {
  const response = await api.get(`${DASHBOARD_URL}/sales`, {
    params: filters,
    signal,
  });

  return response.data.data;
};

// 3. Order status distribution
export const getDashboardOrderStatuses = async (
  filters = {},
  signal
) => {
  const response = await api.get(`${DASHBOARD_URL}/order-statuses`, {
    params: filters,
    signal,
  });

  return response.data.data;
};

// 4. Recent orders
export const getDashboardRecentOrders = async (signal) => {
  const response = await api.get(`${DASHBOARD_URL}/recent-orders`, {
    signal,
  });

  return response.data.data;
};

// 5. Top-selling products
export const getDashboardTopProducts = async (
  filters = {},
  signal
) => {
  const response = await api.get(`${DASHBOARD_URL}/top-products`, {
    params: filters,
    signal,
  });

  return response.data.data;
};

// 6. Low-stock and out-of-stock variants
export const getDashboardLowStock = async (signal) => {
  const response = await api.get(`${DASHBOARD_URL}/low-stock`, {
    signal,
  });

  return response.data.data;
};
