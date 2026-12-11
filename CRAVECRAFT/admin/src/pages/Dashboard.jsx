import { useEffect, useState } from "react";

import {
  getDashboard,
  getAnalytics,
} from "../api/dashboardApi";

import OrdersChart from "../components/dashboard/OrdersChart";
import RevenueChart from "../components/dashboard/RevenueChart";
import SalesChart from "../components/dashboard/SalesChart";
import StatCard from "../components/dashboard/StatCard";

const formatCurrency = (value) => {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
};

const formatNumber = (value) => {
  return Number(value || 0).toLocaleString("en-IN");
};

const getData = (response) => {
  return (
    response?.data ??
    response?.dashboard ??
    response?.analytics ??
    response ??
    {}
  );
};

const Dashboard = () => {
  const [dashboard, setDashboard] = useState({});
  const [analytics, setAnalytics] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const [dashboardResponse, analyticsResponse] =
        await Promise.all([
          getDashboard(),
          getAnalytics(),
        ]);

      setDashboard(getData(dashboardResponse));
      setAnalytics(getData(analyticsResponse));
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="cc-page">
        <div className="cc-page-header">
          <div>
            <h1>Dashboard</h1>
            <p>
              Welcome to the CraveCraft admin dashboard.
            </p>
          </div>
        </div>

        <div className="cc-page-loading">
          Loading dashboard...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="cc-page">
        <div className="cc-page-header">
          <div>
            <h1>Dashboard</h1>
            <p>
              Welcome to the CraveCraft admin dashboard.
            </p>
          </div>
        </div>

        <div className="cc-page-error" role="alert">
          <p>{error}</p>

          <button
            type="button"
            className="cc-button cc-button-primary"
            onClick={loadDashboard}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const totalUsers =
    dashboard.totalUsers ??
    dashboard.usersCount ??
    dashboard.users?.total ??
    0;

  const totalRestaurants =
    dashboard.totalRestaurants ??
    dashboard.restaurantsCount ??
    dashboard.restaurants?.total ??
    0;

  const totalOrders =
    dashboard.totalOrders ??
    dashboard.ordersCount ??
    dashboard.orders?.total ??
    0;

  const totalRevenue =
    dashboard.totalRevenue ??
    dashboard.revenue ??
    dashboard.sales ??
    0;

  const pendingOrders =
    dashboard.pendingOrders ??
    dashboard.orders?.pending ??
    0;

  const activeRestaurants =
    dashboard.activeRestaurants ??
    dashboard.restaurants?.active ??
    0;

  const deliveryPartners =
    dashboard.deliveryPartners ??
    dashboard.totalDeliveryPartners ??
    0;

  const averageOrderValue =
    dashboard.averageOrderValue ??
    analytics.averageOrderValue ??
    0;

  const ordersChartData =
    dashboard.ordersChart ??
    dashboard.orderChart ??
    analytics.ordersChart ??
    analytics.orderChart ??
    [];

  const revenueChartData =
    dashboard.revenueChart ??
    analytics.revenueChart ??
    [];

  const salesChartData =
    dashboard.salesChart ??
    analytics.salesChart ??
    [];

  const normalizedOrdersData =
    Array.isArray(ordersChartData)
      ? ordersChartData
      : [];

  const normalizedRevenueData =
    Array.isArray(revenueChartData)
      ? revenueChartData
      : [];

  const normalizedSalesData =
    Array.isArray(salesChartData)
      ? salesChartData
      : [];

  return (
    <div className="cc-page">
      <div className="cc-page-header">
        <div>
          <h1>Dashboard</h1>
          <p>
            Monitor CraveCraft's platform activity
            and performance.
          </p>
        </div>

        <button
          type="button"
          className="cc-button cc-button-primary"
          onClick={loadDashboard}
        >
          Refresh
        </button>
      </div>

      <div className="cc-stats-grid">
        <StatCard
          title="Total Users"
          value={formatNumber(totalUsers)}
          subtitle="Registered customers"
          icon="U"
        />

        <StatCard
          title="Restaurants"
          value={formatNumber(totalRestaurants)}
          subtitle={`${formatNumber(
            activeRestaurants
          )} active`}
          icon="R"
        />

        <StatCard
          title="Total Orders"
          value={formatNumber(totalOrders)}
          subtitle={`${formatNumber(
            pendingOrders
          )} pending`}
          icon="O"
        />

        <StatCard
          title="Total Revenue"
          value={formatCurrency(totalRevenue)}
          subtitle="Platform order revenue"
          icon="₹"
        />

        <StatCard
          title="Delivery Partners"
          value={formatNumber(deliveryPartners)}
          subtitle="Registered delivery partners"
          icon="D"
        />

        <StatCard
          title="Average Order"
          value={formatCurrency(averageOrderValue)}
          subtitle="Average order value"
          icon="A"
        />
      </div>

      <div className="cc-dashboard-charts">
        <OrdersChart data={normalizedOrdersData} />

        <RevenueChart data={normalizedRevenueData} />

        <SalesChart data={normalizedSalesData} />
      </div>

      <div className="cc-dashboard-summary">
        <div className="cc-content-card">
          <div className="cc-content-card-header">
            <div>
              <h2>Platform Summary</h2>
              <p>
                Current CraveCraft platform statistics.
              </p>
            </div>
          </div>

          <div className="cc-summary-list">
            <div>
              <span>Total Users</span>
              <strong>
                {formatNumber(totalUsers)}
              </strong>
            </div>

            <div>
              <span>Total Restaurants</span>
              <strong>
                {formatNumber(totalRestaurants)}
              </strong>
            </div>

            <div>
              <span>Total Orders</span>
              <strong>
                {formatNumber(totalOrders)}
              </strong>
            </div>

            <div>
              <span>Total Revenue</span>
              <strong>
                {formatCurrency(totalRevenue)}
              </strong>
            </div>

            <div>
              <span>Pending Orders</span>
              <strong>
                {formatNumber(pendingOrders)}
              </strong>
            </div>

            <div>
              <span>Delivery Partners</span>
              <strong>
                {formatNumber(deliveryPartners)}
              </strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;