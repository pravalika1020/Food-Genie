import { useEffect, useMemo, useState } from "react";

import apiClient from "../services/api";

const Revenue = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("30");

  const loadRevenue = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiClient.get(
        "/admin/orders"
      );

      const data =
        response.data?.data ??
        response.data?.orders ??
        response.data ??
        [];

      setOrders(Array.isArray(data) ? data : []);
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to load revenue data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRevenue();
  }, []);

  const getStatus = (order) =>
    String(
      order.status ||
        order.orderStatus ||
        ""
    ).toLowerCase();

  const getTotal = (order) =>
    Number(
      order.totalAmount ??
        order.grandTotal ??
        order.total ??
        0
    );

  const getPlatformFee = (order) =>
    Number(
      order.platformFee ??
        order.cravecraftPlatformFee ??
        0
    );

  const getDeliveryFee = (order) =>
    Number(
      order.deliveryFee ??
        order.deliveryCharges ??
        0
    );

  const getDiscount = (order) =>
    Number(
      order.discountAmount ??
        order.discount ??
        0
    );

  const isCompleted = (order) =>
    [
      "delivered",
      "completed",
    ].includes(getStatus(order));

  const filteredOrders = useMemo(() => {
    const days = Number(period);

    if (!days) {
      return orders;
    }

    const cutoff = new Date();

    cutoff.setDate(
      cutoff.getDate() - days
    );

    return orders.filter((order) => {
      const createdAt =
        order.createdAt ||
        order.created_at ||
        order.date;

      if (!createdAt) {
        return true;
      }

      const date = new Date(createdAt);

      return (
        !Number.isNaN(date.getTime()) &&
        date >= cutoff
      );
    });
  }, [orders, period]);

  const revenue = useMemo(() => {
    return filteredOrders.reduce(
      (result, order) => {
        if (!isCompleted(order)) {
          return result;
        }

        const total = getTotal(order);
        const platformFee =
          getPlatformFee(order);
        const deliveryFee =
          getDeliveryFee(order);
        const discount =
          getDiscount(order);

        result.gross += total;
        result.platformFees += platformFee;
        result.deliveryFees += deliveryFee;
        result.discounts += discount;
        result.orders += 1;

        return result;
      },
      {
        gross: 0,
        platformFees: 0,
        deliveryFees: 0,
        discounts: 0,
        orders: 0,
      }
    );
  }, [filteredOrders]);

  const averageOrderValue =
    revenue.orders > 0
      ? revenue.gross / revenue.orders
      : 0;

  const formatCurrency = (value) =>
    `₹${Number(value || 0).toLocaleString(
      "en-IN",
      {
        maximumFractionDigits: 2,
      }
    )}`;

  const formatDate = (value) => {
    if (!value) {
      return "-";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "-";
    }

    return date.toLocaleDateString("en-IN");
  };

  const dailyRevenue = useMemo(() => {
    const grouped = {};

    filteredOrders.forEach((order) => {
      if (!isCompleted(order)) {
        return;
      }

      const createdAt =
        order.createdAt ||
        order.created_at ||
        order.date;

      if (!createdAt) {
        return;
      }

      const date = new Date(createdAt);

      if (Number.isNaN(date.getTime())) {
        return;
      }

      const key = date
        .toISOString()
        .slice(0, 10);

      grouped[key] =
        (grouped[key] || 0) +
        getTotal(order);
    });

    return Object.entries(grouped)
      .sort(([first], [second]) =>
        first.localeCompare(second)
      )
      .map(([date, amount]) => ({
        date,
        amount,
      }));
  }, [filteredOrders]);

  return (
    <div className="cc-page">
      <div className="cc-page-header">
        <div>
          <h1>Revenue</h1>
          <p>
            Track CraveCraft revenue,
            platform fees and completed orders.
          </p>
        </div>

        <div className="cc-page-actions">
          <select
            value={period}
            onChange={(event) =>
              setPeriod(event.target.value)
            }
            aria-label="Revenue period"
          >
            <option value="7">
              Last 7 days
            </option>
            <option value="30">
              Last 30 days
            </option>
            <option value="90">
              Last 90 days
            </option>
            <option value="365">
              Last 365 days
            </option>
          </select>

          <button
            type="button"
            className="cc-button cc-button-secondary"
            onClick={loadRevenue}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>
      </div>

      {error ? (
        <div
          className="cc-form-error"
          role="alert"
        >
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="cc-page-loading">
          Loading revenue...
        </div>
      ) : (
        <>
          <div className="cc-dashboard-grid">
            <div className="cc-stat-card">
              <span>
                Completed Order Revenue
              </span>
              <strong>
                {formatCurrency(
                  revenue.gross
                )}
              </strong>
            </div>

            <div className="cc-stat-card">
              <span>
                CraveCraft Platform Fees
              </span>
              <strong>
                {formatCurrency(
                  revenue.platformFees
                )}
              </strong>
            </div>

            <div className="cc-stat-card">
              <span>Delivery Fees</span>
              <strong>
                {formatCurrency(
                  revenue.deliveryFees
                )}
              </strong>
            </div>

            <div className="cc-stat-card">
              <span>Average Order Value</span>
              <strong>
                {formatCurrency(
                  averageOrderValue
                )}
              </strong>
            </div>
          </div>

          <div className="cc-content-card">
            <div className="cc-content-card-header">
              <div>
                <h2>
                  Revenue Summary
                </h2>
                <p>
                  Based on{" "}
                  {revenue.orders} completed
                  order
                  {revenue.orders === 1
                    ? ""
                    : "s"}{" "}
                  in the selected period.
                </p>
              </div>
            </div>

            <div className="cc-details-grid">
              <div>
                <span>
                  Completed Orders
                </span>
                <strong>
                  {revenue.orders.toLocaleString(
                    "en-IN"
                  )}
                </strong>
              </div>

              <div>
                <span>
                  Gross Order Revenue
                </span>
                <strong>
                  {formatCurrency(
                    revenue.gross
                  )}
                </strong>
              </div>

              <div>
                <span>
                  Platform Fees
                </span>
                <strong>
                  {formatCurrency(
                    revenue.platformFees
                  )}
                </strong>
              </div>

              <div>
                <span>
                  Delivery Fees
                </span>
                <strong>
                  {formatCurrency(
                    revenue.deliveryFees
                  )}
                </strong>
              </div>

              <div>
                <span>
                  Discounts Applied
                </span>
                <strong>
                  {formatCurrency(
                    revenue.discounts
                  )}
                </strong>
              </div>

              <div>
                <span>
                  Average Order Value
                </span>
                <strong>
                  {formatCurrency(
                    averageOrderValue
                  )}
                </strong>
              </div>
            </div>
          </div>

          <div className="cc-content-card">
            <div className="cc-content-card-header">
              <div>
                <h2>
                  Daily Revenue
                </h2>
                <p>
                  Completed-order revenue
                  grouped by date.
                </p>
              </div>
            </div>

            {dailyRevenue.length === 0 ? (
              <div className="cc-page-empty">
                No revenue data found for
                this period.
              </div>
            ) : (
              <div className="cc-table-wrapper">
                <table className="cc-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Revenue</th>
                    </tr>
                  </thead>

                  <tbody>
                    {dailyRevenue.map(
                      (item) => (
                        <tr
                          key={item.date}
                        >
                          <td>
                            {formatDate(
                              item.date
                            )}
                          </td>

                          <td>
                            <strong>
                              {formatCurrency(
                                item.amount
                              )}
                            </strong>
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Revenue;