import { useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  AlertCircle,
  RefreshCw,
  Package,
} from "lucide-react";

import { useCustomerOrders } from "../../hooks/useOrders";

import { getApiErrorMessage } from "../../utils/apiError";

import {
  INITIAL_ORDER_FILTERS,
  buildOrderFilters,
} from "../../utils/orderUtils";

import OrderCard from "../../components/customer/orders/OrderCard";
import OrderFilters from "../../components/customer/orders/OrderFilters";
import OrderPagination from "../../components/customer/orders/OrderPagination";
import OrderSkeleton from "../../components/customer/orders/OrderSkeleton";
import EmptyOrders from "../../components/customer/orders/EmptyOrders";

const PAGE_SIZE = 10;

export default function Orders() {
  const [filters, setFilters] = useState({
    ...INITIAL_ORDER_FILTERS,
  });

  const [appliedFilters, setAppliedFilters] = useState({
    ...INITIAL_ORDER_FILTERS,
  });

  const [pageNumber, setPageNumber] = useState(1);

  const queryFilters = buildOrderFilters(
    appliedFilters,
    pageNumber,
    PAGE_SIZE
  );

  const {
    data: ordersPage,
    isPending,
    isFetching,
    isError,
    error,
    refetch,
  } = useCustomerOrders(queryFilters);

  const orders = ordersPage?.items ?? [];

  const hasFilters = Object.values(appliedFilters).some(
    (value) => value.trim() !== ""
  );

  function handleFilterChange(name, value) {
    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleApplyFilters() {
    setPageNumber(1);

    setAppliedFilters({
      ...filters,
      orderNumber: filters.orderNumber.trim(),
    });
  }

  function handleResetFilters() {
    setFilters({ ...INITIAL_ORDER_FILTERS });

    setAppliedFilters({ ...INITIAL_ORDER_FILTERS });

    setPageNumber(1);
  }

  function handlePageChange(nextPage) {
    if (
      !ordersPage ||
      nextPage < 1 ||
      nextPage > ordersPage.totalPages
    ) {
      return;
    }

    setPageNumber(nextPage);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  return (
    <main className="min-h-screen bg-gray-50 py-8 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">

        {/* Back navigation */}
        <Link
          to="/account"
          className="mb-6 inline-flex items-center gap-2
            text-sm font-medium text-gray-600
            hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Back to my account
        </Link>

        {/* Page heading */}
        <div className="mb-8 flex flex-wrap items-center
          justify-between gap-4">

          <div>
            <div className="flex items-center gap-3">
              <Package size={30} className="text-blue-600" />

              <h1 className="text-3xl font-bold text-gray-900">
                My Orders
              </h1>
            </div>

            <p className="mt-2 text-sm text-gray-500">
              View, track and manage your orders.
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2
              rounded-lg border border-gray-200 bg-white
              px-4 py-2.5 text-sm font-medium
              hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={isFetching ? "animate-spin" : ""}
            />

            Refresh
          </button>
        </div>

        {/* Filters */}
        <OrderFilters
          filters={filters}
          onChange={handleFilterChange}
          onApply={handleApplyFilters}
          onReset={handleResetFilters}
          disabled={isFetching}
        />

        {/* Order count */}
        {!isPending && !isError && ordersPage && (
          <div className="my-5 flex items-center
            justify-between gap-3">

            <p className="text-sm font-medium text-gray-600">
              {ordersPage.totalCount}{" "}
              {ordersPage.totalCount === 1 ? "order" : "orders"}
              {" found"}
            </p>

            {isFetching && (
              <p role="status" className="text-sm text-gray-500">
                Updating orders...
              </p>
            )}
          </div>
        )}

        {/* Orders content */}
        <div className="mt-5">

          {isPending ? (
            <OrderSkeleton />
          ) : isError ? (
            <div className="flex flex-col items-center
              rounded-2xl border border-red-100 bg-white
              px-6 py-12 text-center">

              <AlertCircle
                size={40}
                className="mb-4 text-red-500"
              />

              <h2 className="text-lg font-semibold">
                Unable to load orders
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                {getApiErrorMessage(
                  error,
                  "Could not retrieve your orders."
                )}
              </p>

              <button
                type="button"
                onClick={() => refetch()}
                disabled={isFetching}
                className="mt-5 rounded-lg bg-blue-600
                  px-5 py-2.5 text-sm font-semibold
                  text-white disabled:opacity-50"
              >
                Try again
              </button>
            </div>
          ) : orders.length === 0 ? (
            ordersPage?.totalCount > 0 && pageNumber > 1 ? (
              <div className="rounded-xl border bg-white
                p-8 text-center">
                <p className="text-gray-600">
                  This page is no longer available.
                </p>

                <button
                  type="button"
                  onClick={() => setPageNumber(1)}
                  className="mt-4 font-medium text-blue-600"
                >
                  Return to first page
                </button>
              </div>
            ) : (
              <EmptyOrders
                hasFilters={hasFilters}
                onReset={handleResetFilters}
              />
            )
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <OrderCard
                  key={order.orderId}
                  order={order}
                />
              ))}

              <OrderPagination
                pagination={ordersPage}
                onPageChange={handlePageChange}
                disabled={isFetching}
              />
            </div>
          )}
        </div>
      </div>
    </main>
  );
}