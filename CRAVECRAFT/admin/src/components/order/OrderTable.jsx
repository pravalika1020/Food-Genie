import Table from "../common/Table";

const formatCurrency = (value) => {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
};

const getStatusClass = (status) => {
  const normalized = String(status || "")
    .toLowerCase()
    .replace(/\s+/g, "-");

  return `cc-order-status-${normalized || "pending"}`;
};

const OrderTable = ({
  orders = [],
  loading = false,
  onView,
  onStatusChange,
}) => {
  const columns = [
    {
      key: "orderNumber",
      label: "Order",
      render: (order) => (
        <strong>
          {order.orderNumber ||
            order.orderId ||
            order._id ||
            "-"}
        </strong>
      ),
    },
    {
      key: "customer",
      label: "Customer",
      render: (order) =>
        order.user?.name ||
        order.customer?.name ||
        order.customerName ||
        "-",
    },
    {
      key: "restaurant",
      label: "Restaurant",
      render: (order) =>
        order.restaurant?.name ||
        order.restaurantName ||
        "-",
    },
    {
      key: "total",
      label: "Total",
      render: (order) =>
        formatCurrency(
          order.total ??
            order.totalAmount ??
            order.pricing?.total
        ),
    },
    {
      key: "paymentStatus",
      label: "Payment",
      render: (order) =>
        order.paymentStatus ||
        order.payment?.status ||
        "-",
    },
    {
      key: "status",
      label: "Status",
      render: (order) => {
        const status =
          order.status ||
          order.orderStatus ||
          "Pending";

        return (
          <span className={getStatusClass(status)}>
            {status}
          </span>
        );
      },
    },
    {
      key: "createdAt",
      label: "Date",
      render: (order) => {
        if (!order.createdAt) {
          return "-";
        }

        return new Date(
          order.createdAt
        ).toLocaleDateString("en-IN");
      },
    },
    {
      key: "actions",
      label: "Actions",
      render: (order) => (
        <div
          className="cc-table-actions"
          style={{
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          {typeof onView === "function" ? (
            <button
              type="button"
              className="cc-button cc-button-secondary"
              onClick={() => onView(order)}
            >
              View
            </button>
          ) : null}

          {typeof onStatusChange === "function" ? (
            <select
              value={
                order.status ||
                order.orderStatus ||
                "Pending"
              }
              onChange={(event) =>
                onStatusChange(
                  order,
                  event.target.value
                )
              }
              aria-label="Change order status"
            >
              <option value="Pending">
                Pending
              </option>
              <option value="Confirmed">
                Confirmed
              </option>
              <option value="Preparing">
                Preparing
              </option>
              <option value="Ready">
                Ready
              </option>
              <option value="Out for Delivery">
                Out for Delivery
              </option>
              <option value="Delivered">
                Delivered
              </option>
              <option value="Cancelled">
                Cancelled
              </option>
            </select>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className="cc-order-table">
      <Table
        columns={columns}
        data={orders}
        loading={loading}
        emptyMessage="No orders found."
        rowKey="_id"
      />
    </div>
  );
};

export default OrderTable;