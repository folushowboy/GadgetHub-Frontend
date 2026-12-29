
import { useQuery } from "@tanstack/react-query";

import { useAuth } from "../../context/AuthContext";

import {
  getDashboardOverview,
  getDashboardSales,
  getDashboardOrderStatuses,
  getDashboardRecentOrders,
  getDashboardTopProducts,
  getDashboardLowStock,
} from "../../services/admin/adminDashboardService";

import {
  buildDashboardDateFilters,
} from "../../utils/dashboardUtils";

export const adminDashboardQueryKey = (userId) => [
  "private",
  "admin",
  "dashboard",
  userId,
];

const DASHBOARD_STALE_TIME = 60 * 1000;

// Shared settings for dashboard queries.
const getDashboardQueryOptions = (enabled = true) => ({
  enabled,
  staleTime: DASHBOARD_STALE_TIME,
  refetchOnMount: true,
  refetchOnWindowFocus: true,
  retry: 1,
});

// 1. Overview
export const useAdminDashboardOverview = () => {
  const { user, isAuthenticated, isAdmin } = useAuth();

  const userId = user?.userId;

  return useQuery({
    queryKey: [...adminDashboardQueryKey(userId), "overview"],
    queryFn: ({ signal }) => getDashboardOverview(signal),
    ...getDashboardQueryOptions(
      Boolean(isAuthenticated && isAdmin && userId)
    ),
  });
};

// 2. Sales report
export const useAdminDashboardSales = (filters = {}) => {
  const { user, isAuthenticated, isAdmin } = useAuth();

  const userId = user?.userId;
  const queryFilters = buildDashboardDateFilters(filters);

  return useQuery({
    queryKey: [
      ...adminDashboardQueryKey(userId),
      "sales",
      queryFilters,
    ],
    queryFn: ({ signal }) =>
      getDashboardSales(queryFilters, signal),
    ...getDashboardQueryOptions(
      Boolean(isAuthenticated && isAdmin && userId)
    ),
  });
};

// 3. Order status distribution
export const useAdminDashboardOrderStatuses = (filters = {}) => {
  const { user, isAuthenticated, isAdmin } = useAuth();

  const userId = user?.userId;
  const queryFilters = buildDashboardDateFilters(filters);

  return useQuery({
    queryKey: [
      ...adminDashboardQueryKey(userId),
      "order-statuses",
      queryFilters,
    ],
    queryFn: ({ signal }) =>
      getDashboardOrderStatuses(queryFilters, signal),
    ...getDashboardQueryOptions(
      Boolean(isAuthenticated && isAdmin && userId)
    ),
  });
};

// 4. Recent orders
export const useAdminDashboardRecentOrders = () => {
  const { user, isAuthenticated, isAdmin } = useAuth();

  const userId = user?.userId;

  return useQuery({
    queryKey: [...adminDashboardQueryKey(userId), "recent-orders"],
    queryFn: ({ signal }) => getDashboardRecentOrders(signal),
    ...getDashboardQueryOptions(
      Boolean(isAuthenticated && isAdmin && userId)
    ),
  });
};

// 5. Top-selling products
export const useAdminDashboardTopProducts = (filters = {}) => {
  const { user, isAuthenticated, isAdmin } = useAuth();

  const userId = user?.userId;
  const queryFilters = buildDashboardDateFilters(filters);

  return useQuery({
    queryKey: [
      ...adminDashboardQueryKey(userId),
      "top-products",
      queryFilters,
    ],
    queryFn: ({ signal }) =>
      getDashboardTopProducts(queryFilters, signal),
    ...getDashboardQueryOptions(
      Boolean(isAuthenticated && isAdmin && userId)
    ),
  });
};

// 6. Low-stock inventory
export const useAdminDashboardLowStock = () => {
  const { user, isAuthenticated, isAdmin } = useAuth();

  const userId = user?.userId;

  return useQuery({
    queryKey: [...adminDashboardQueryKey(userId), "low-stock"],
    queryFn: ({ signal }) => getDashboardLowStock(signal),
    ...getDashboardQueryOptions(
      Boolean(isAuthenticated && isAdmin && userId)
    ),
  });
};
