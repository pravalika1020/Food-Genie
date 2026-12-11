const OrderDetails = ({ order, onClose }) => {
  if (!order) {
    return null;
  }

  const formatCurrency = (value) => {
    return `₹${Number(value || 0).toLocaleString("en-IN")}`;
  };

  const getValue = (...values) => {
    for (const value of values) {
      if (
        value !== undefined &&
        value !== null &&
        value !== ""
      ) {
        return value;
      }
    }

    return "-";
  };

  const customer =
    order.user?.name ||
    order.customer?.name ||
    order.customerName ||
    "-";

  const customerEmail =
    order.user?.email ||
    order.customer?.email ||
    order.customerEmail ||
    "-";

  const customerPhone =
    order.user?.phone ||
    order.customer?.phone ||
    order.customerPhone ||
    "-";

  const restaurant =
    order.restaurant?.name ||
    order.restaurantName ||
    "-";

  const status =
    order.status ||
    order.orderStatus ||
    "Pending";

  const items = Array.isArray(order.items)
    ? order.items
    : Array.isArray(order.orderItems)
      ? order.orderItems
      : [];

  const subtotal = getValue(
    order.subtotal,
    order.pricing?.subtotal
  );

  const deliveryFee = getValue(
    order.deliveryFee,
    order.pricing?.deliveryFee,
    0
  );

  const discount = getValue(
    order.discount,
    order.pricing?.discount,
    0
  );

  const platformFee = getValue(
    order.platformFee,
    order.pricing?.platformFee,
    10
  );

  const total = getValue(
    order.total,
    order.totalAmount,
    order.pricing?.total
  );

  const address =
    order.deliveryAddress ||
    order.address ||
    order.shippingAddress;

  const addressText =
    typeof address === "string"
      ? address
      : address
        ? [
            address.addressLine1,
            address.addressLine2,
            address.city,
            address.state,
            address.pincode ||
              address.postalCode,
          ]
            .filter(Boolean)
            .join(", ")
        : "-";

  const getItemName = (item) =>
    item.food?.name ||
    item.foodName ||
    item.name ||
    "Food item";

  const getItemPrice = (item) =>
    item.price ??
    item.unitPrice ??
    item.food?.price ??
    0;

  const getItemQuantity = (item) =>
    item.quantity ?? 1;

  return (
    <div className="cc-order-details">
      <div className="cc-order-details-header">
        <div>
          <h2>
            Order #
            {getValue(
              order.orderNumber,
              order.orderId,
              order._id
            )}
          </h2>

          <p>Order details and customer information</p>
        </div>

        {typeof onClose === "function" ? (
          <button
            type="button"
            className="cc-modal-close"
            onClick={onClose}
            aria-label="Close order details"
          >
            ×
          </button>
        ) : null}
      </div>

      <div className="cc-order-status-section">
        <span className="cc-order-status-label">
          Status
        </span>

        <span className="cc-order-status">
          {status}
        </span>
      </div>

      <div className="cc-order-details-grid">
        <section className="cc-order-info-card">
          <h3>Customer</h3>

          <p>
            <strong>Name:</strong> {customer}
          </p>

          <p>
            <strong>Email:</strong> {customerEmail}
          </p>

          <p>
            <strong>Phone:</strong> {customerPhone}
          </p>
        </section>

        <section className="cc-order-info-card">
          <h3>Restaurant</h3>

          <p>{restaurant}</p>
        </section>

        <section className="cc-order-info-card">
          <h3>Delivery Address</h3>

          <p>{addressText}</p>
        </section>

        <section className="cc-order-info-card">
          <h3>Payment</h3>

          <p>
            <strong>Method:</strong>{" "}
            {getValue(
              order.paymentMethod,
              order.payment?.method
            )}
          </p>

          <p>
            <strong>Status:</strong>{" "}
            {getValue(
              order.paymentStatus,
              order.payment?.status
            )}
          </p>
        </section>
      </div>

      <section className="cc-order-items">
        <h3>Order Items</h3>

        {items.length === 0 ? (
          <p>No order items available.</p>
        ) : (
          <div className="cc-order-items-list">
            {items.map((item, index) => {
              const quantity =
                getItemQuantity(item);

              const price =
                Number(getItemPrice(item));

              return (
                <div
                  className="cc-order-item"
                  key={
                    item._id ||
                    item.id ||
                    `item-${index}`
                  }
                >
                  <div>
                    <strong>
                      {getItemName(item)}
                    </strong>

                    <span>
                      Qty: {quantity}
                    </span>
                  </div>

                  <strong>
                    {formatCurrency(
                      price * quantity
                    )}
                  </strong>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="cc-order-summary">
        <h3>Order Summary</h3>

        <div>
          <span>Subtotal</span>
          <strong>
            {formatCurrency(subtotal)}
          </strong>
        </div>

        <div>
          <span>Delivery Fee</span>
          <strong>
            {formatCurrency(deliveryFee)}
          </strong>
        </div>

        <div>
          <span>Discount</span>
          <strong>
            -{formatCurrency(discount)}
          </strong>
        </div>

        <div>
          <span>CraveCraft Platform Fee</span>
          <strong>
            {formatCurrency(platformFee)}
          </strong>
        </div>

        <div className="cc-order-total">
          <span>Total</span>
          <strong>
            {formatCurrency(total)}
          </strong>
        </div>
      </section>
    </div>
  );
};

export default OrderDetails;