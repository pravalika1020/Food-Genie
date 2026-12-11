import React, { useMemo, useState } from "react";

const initialOrders = [
  {
    id: "#CC-1051",
    customer: "Rahul Sharma",
    phone: "+91 98765 43210",
    items: ["Chicken Biryani", "Chicken 65", "Coke"],
    amount: 420,
    payment: "Paid",
    status: "Preparing",
    time: "2 min ago",
  },
  {
    id: "#CC-1050",
    customer: "Priya Reddy",
    phone: "+91 98765 12345",
    items: ["Paneer Butter Masala", "Butter Naan"],
    amount: 315,
    payment: "Paid",
    status: "Ready",
    time: "8 min ago",
  },
  {
    id: "#CC-1049",
    customer: "Arjun Kumar",
    phone: "+91 91234 56789",
    items: [
      "Chicken Biryani",
      "Chicken 65",
      "Gulab Jamun",
      "Coke",
    ],
    amount: 540,
    payment: "Paid",
    status: "Delivered",
    time: "15 min ago",
  },
  {
    id: "#CC-1048",
    customer: "Sneha Rao",
    phone: "+91 99887 66554",
    items: ["Veg Fried Rice", "Gobi Manchurian"],
    amount: 280,
    payment: "Paid",
    status: "Delivered",
    time: "24 min ago",
  },
  {
    id: "#CC-1047",
    customer: "Vikram Singh",
    phone: "+91 90123 45678",
    items: ["Chicken Burger"],
    amount: 190,
    payment: "Refunded",
    status: "Cancelled",
    time: "31 min ago",
  },
  {
    id: "#CC-1046",
    customer: "Ananya Patel",
    phone: "+91 93456 78901",
    items: ["Margherita Pizza", "Coke"],
    amount: 310,
    payment: "Paid",
    status: "Confirmed",
    time: "38 min ago",
  },
  {
    id: "#CC-1045",
    customer: "Kiran Reddy",
    phone: "+91 97654 32109",
    items: ["Chicken Biryani"],
    amount: 225,
    payment: "Paid",
    status: "Pending",
    time: "45 min ago",
  },
];

const statusOptions = [
  "All",
  "Pending",
  "Confirmed",
  "Preparing",
  "Ready",
  "Delivered",
  "Cancelled",
];

export default function Orders() {
  const [orders, setOrders] =
    useState(initialOrders);

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("All");

  const [selectedOrder, setSelectedOrder] =
    useState(null);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const query =
        search.toLowerCase();

      const matchesSearch =
        order.id
          .toLowerCase()
          .includes(query) ||
        order.customer
          .toLowerCase()
          .includes(query) ||
        order.phone
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        order.status === statusFilter;

      return (
        matchesSearch &&
        matchesStatus
      );
    });
  }, [orders, search, statusFilter]);

  const updateStatus = (
    orderId,
    nextStatus,
  ) => {
    setOrders((current) =>
      current.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: nextStatus,
            }
          : order,
      ),
    );

    if (
      selectedOrder &&
      selectedOrder.id === orderId
    ) {
      setSelectedOrder({
        ...selectedOrder,
        status: nextStatus,
      });
    }
  };

  const statusClass = (status) => {
    if (status === "Pending") {
      return styles.pending;
    }

    if (status === "Confirmed") {
      return styles.confirmed;
    }

    if (status === "Preparing") {
      return styles.preparing;
    }

    if (status === "Ready") {
      return styles.ready;
    }

    if (status === "Delivered") {
      return styles.delivered;
    }

    return styles.cancelled;
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>
            Orders
          </h2>

          <p style={styles.subtitle}>
            Manage incoming orders and track
            their progress.
          </p>
        </div>

        <div style={styles.liveBadge}>
          <span style={styles.liveDot} />
          Live Orders
        </div>
      </div>

      <div style={styles.statsGrid}>
        <StatCard
          title="Total Orders"
          value={orders.length}
          icon="🧾"
        />

        <StatCard
          title="Pending"
          value={
            orders.filter(
              (order) =>
                order.status ===
                "Pending",
            ).length
          }
          icon="⏳"
        />

        <StatCard
          title="Preparing"
          value={
            orders.filter(
              (order) =>
                order.status ===
                "Preparing",
            ).length
          }
          icon="👨‍🍳"
        />

        <StatCard
          title="Completed"
          value={
            orders.filter(
              (order) =>
                order.status ===
                "Delivered",
            ).length
          }
          icon="✓"
        />
      </div>

      <section style={styles.card}>
        <div style={styles.toolbar}>
          <div style={styles.searchBox}>
            <span>🔍</span>

            <input
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value,
                )
              }
              placeholder="Search order ID, customer or phone..."
              style={styles.searchInput}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value,
              )
            }
            style={styles.select}
          >
            {statusOptions.map(
              (status) => (
                <option
                  key={status}
                  value={status}
                >
                  {status === "All"
                    ? "All Status"
                    : status}
                </option>
              ),
            )}
          </select>
        </div>

        <div style={styles.resultBar}>
          <span>
            Showing{" "}
            <strong>
              {filteredOrders.length}
            </strong>{" "}
            orders
          </span>

          <span>
            Auto-refresh enabled
          </span>
        </div>

        <div style={styles.table}>
          <div style={styles.tableHeader}>
            <span>Order</span>
            <span>Customer</span>
            <span>Items</span>
            <span>Amount</span>
            <span>Payment</span>
            <span>Status</span>
            <span>Time</span>
            <span>Action</span>
          </div>

          {filteredOrders.map(
            (order) => (
              <div
                key={order.id}
                style={styles.tableRow}
              >
                <strong
                  style={styles.orderId}
                >
                  {order.id}
                </strong>

                <div
                  style={styles.customer}
                >
                  <div
                    style={
                      styles.avatar
                    }
                  >
                    {order.customer.charAt(
                      0,
                    )}
                  </div>

                  <div>
                    <strong>
                      {order.customer}
                    </strong>

                    <span>
                      {order.phone}
                    </span>
                  </div>
                </div>

                <div
                  style={styles.items}
                >
                  <strong>
                    {order.items.length} items
                  </strong>

                  <span>
                    {order.items[0]}
                    {order.items.length >
                    1
                      ? ` + ${
                          order.items.length -
                          1
                        } more`
                      : ""}
                  </span>
                </div>

                <strong
                  style={styles.amount}
                >
                  ₹{order.amount}
                </strong>

                <span
                  style={{
                    ...styles.payment,
                    ...(order.payment ===
                    "Paid"
                      ? styles.paymentPaid
                      : styles.paymentRefunded),
                  }}
                >
                  {order.payment}
                </span>

                <span
                  style={{
                    ...styles.status,
                    ...statusClass(
                      order.status,
                    ),
                  }}
                >
                  <span
                    style={
                      styles.statusDot
                    }
                  />
                  {order.status}
                </span>

                <span
                  style={styles.time}
                >
                  {order.time}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setSelectedOrder(
                      order,
                    )
                  }
                  style={styles.viewButton}
                >
                  View
                </button>
              </div>
            ),
          )}

          {filteredOrders.length ===
            0 && (
            <div style={styles.empty}>
              <div
                style={styles.emptyIcon}
              >
                🔍
              </div>

              <strong>
                No orders found
              </strong>

              <span>
                Try changing your search
                or status filter.
              </span>
            </div>
          )}
        </div>
      </section>

      {selectedOrder && (
        <div
          style={styles.overlay}
          onClick={() =>
            setSelectedOrder(null)
          }
        >
          <div
            style={styles.modal}
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div style={styles.modalHeader}>
              <div>
                <h3
                  style={styles.modalTitle}
                >
                  Order{" "}
                  {selectedOrder.id}
                </h3>

                <p
                  style={
                    styles.modalSubtitle
                  }
                >
                  {selectedOrder.time}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedOrder(null)
                }
                style={styles.closeButton}
              >
                ×
              </button>
            </div>

            <div style={styles.customerBox}>
              <div
                style={styles.largeAvatar}
              >
                {selectedOrder.customer.charAt(
                  0,
                )}
              </div>

              <div>
                <strong
                  style={
                    styles.customerName
                  }
                >
                  {selectedOrder.customer}
                </strong>

                <span
                  style={
                    styles.customerPhone
                  }
                >
                  {selectedOrder.phone}
                </span>
              </div>
            </div>

            <div style={styles.section}>
              <h4 style={styles.sectionTitle}>
                Order Items
              </h4>

              {selectedOrder.items.map(
                (item, index) => (
                  <div
                    key={`${item}-${index}`}
                    style={styles.itemRow}
                  >
                    <span>
                      {index + 1}. {item}
                    </span>

                    <span>
                      —
                    </span>
                  </div>
                ),
              )}
            </div>

            <div style={styles.totalBox}>
              <span>
                Order Total
              </span>

              <strong>
                ₹{selectedOrder.amount}
              </strong>
            </div>

            <div style={styles.section}>
              <h4 style={styles.sectionTitle}>
                Update Order Status
              </h4>

              <div
                style={styles.statusGrid}
              >
                {statusOptions
                  .filter(
                    (status) =>
                      status !== "All",
                  )
                  .map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() =>
                        updateStatus(
                          selectedOrder.id,
                          status,
                        )
                      }
                      style={{
                        ...styles.statusOption,
                        ...(selectedOrder.status ===
                        status
                          ? styles.selectedStatus
                          : {}),
                      }}
                    >
                      {status}
                    </button>
                  ))}
              </div>
            </div>

            <div style={styles.modalFooter}>
              <span
                style={{
                  ...styles.status,
                  ...statusClass(
                    selectedOrder.status,
                  ),
                }}
              >
                <span
                  style={
                    styles.statusDot
                  }
                />
                {selectedOrder.status}
              </span>

              <button
                type="button"
                onClick={() =>
                  setSelectedOrder(null)
                }
                style={styles.doneButton}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
}) {
  return (
    <div style={styles.statCard}>
      <div style={styles.statIcon}>
        {icon}
      </div>

      <div>
        <span style={styles.statTitle}>
          {title}
        </span>

        <strong style={styles.statValue}>
          {value}
        </strong>
      </div>
    </div>
  );
}

const styles = {
  page: {
    maxWidth: "1250px",
    margin: "0 auto",
    paddingBottom: "30px",
  },

  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "20px",
  },

  title: {
    margin: 0,
    color: "#1F2937",
    fontSize: "24px",
    fontWeight: "800",
  },

  subtitle: {
    margin: "5px 0 0",
    color: "#6B7280",
    fontSize: "13px",
  },

  liveBadge: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    backgroundColor: "#F0FDF4",
    color: "#15803D",
    border: "1px solid #BBF7D0",
    borderRadius: "20px",
    padding: "8px 11px",
    fontSize: "10px",
    fontWeight: "700",
  },

  liveDot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    backgroundColor: "#16A34A",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(4, minmax(0, 1fr))",
    gap: "15px",
    marginBottom: "20px",
  },

  statCard: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "12px",
    padding: "15px",
  },

  statIcon: {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "17px",
  },

  statTitle: {
    display: "block",
    color: "#9CA3AF",
    fontSize: "10px",
    marginBottom: "3px",
  },

  statValue: {
    display: "block",
    color: "#1F2937",
    fontSize: "20px",
    fontWeight: "800",
  },

  card: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "14px",
    overflow: "hidden",
  },

  toolbar: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "17px",
    borderBottom:
      "1px solid #E5E7EB",
  },

  searchBox: {
    flex: 1,
    maxWidth: "450px",
    display: "flex",
    alignItems: "center",
    gap: "7px",
    border: "1px solid #D1D5DB",
    borderRadius: "8px",
    padding: "0 10px",
  },

  searchInput: {
    width: "100%",
    border: 0,
    outline: "none",
    padding: "10px 0",
    fontSize: "11px",
  },

  select: {
    border: "1px solid #D1D5DB",
    borderRadius: "8px",
    padding: "9px 11px",
    backgroundColor: "#FFFFFF",
    color: "#374151",
    fontSize: "11px",
    outline: "none",
  },

  resultBar: {
    display: "flex",
    justifyContent: "space-between",
    padding: "10px 17px",
    color: "#9CA3AF",
    fontSize: "9px",
    borderBottom:
      "1px solid #F1F5F9",
  },

  tableHeader: {
    display: "grid",
    gridTemplateColumns:
      "80px 1.5fr 1.3fr .8fr .8fr 1fr .7fr .6fr",
    gap: "10px",
    alignItems: "center",
    padding: "12px 17px",
    backgroundColor: "#F8FAFC",
    color: "#9CA3AF",
    fontSize: "9px",
    fontWeight: "800",
    textTransform: "uppercase",
  },

  tableRow: {
    display: "grid",
    gridTemplateColumns:
      "80px 1.5fr 1.3fr .8fr .8fr 1fr .7fr .6fr",
    gap: "10px",
    alignItems: "center",
    padding: "13px 17px",
    borderTop:
      "1px solid #F1F5F9",
  },

  orderId: {
    color: "#1976D2",
    fontSize: "10px",
  },

  customer: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    minWidth: 0,
  },

  avatar: {
    width: "30px",
    height: "30px",
    borderRadius: "50%",
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "10px",
    fontWeight: "800",
    flexShrink: 0,
  },

  customer: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },

  items: {
    display: "flex",
    flexDirection: "column",
    gap: "3px",
    color: "#6B7280",
    fontSize: "9px",
    minWidth: 0,
  },

  amount: {
    color: "#1F2937",
    fontSize: "11px",
  },

  payment: {
    width: "fit-content",
    borderRadius: "5px",
    padding: "5px 7px",
    fontSize: "8px",
    fontWeight: "700",
  },

  paymentPaid: {
    backgroundColor: "#DCFCE7",
    color: "#15803D",
  },

  paymentRefunded: {
    backgroundColor: "#FEE2E2",
    color: "#B91C1C",
  },

  status: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    width: "fit-content",
    borderRadius: "20px",
    padding: "6px 8px",
    fontSize: "8px",
    fontWeight: "700",
  },

  statusDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    backgroundColor: "currentColor",
  },

  pending: {
    backgroundColor: "#FEF3C7",
    color: "#B45309",
  },

  confirmed: {
    backgroundColor: "#E0F2FE",
    color: "#0369A1",
  },

  preparing: {
    backgroundColor: "#FEF3C7",
    color: "#B45309",
  },

  ready: {
    backgroundColor: "#E0F2FE",
    color: "#0369A1",
  },

  delivered: {
    backgroundColor: "#DCFCE7",
    color: "#15803D",
  },

  cancelled: {
    backgroundColor: "#FEE2E2",
    color: "#B91C1C",
  },

  time: {
    color: "#9CA3AF",
    fontSize: "9px",
  },

  viewButton: {
    border: "1px solid #BFDBFE",
    backgroundColor: "#EFF6FF",
    color: "#1976D2",
    borderRadius: "6px",
    padding: "6px 8px",
    cursor: "pointer",
    fontSize: "9px",
    fontWeight: "700",
  },

  empty: {
    minHeight: "220px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "7px",
    color: "#6B7280",
    fontSize: "12px",
  },

  emptyIcon: {
    fontSize: "30px",
    marginBottom: "5px",
  },

  overlay: {
    position: "fixed",
    inset: 0,
    backgroundColor:
      "rgba(15, 23, 42, 0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    zIndex: 1000,
  },

  modal: {
    width: "100%",
    maxWidth: "520px",
    maxHeight: "90vh",
    overflowY: "auto",
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    padding: "22px",
    boxSizing: "border-box",
  },

  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "20px",
  },

  modalTitle: {
    margin: 0,
    color: "#1F2937",
    fontSize: "18px",
    fontWeight: "800",
  },

  modalSubtitle: {
    margin: "4px 0 0",
    color: "#9CA3AF",
    fontSize: "10px",
  },

  closeButton: {
    width: "28px",
    height: "28px",
    border: 0,
    borderRadius: "6px",
    backgroundColor: "#F3F4F6",
    color: "#6B7280",
    cursor: "pointer",
    fontSize: "18px",
  },

  customerBox: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px",
    backgroundColor: "#F8FAFC",
    borderRadius: "10px",
    marginBottom: "20px",
  },

  largeAvatar: {
    width: "42px",
    height: "42px",
    borderRadius: "50%",
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
  },

  customerName: {
    display: "block",
    color: "#1F2937",
    fontSize: "12px",
  },

  customerPhone: {
    display: "block",
    color: "#9CA3AF",
    fontSize: "9px",
    marginTop: "3px",
  },

  section: {
    marginBottom: "18px",
  },

  sectionTitle: {
    margin: "0 0 10px",
    color: "#374151",
    fontSize: "12px",
    fontWeight: "700",
  },

  itemRow: {
    display: "flex",
    justifyContent: "space-between",
    padding: "8px 0",
    borderBottom:
      "1px solid #F1F5F9",
    color: "#6B7280",
    fontSize: "10px",
  },

  totalBox: {
    display: "flex",
    justifyContent: "space-between",
    padding: "13px",
    backgroundColor: "#EFF6FF",
    color: "#1976D2",
    borderRadius: "8px",
    marginBottom: "20px",
    fontSize: "12px",
  },

  statusGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(3, 1fr)",
    gap: "7px",
  },

  statusOption: {
    border: "1px solid #D1D5DB",
    backgroundColor: "#FFFFFF",
    color: "#6B7280",
    borderRadius: "7px",
    padding: "9px 5px",
    cursor: "pointer",
    fontSize: "9px",
    fontWeight: "600",
  },

  selectedStatus: {
    borderColor: "#1976D2",
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
  },

  modalFooter: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    borderTop:
      "1px solid #E5E7EB",
    paddingTop: "16px",
  },

  doneButton: {
    border: 0,
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    borderRadius: "7px",
    padding: "9px 18px",
    cursor: "pointer",
    fontSize: "10px",
    fontWeight: "700",
  },
};