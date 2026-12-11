import React from "react";

function OrderCard({
  order,
  onClick,
  onStatusChange,
  loading = false,
}) {
  if (!order) {
    return null;
  }

  const orderId = order._id || order.id || "N/A";

  const customerName =
    order.customer?.name ||
    order.user?.name ||
    order.customerName ||
    "Customer";

  const customerPhone =
    order.customer?.phone ||
    order.user?.phone ||
    order.customerPhone ||
    "";

  const items = order.items || [];

  const status = (
    order.status ||
    "pending"
  ).toLowerCase();

  const totalAmount =
    order.totalAmount ??
    order.total ??
    order.amount ??
    0;

  const itemCount = items.reduce(
    (total, item) =>
      total + Number(item.quantity || 1),
    0
  );

  const createdAt = order.createdAt
    ? new Date(order.createdAt).toLocaleString([], {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Recently";

  const statusLabels = {
    pending: "Pending",
    confirmed: "Confirmed",
    preparing: "Preparing",
    ready: "Ready",
    picked_up: "Picked Up",
    out_for_delivery: "Out for Delivery",
    delivered: "Delivered",
    cancelled: "Cancelled",
  };

  const statusLabel =
    statusLabels[status] || status;

  const handleStatusChange = (nextStatus) => {
    if (loading || !onStatusChange) {
      return;
    }

    onStatusChange(order, nextStatus);
  };

  return (
    <div
      className={`order-card order-card--${status}`}
      onClick={() => onClick?.(order)}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(event) => {
        if (
          onClick &&
          (event.key === "Enter" ||
            event.key === " ")
        ) {
          event.preventDefault();
          onClick(order);
        }
      }}
    >
      <div className="order-card__header">
        <div>
          <span className="order-card__label">
            ORDER
          </span>

          <h3>
            #{String(orderId).slice(-8)}
          </h3>
        </div>

        <div className="order-card__header-right">
          <span
            className={`order-card__status order-card__status--${status}`}
          >
            {statusLabel}
          </span>

          <span className="order-card__time">
            {createdAt}
          </span>
        </div>
      </div>

      <div className="order-card__customer">
        <div>
          <strong>{customerName}</strong>

          {customerPhone && (
            <span>{customerPhone}</span>
          )}
        </div>

        <span>
          {itemCount}{" "}
          {itemCount === 1 ? "item" : "items"}
        </span>
      </div>

      <div className="order-card__items">
        {items.length > 0 ? (
          items.map((item, index) => {
            const name =
              item.food?.name ||
              item.name ||
              "Food item";

            const quantity =
              Number(item.quantity) || 1;

            const price =
              Number(item.price) || 0;

            return (
              <div
                className="order-card__item"
                key={
                  item._id ||
                  item.id ||
                  index
                }
              >
                <span>
                  {quantity} × {name}
                </span>

                <span>
                  ₹{(price * quantity).toFixed(2)}
                </span>
              </div>
            );
          })
        ) : (
          <p className="order-card__empty">
            No item details available.
          </p>
        )}
      </div>

      <div className="order-card__summary">
        <div>
          <span>Payment</span>
          <strong>
            {order.paymentMethod ||
              "Online"}
          </strong>
        </div>

        <div>
          <span>Total</span>
          <strong>
            ₹{Number(totalAmount).toFixed(2)}
          </strong>
        </div>
      </div>

      <div
        className="order-card__actions"
        onClick={(event) =>
          event.stopPropagation()
        }
      >
        {status === "pending" && (
          <>
            <button
              type="button"
              className="order-card__button order-card__button--reject"
              onClick={() =>
                handleStatusChange("cancelled")
              }
              disabled={loading}
            >
              Reject
            </button>

            <button
              type="button"
              className="order-card__button order-card__button--primary"
              onClick={() =>
                handleStatusChange("confirmed")
              }
              disabled={loading}
            >
              {loading
                ? "Processing..."
                : "Accept Order"}
            </button>
          </>
        )}

        {status === "confirmed" && (
          <button
            type="button"
            className="order-card__button order-card__button--primary"
            onClick={() =>
              handleStatusChange("preparing")
            }
            disabled={loading}
          >
            Start Preparing
          </button>
        )}

        {status === "preparing" && (
          <button
            type="button"
            className="order-card__button order-card__button--primary"
            onClick={() =>
              handleStatusChange("ready")
            }
            disabled={loading}
          >
            Mark Ready
          </button>
        )}

        {status === "ready" && (
          <span className="order-card__ready-message">
            Waiting for delivery partner
          </span>
        )}

        {status === "delivered" && (
          <span className="order-card__completed">
            ✓ Order Completed
          </span>
        )}

        {status === "cancelled" && (
          <span className="order-card__cancelled">
            Order Cancelled
          </span>
        )}
      </div>
    </div>
  );
}

export default OrderCard;