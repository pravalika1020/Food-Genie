import { useEffect, useMemo, useState } from "react";
import apiClient from "../services/api";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  const loadOrders = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiClient.get("/admin/orders");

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
          "Unable to load orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const getOrderId = (order) =>
    order.orderNumber ||
    order.orderId ||
    order._id ||
    order.id ||
    "-";

  const getCustomerName = (order) =>
    order.user?.name ||
    order.customer?.name ||
    order.customerName ||
    order.userName ||
    "Guest";

  const getRestaurantName = (order) =>
    order.restaurant?.name ||
    order.restaurantName ||
    "-";

  const getStatus = (order) =>
    order.status ||
    order.orderStatus ||
    "Pending";

  const getPaymentStatus = (order) =>
    order.paymentStatus ||
    order.payment?.status ||
    "Pending";

  const getTotal = (order) =>
    order.totalAmount ??
    order.grandTotal ??
    order.total ??
    0;

  const getItemsCount = (order) => {
    if (Array.isArray(order.items)) {
      return order.items.reduce(
        (total, item) =>
          total +
          Number(
            item.quantity ??
              item.qty ??
              1
          ),
        0
      );
    }

    return Number(
      order.itemsCount ??
        order.itemCount ??
        0
    );
  };

  const formatCurrency = (value) =>
    `₹${Number(value || 0).toLocaleString(
      "en-IN"
    )}`;

  const formatDate = (value) => {
    if (!value) {
      return "-";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "-";
    }

    return date.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const filteredOrders = useMemo(() => {
    const normalizedSearch =
      search.trim().toLowerCase();

    return orders.filter((order) => {
      const status =
        String(getStatus(order)).toLowerCase();

      const matchesStatus =
        statusFilter === "all" ||
        status === statusFilter.toLowerCase();

      if (!normalizedSearch) {
        return matchesStatus;
      }

      const searchableText = [
        getOrderId(order),
        getCustomerName(order),
        getRestaurantName(order),
        getStatus(order),
        getPaymentStatus(order),
      ]
        .join(" ")
        .toLowerCase();

      return (
        matchesStatus &&
        searchableText.includes(
          normalizedSearch
        )
      );
    });
  }, [orders, search, statusFilter]);

  return (
    <div className="cc-page">
      <div className="cc-page-header">
        <div>
          <h1>Orders</h1>
          <p>
            Monitor and manage all CraveCraft
            customer orders.
          </p>
        </div>

        <button
          type="button"
          className="cc-button cc-button-secondary"
          onClick={loadOrders}
          disabled={loading}
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {error ? (
        <div
          className="cc-form-error"
          role="alert"
        >
          {error}
        </div>
      ) : null}

      <div className="cc-content-card">
        <div className="cc-content-card-header">
          <div>
            <h2>All Orders</h2>
            <p>
              Showing {filteredOrders.length} of{" "}
              {orders.length} orders
            </p>
          </div>
        </div>

        <div className="cc-page-toolbar">
          <input
            type="search"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search order, customer or restaurant..."
            aria-label="Search orders"
          />

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            aria-label="Filter orders by status"
          >
            <option value="all">
              All Statuses
            </option>
            <option value="pending">
              Pending
            </option>
            <option value="confirmed">
              Confirmed
            </option>
            <option value="preparing">
              Preparing
            </option>
            <option value="ready">
              Ready
            </option>
            <option value="picked_up">
              Picked Up
            </option>
            <option value="out_for_delivery">
              Out for Delivery
            </option>
            <option value="delivered">
              Delivered
            </option>
            <option value="cancelled">
              Cancelled
            </option>
          </select>
        </div>

        {loading ? (
          <div className="cc-page-loading">
            Loading orders...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="cc-page-empty">
            No orders found.
          </div>
        ) : (
          <div className="cc-table-wrapper">
            <table className="cc-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Restaurant</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => {
                  const id =
                    order._id ||
                    order.id ||
                    getOrderId(order);

                  const status =
                    getStatus(order);

                  const paymentStatus =
                    getPaymentStatus(order);

                  return (
                    <tr key={id}>
                      <td>
                        <strong>
                          #{getOrderId(order)}
                        </strong>
                      </td>

                      <td>
                        {getCustomerName(order)}
                      </td>

                      <td>
                        {getRestaurantName(order)}
                      </td>

                      <td>
                        {getItemsCount(order)}
                      </td>

                      <td>
                        <strong>
                          {formatCurrency(
                            getTotal(order)
                          )}
                        </strong>
                      </td>

                      <td>
                        {paymentStatus}
                      </td>

                      <td>
                        <span
                          className={String(
                            status
                          )
                            .toLowerCase()
                            .replace(
                              /\s+/g,
                              "-"
                            )}
                        >
                          {status}
                        </span>
                      </td>

                      <td>
                        {formatDate(
                          order.createdAt ||
                            order.created_at
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;