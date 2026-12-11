import React from "react";

function NewOrderCard({
  order,
  onAccept,
  onReject,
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

  const items = order.items || [];

  const totalAmount =
    order.totalAmount ??
    order.total ??
    order.amount ??
    0;

  const itemCount = items.reduce(
    (total, item) => total + Number(item.quantity || 1),
    0
  );

  const createdAt = order.createdAt
    ? new Date(order.createdAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Just now";

  return (
    <div className="new-order-card">
      <div className="new-order-card__header">
        <div>
          <span className="new-order-card__badge">
            NEW ORDER
          </span>

          <h3>#{String(orderId).slice(-8)}</h3>
        </div>

        <span className="new-order-card__time">
          {createdAt}
        </span>
      </div>

      <div className="new-order-card__customer">
        <strong>{customerName}</strong>
        <span>
          {itemCount} {itemCount === 1 ? "item" : "items"}
        </span>
      </div>

      <div className="new-order-card__items">
        {items.length > 0 ? (
          items.map((item, index) => {
            const name =
              item.food?.name ||
              item.name ||
              "Food item";

            const quantity = item.quantity || 1;

            return (
              <div
                className="new-order-card__item"
                key={item._id || item.id || index}
              >
                <span>
                  {quantity} × {name}
                </span>

                {item.price !== undefined && (
                  <span>
                    ₹
                    {Number(item.price) *
                      Number(quantity)}
                  </span>
                )}
              </div>
            );
          })
        ) : (
          <p className="new-order-card__empty">
            No item details available.
          </p>
        )}
      </div>

      <div className="new-order-card__footer">
        <div>
          <span>Total</span>
          <strong>₹{Number(totalAmount).toFixed(2)}</strong>
        </div>

        <div className="new-order-card__actions">
          <button
            type="button"
            className="new-order-card__reject"
            onClick={() => onReject?.(order)}
            disabled={loading}
          >
            Reject
          </button>

          <button
            type="button"
            className="new-order-card__accept"
            onClick={() => onAccept?.(order)}
            disabled={loading}
          >
            {loading ? "Processing..." : "Accept Order"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default NewOrderCard;