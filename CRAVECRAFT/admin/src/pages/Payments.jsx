import { useEffect, useMemo, useState } from "react";

import apiClient from "../services/api";

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  const loadPayments = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiClient.get(
        "/admin/payments"
      );

      const data =
        response.data?.data ??
        response.data?.payments ??
        response.data ??
        [];

      setPayments(Array.isArray(data) ? data : []);
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to load payments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, []);

  const getPaymentId = (payment) =>
    payment.paymentId ||
    payment.transactionId ||
    payment._id ||
    payment.id ||
    "-";

  const getOrderId = (payment) =>
    payment.order?.orderNumber ||
    payment.order?.orderId ||
    payment.orderNumber ||
    payment.orderId ||
    payment.order?._id ||
    "-";

  const getCustomerName = (payment) =>
    payment.user?.name ||
    payment.customer?.name ||
    payment.customerName ||
    payment.userName ||
    "Guest";

  const getMethod = (payment) =>
    payment.method ||
    payment.paymentMethod ||
    payment.gateway ||
    "Unknown";

  const getStatus = (payment) =>
    payment.status ||
    payment.paymentStatus ||
    "Pending";

  const getAmount = (payment) =>
    payment.amount ??
    payment.totalAmount ??
    payment.paidAmount ??
    0;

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

  const filteredPayments = useMemo(() => {
    const normalizedSearch =
      search.trim().toLowerCase();

    return payments.filter((payment) => {
      const status =
        String(getStatus(payment)).toLowerCase();

      const matchesStatus =
        statusFilter === "all" ||
        status === statusFilter.toLowerCase();

      if (!normalizedSearch) {
        return matchesStatus;
      }

      const searchableText = [
        getPaymentId(payment),
        getOrderId(payment),
        getCustomerName(payment),
        getMethod(payment),
        getStatus(payment),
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
  }, [payments, search, statusFilter]);

  const summary = useMemo(() => {
    return payments.reduce(
      (result, payment) => {
        const amount = Number(
          getAmount(payment)
        );

        const status =
          String(
            getStatus(payment)
          ).toLowerCase();

        result.total += amount;

        if (
          status === "paid" ||
          status === "completed" ||
          status === "success" ||
          status === "successful"
        ) {
          result.successful += amount;
          result.successfulCount += 1;
        }

        if (
          status === "failed" ||
          status === "failure"
        ) {
          result.failed += amount;
          result.failedCount += 1;
        }

        return result;
      },
      {
        total: 0,
        successful: 0,
        successfulCount: 0,
        failed: 0,
        failedCount: 0,
      }
    );
  }, [payments]);

  return (
    <div className="cc-page">
      <div className="cc-page-header">
        <div>
          <h1>Payments</h1>
          <p>
            Monitor customer payments and
            transaction activity.
          </p>
        </div>

        <button
          type="button"
          className="cc-button cc-button-secondary"
          onClick={loadPayments}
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

      <div className="cc-dashboard-grid">
        <div className="cc-stat-card">
          <span>Total Payment Value</span>
          <strong>
            {formatCurrency(summary.total)}
          </strong>
        </div>

        <div className="cc-stat-card">
          <span>Successful Payments</span>
          <strong>
            {summary.successfulCount}
          </strong>
          <small>
            {formatCurrency(
              summary.successful
            )}
          </small>
        </div>

        <div className="cc-stat-card">
          <span>Failed Payments</span>
          <strong>
            {summary.failedCount}
          </strong>
          <small>
            {formatCurrency(summary.failed)}
          </small>
        </div>
      </div>

      <div className="cc-content-card">
        <div className="cc-content-card-header">
          <div>
            <h2>Payment Transactions</h2>
            <p>
              Showing {filteredPayments.length} of{" "}
              {payments.length} payments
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
            placeholder="Search payment, order or customer..."
            aria-label="Search payments"
          />

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            aria-label="Filter payments by status"
          >
            <option value="all">
              All Statuses
            </option>
            <option value="paid">Paid</option>
            <option value="completed">
              Completed
            </option>
            <option value="successful">
              Successful
            </option>
            <option value="pending">
              Pending
            </option>
            <option value="failed">
              Failed
            </option>
            <option value="refunded">
              Refunded
            </option>
          </select>
        </div>

        {loading ? (
          <div className="cc-page-loading">
            Loading payments...
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="cc-page-empty">
            No payments found.
          </div>
        ) : (
          <div className="cc-table-wrapper">
            <table className="cc-table">
              <thead>
                <tr>
                  <th>Payment ID</th>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Method</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {filteredPayments.map(
                  (payment) => {
                    const id =
                      payment._id ||
                      payment.id ||
                      getPaymentId(payment);

                    const status =
                      getStatus(payment);

                    return (
                      <tr key={id}>
                        <td>
                          <strong>
                            {getPaymentId(
                              payment
                            )}
                          </strong>
                        </td>

                        <td>
                          #{getOrderId(payment)}
                        </td>

                        <td>
                          {getCustomerName(
                            payment
                          )}
                        </td>

                        <td>
                          {getMethod(payment)}
                        </td>

                        <td>
                          <strong>
                            {formatCurrency(
                              getAmount(payment)
                            )}
                          </strong>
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
                            payment.createdAt ||
                              payment.paidAt ||
                              payment.created_at
                          )}
                        </td>
                      </tr>
                    );
                  }
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Payments;