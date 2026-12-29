
import { useState } from "react";
import {
  CreditCard,
  Package,
  ShoppingBag,
  Users,
  Tags,
  AlertTriangle,
  RefreshCw,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";

import StatCard from "../../components/admin/dashboard/StatCard";

import {
  useAdminDashboardOverview,
  useAdminDashboardSales,
  useAdminDashboardOrderStatuses,
  useAdminDashboardRecentOrders,
  useAdminDashboardTopProducts,
  useAdminDashboardLowStock,
} from "../../hooks/admin/useAdminDashboard";

import {
  formatDashboardCurrency,
  formatDashboardNumber,
  formatDashboardDate,
  formatDashboardDay,
  getEnumLabel,
  getDefaultDashboardDateRange,
  ORDER_STATUS,
  PAYMENT_STATUS,
} from "../../utils/dashboardUtils";
import "./Dashboard.css";

function SectionMessage({ isLoading, error, onRetry, empty, children }) {
  if (isLoading) {
    return <p className="dashboard-message">Loading data...</p>;
  }

  if (error) {
    return (
      <div className="dashboard-message dashboard-error">
        <p>Unable to load this information.</p>
        <button type="button" onClick={onRetry}>
          <RefreshCw size={15} /> Try again
        </button>
      </div>
    );
  }

  if (empty) {
    return <p className="dashboard-message">No data available for this period.</p>;
  }

  return children;
}

function SalesChart({ sales, currency }) {
  if (!sales?.length) {
    return <p className="dashboard-message">No sales recorded for this period.</p>;
  }

  const maxRevenue = Math.max(...sales.map((item) => item.revenue || 0), 1);

  return (
    <div className="sales-chart">
      <div className="sales-chart-bars">
        {sales.map((item) => {
          const height = Math.max((item.revenue / maxRevenue) * 100, 2);

          return (
            <div className="sales-chart-column" key={item.date}>
              <div className="sales-chart-bar-area">
                <div
                  className="sales-chart-bar"
                  style={{ height: `${height}%` }}
                  title={formatDashboardCurrency(item.revenue, currency)}
                />
              </div>

              <span className="sales-chart-label">
                {formatDashboardDay(item.date)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function OrderStatusList({ statuses }) {
  if (!statuses?.length) {
    return <p className="dashboard-message">No orders found.</p>;
  }

  const total = statuses.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="order-status-list">
      {statuses.map((item) => {
        const percentage = total > 0 ? (item.count / total) * 100 : 0;

        return (
          <div className="order-status-item" key={item.status}>
            <div className="order-status-heading">
              <span>{getEnumLabel(item.status, ORDER_STATUS)}</span>
              <strong>{formatDashboardNumber(item.count)}</strong>
            </div>

            <div className="status-progress-track">
              <div
                className="status-progress-fill"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Dashboard() {
  const [dateFilters, setDateFilters] = useState(() =>
    getDefaultDashboardDateRange(30)
  );

  const [appliedFilters, setAppliedFilters] = useState(() =>
    getDefaultDashboardDateRange(30)
  );

  const overviewQuery = useAdminDashboardOverview();
  const salesQuery = useAdminDashboardSales(appliedFilters);
  const statusesQuery = useAdminDashboardOrderStatuses(appliedFilters);
  const recentOrdersQuery = useAdminDashboardRecentOrders();
  const topProductsQuery = useAdminDashboardTopProducts(appliedFilters);
  const lowStockQuery = useAdminDashboardLowStock();

  const overview = overviewQuery.data;
  const sales = salesQuery.data;
  const statuses = statusesQuery.data;
  const recentOrders = recentOrdersQuery.data ?? [];
  const topProducts = topProductsQuery.data ?? [];
  const lowStockProducts = lowStockQuery.data ?? [];

  const handleDateChange = (event) => {
    const { name, value } = event.target;

    setDateFilters((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const applyDateFilter = () => {
  if (
    dateFilters.startDate &&
    dateFilters.endDate &&
    dateFilters.startDate <= dateFilters.endDate
  ) {
    setAppliedFilters({ ...dateFilters });
  }
};

  const refreshDashboard = () => {
    overviewQuery.refetch();
    salesQuery.refetch();
    statusesQuery.refetch();
    recentOrdersQuery.refetch();
    topProductsQuery.refetch();
    lowStockQuery.refetch();
  };

  const currency = overview?.currency || sales?.currency || "NGN";

  return (
    <div className="admin-dashboard">
      <div className="dashboard-page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back. Here's what's happening in your store.</p>
        </div>

        <button
          type="button"
          className="dashboard-refresh-button"
          onClick={refreshDashboard}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Overview statistics */}
      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Store overview</h2>
            <p>Your store's current performance and inventory.</p>
          </div>
        </div>

        {overviewQuery.isLoading ? (
          <p className="dashboard-message">Loading store overview...</p>
        ) : overviewQuery.isError ? (
          <SectionMessage
            error={overviewQuery.error}
            onRetry={overviewQuery.refetch}
          />
        ) : (
          <div className="dashboard-stats-grid">
            <StatCard
              title="Total Revenue"
              value={formatDashboardCurrency(overview?.totalRevenue, currency)}
              icon={CreditCard}
              color="green"
              description="All successful payments"
            />

            <StatCard
              title="Total Orders"
              value={formatDashboardNumber(overview?.totalOrders)}
              icon={ShoppingBag}
              color="blue"
              description={`${formatDashboardNumber(overview?.paidOrders)} paid orders`}
            />

            <StatCard
              title="Total Products"
              value={formatDashboardNumber(overview?.totalProducts)}
              icon={Package}
              color="purple"
              description={`${formatDashboardNumber(overview?.publishedProducts)} published`}
            />

            <StatCard
              title="Total Customers"
              value={formatDashboardNumber(overview?.totalCustomers)}
              icon={Users}
              color="amber"
              description="Registered customers"
            />

            <StatCard
              title="Categories"
              value={formatDashboardNumber(overview?.totalCategories)}
              icon={Tags}
              color="blue"
              description={`${formatDashboardNumber(overview?.activeCategories)} active`}
            />

            <StatCard
              title="Brands"
              value={formatDashboardNumber(overview?.totalBrands)}
              icon={Package}
              color="purple"
              description={`${formatDashboardNumber(overview?.activeBrands)} active`}
            />

            <StatCard
              title="Low Stock Variants"
              value={formatDashboardNumber(overview?.lowStockVariants)}
              icon={AlertTriangle}
              color="amber"
              description={`Threshold: ${overview?.lowStockThreshold ?? 0}`}
            />

            <StatCard
              title="Out of Stock"
              value={formatDashboardNumber(overview?.outOfStockVariants)}
              icon={AlertTriangle}
              color="red"
              description="Active variants with no stock"
            />
          </div>
        )}
      </section>

      {/* Sales and order analytics */}
      <section className="dashboard-section">
        <div className="dashboard-section-heading dashboard-filter-heading">
          <div>
            <h2>Sales analytics</h2>
            <p>Review sales performance over a selected period.</p>
          </div>

          <div className="dashboard-date-filters">
            <label>
              <span>From</span>
              <input
                type="date"
                name="startDate"
                value={dateFilters.startDate}
                max={dateFilters.endDate || undefined}
                onChange={handleDateChange}
              />
            </label>

            <label>
              <span>To</span>
              <input
                type="date"
                name="endDate"
                value={dateFilters.endDate}
                min={dateFilters.startDate || undefined}
                onChange={handleDateChange}
              />
            </label>

            <button
              type="button"
              onClick={applyDateFilter}
              disabled={
                !dateFilters.startDate ||
                !dateFilters.endDate ||
                dateFilters.startDate > dateFilters.endDate
              }
            >
              Apply
            </button>
          </div>
        </div>

        <div className="dashboard-analytics-grid">
          <div className="dashboard-panel sales-panel">
            <div className="dashboard-panel-heading">
              <div>
                <h3>Sales performance</h3>
                <p>Daily revenue during the selected period</p>
              </div>
              <TrendingUp size={20} />
            </div>

            <SectionMessage
              isLoading={salesQuery.isLoading}
              error={salesQuery.error && salesQuery.isError}
              onRetry={salesQuery.refetch}
              empty={!sales?.sales?.length}
            >
              <div className="sales-summary">
                <strong>
                  {formatDashboardCurrency(sales?.totalRevenue, currency)}
                </strong>
                <span>Total revenue</span>
              </div>

              <SalesChart sales={sales?.sales} currency={currency} />

              <div className="sales-extra-stats">
                <div>
                  <strong>{formatDashboardNumber(sales?.totalPaidOrders)}</strong>
                  <span>Paid orders</span>
                </div>
                <div>
                  <strong>{formatDashboardNumber(sales?.totalUnitsSold)}</strong>
                  <span>Units sold</span>
                </div>
                <div>
                  <strong>
                    {formatDashboardCurrency(sales?.averageOrderValue, currency)}
                  </strong>
                  <span>Average order value</span>
                </div>
              </div>
            </SectionMessage>
          </div>

          <div className="dashboard-panel">
            <div className="dashboard-panel-heading">
              <div>
                <h3>Order statuses</h3>
                <p>Orders grouped by their current status</p>
              </div>
              <ShoppingBag size={20} />
            </div>

            <SectionMessage
              isLoading={statusesQuery.isLoading}
              error={statusesQuery.error && statusesQuery.isError}
              onRetry={statusesQuery.refetch}
              empty={!statuses?.length}
            >
              <OrderStatusList statuses={statuses} />
            </SectionMessage>
          </div>
        </div>
      </section>

      {/* Recent orders */}
      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Recent orders</h2>
            <p>The latest orders placed by your customers.</p>
          </div>
        </div>

        <div className="dashboard-panel dashboard-table-panel">
          <SectionMessage
            isLoading={recentOrdersQuery.isLoading}
            error={recentOrdersQuery.error && recentOrdersQuery.isError}
            onRetry={recentOrdersQuery.refetch}
            empty={!recentOrders.length}
          >
            <div className="dashboard-table-wrapper">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Order status</th>
                    <th>Payment</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.orderId}>
                      <td>
                        <strong>{order.orderNumber}</strong>
                      </td>
                      <td>{order.customerName}</td>
                      <td>{formatDashboardDate(order.orderDate)}</td>
                      <td>
                        {formatDashboardCurrency(order.totalAmount, order.currency)}
                      </td>
                      <td>
                        <span className="dashboard-status-badge">
                          {getEnumLabel(order.status, ORDER_STATUS)}
                        </span>
                      </td>
                      <td>
                        <span className="dashboard-status-badge">
                          {getEnumLabel(order.paymentStatus, PAYMENT_STATUS)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionMessage>
        </div>
      </section>

      {/* Top products and inventory alerts */}
      <section className="dashboard-section">
        <div className="dashboard-two-column">
          <div className="dashboard-panel">
            <div className="dashboard-panel-heading">
              <div>
                <h3>Top-selling products</h3>
                <p>Products with the highest sales in this period.</p>
              </div>
              <ArrowUpRight size={20} />
            </div>

            <SectionMessage
              isLoading={topProductsQuery.isLoading}
              error={topProductsQuery.error && topProductsQuery.isError}
              onRetry={topProductsQuery.refetch}
              empty={!topProducts.length}
            >
              <div className="dashboard-product-list">
                {topProducts.map((product) => (
                  <div className="dashboard-product-row" key={product.productId}>
                    <div className="dashboard-product-image">
                      {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.productName} />
                      ) : (
                        <Package size={22} />
                      )}
                    </div>

                    <div className="dashboard-product-info">
                      <strong>{product.productName}</strong>
                      <span>
                        {formatDashboardNumber(product.unitsSold)} units sold
                      </span>
                    </div>

                    <strong className="dashboard-product-sales">
                      {formatDashboardCurrency(
                        product.productSalesAmount,
                        product.currency
                      )}
                    </strong>
                  </div>
                ))}
              </div>
            </SectionMessage>
          </div>

          <div className="dashboard-panel">
            <div className="dashboard-panel-heading">
              <div>
                <h3>Inventory alerts</h3>
                <p>Products that need your attention.</p>
              </div>
              <AlertTriangle size={20} />
            </div>

            <SectionMessage
              isLoading={lowStockQuery.isLoading}
              error={lowStockQuery.error && lowStockQuery.isError}
              onRetry={lowStockQuery.refetch}
              empty={!lowStockProducts.length}
            >
              <div className="dashboard-inventory-list">
                {lowStockProducts.map((item) => (
                  <div
                    className="dashboard-inventory-row"
                    key={item.productVariantId}
                  >
                    <div>
                      <strong>{item.productName}</strong>
                      <span>
                        {item.variantName || item.sku}
                      </span>
                    </div>

                    <span
                      className={
                        item.isOutOfStock
                          ? "stock-label stock-out"
                          : "stock-label stock-low"
                      }
                    >
                      {item.isOutOfStock
                        ? "Out of stock"
                        : `${item.stockQuantity} left`}
                    </span>
                  </div>
                ))}
              </div>
            </SectionMessage>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
