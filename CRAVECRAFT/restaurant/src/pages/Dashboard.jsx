import React from "react";

const recentOrders = [
  {
    id: "#CC-1051",
    customer: "Rahul Sharma",
    items: 3,
    amount: 420,
    status: "Preparing",
    time: "2 min ago",
  },
  {
    id: "#CC-1050",
    customer: "Priya Reddy",
    items: 2,
    amount: 315,
    status: "Ready",
    time: "8 min ago",
  },
  {
    id: "#CC-1049",
    customer: "Arjun Kumar",
    items: 4,
    amount: 540,
    status: "Delivered",
    time: "15 min ago",
  },
  {
    id: "#CC-1048",
    customer: "Sneha Rao",
    items: 2,
    amount: 280,
    status: "Delivered",
    time: "24 min ago",
  },
  {
    id: "#CC-1047",
    customer: "Vikram Singh",
    items: 1,
    amount: 190,
    status: "Cancelled",
    time: "31 min ago",
  },
];

const popularFoods = [
  {
    name: "Chicken Biryani",
    orders: 186,
    revenue: 39060,
    rating: 4.8,
  },
  {
    name: "Paneer Butter Masala",
    orders: 142,
    revenue: 25560,
    rating: 4.7,
  },
  {
    name: "Chicken 65",
    orders: 128,
    revenue: 19200,
    rating: 4.6,
  },
  {
    name: "Veg Fried Rice",
    orders: 104,
    revenue: 13520,
    rating: 4.5,
  },
];

const salesData = [
  { day: "Mon", value: 62 },
  { day: "Tue", value: 74 },
  { day: "Wed", value: 58 },
  { day: "Thu", value: 82 },
  { day: "Fri", value: 91 },
  { day: "Sat", value: 100 },
  { day: "Sun", value: 86 },
];

function formatCurrency(value) {
  return `₹${Number(value).toLocaleString("en-IN")}`;
}

function StatCard({
  title,
  value,
  change,
  icon,
  subtitle,
}) {
  return (
    <div style={styles.statCard}>
      <div style={styles.statTop}>
        <div style={styles.statIcon}>
          {icon}
        </div>

        <span style={styles.changeBadge}>
          ↑ {change}%
        </span>
      </div>

      <p style={styles.statTitle}>
        {title}
      </p>

      <h3 style={styles.statValue}>
        {value}
      </h3>

      <span style={styles.statSubtitle}>
        {subtitle}
      </span>
    </div>
  );
}

function StatusBadge({ status }) {
  const statusStyles = {
    Preparing: {
      backgroundColor: "#FEF3C7",
      color: "#B45309",
    },
    Ready: {
      backgroundColor: "#E0F2FE",
      color: "#0369A1",
    },
    Delivered: {
      backgroundColor: "#DCFCE7",
      color: "#15803D",
    },
    Cancelled: {
      backgroundColor: "#FEE2E2",
      color: "#B91C1C",
    },
  };

  return (
    <span
      style={{
        ...styles.statusBadge,
        ...(statusStyles[status] ||
          {}),
      }}
    >
      {status}
    </span>
  );
}

export default function Dashboard() {
  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>
            Dashboard
          </h2>

          <p style={styles.subtitle}>
            Welcome back! Here's what's
            happening with your restaurant.
          </p>
        </div>

        <div style={styles.restaurantStatus}>
          <span
            style={styles.onlineDot}
          />

          <span>
            Restaurant Open
          </span>
        </div>
      </div>

      <div style={styles.statsGrid}>
        <StatCard
          title="Today's Revenue"
          value="₹12,480"
          change="12.5"
          subtitle="vs yesterday"
          icon="₹"
        />

        <StatCard
          title="Today's Orders"
          value="86"
          change="8.4"
          subtitle="vs yesterday"
          icon="🧾"
        />

        <StatCard
          title="Average Order"
          value="₹418"
          change="5.2"
          subtitle="vs last week"
          icon="📊"
        />

        <StatCard
          title="Restaurant Rating"
          value="4.8"
          change="2.1"
          subtitle="from 1,248 reviews"
          icon="⭐"
        />
      </div>

      <div style={styles.mainGrid}>
        <section style={styles.card}>
          <div style={styles.cardHeader}>
            <div>
              <h3 style={styles.cardTitle}>
                Sales Overview
              </h3>

              <p style={styles.cardSubtitle}>
                Revenue performance this week
              </p>
            </div>

            <select
              style={styles.select}
              defaultValue="This Week"
            >
              <option>
                This Week
              </option>
              <option>
                Last Week
              </option>
              <option>
                This Month
              </option>
            </select>
          </div>

          <div style={styles.chart}>
            <div style={styles.chartYAxis}>
              <span>₹15K</span>
              <span>₹10K</span>
              <span>₹5K</span>
              <span>₹0</span>
            </div>

            <div style={styles.chartArea}>
              <div style={styles.gridLines}>
                <span />
                <span />
                <span />
                <span />
              </div>

              <div style={styles.chartBars}>
                {salesData.map(
                  (item) => (
                    <div
                      key={item.day}
                      style={styles.chartColumn}
                    >
                      <div
                        style={{
                          ...styles.chartBar,
                          height: `${item.value}%`,
                        }}
                        title={`${item.day}: ${item.value}%`}
                      />

                      <span
                        style={
                          styles.chartLabel
                        }
                      >
                        {item.day}
                      </span>
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>
        </section>

        <section style={styles.card}>
          <div style={styles.cardHeader}>
            <div>
              <h3 style={styles.cardTitle}>
                Today's Summary
              </h3>

              <p style={styles.cardSubtitle}>
                Quick performance snapshot
              </p>
            </div>
          </div>

          <div style={styles.summaryList}>
            <div style={styles.summaryRow}>
              <div style={styles.summaryIcon}>
                🧾
              </div>

              <div style={styles.summaryInfo}>
                <span>
                  Total Orders
                </span>

                <strong>86</strong>
              </div>
            </div>

            <div style={styles.summaryRow}>
              <div style={styles.summaryIcon}>
                ✅
              </div>

              <div style={styles.summaryInfo}>
                <span>
                  Completed
                </span>

                <strong>74</strong>
              </div>
            </div>

            <div style={styles.summaryRow}>
              <div style={styles.summaryIcon}>
                ⏳
              </div>

              <div style={styles.summaryInfo}>
                <span>
                  In Progress
                </span>

                <strong>8</strong>
              </div>
            </div>

            <div style={styles.summaryRow}>
              <div style={styles.summaryIcon}>
                ❌
              </div>

              <div style={styles.summaryInfo}>
                <span>
                  Cancelled
                </span>

                <strong>4</strong>
              </div>
            </div>
          </div>

          <div style={styles.progressSection}>
            <div style={styles.progressHeader}>
              <span>
                Order Completion
              </span>

              <strong>
                86%
              </strong>
            </div>

            <div style={styles.progressTrack}>
              <div
                style={{
                  ...styles.progressBar,
                  width: "86%",
                }}
              />
            </div>
          </div>
        </section>
      </div>

      <div style={styles.bottomGrid}>
        <section style={styles.card}>
          <div style={styles.cardHeader}>
            <div>
              <h3 style={styles.cardTitle}>
                Recent Orders
              </h3>

              <p style={styles.cardSubtitle}>
                Latest customer orders
              </p>
            </div>

            <button
              type="button"
              style={styles.viewButton}
              onClick={() =>
                (window.location.href =
                  "/orders")
              }
            >
              View All
            </button>
          </div>

          <div style={styles.ordersTable}>
            <div style={styles.tableHeader}>
              <span>Order</span>
              <span>Customer</span>
              <span>Amount</span>
              <span>Status</span>
              <span>Time</span>
            </div>

            {recentOrders.map(
              (order) => (
                <div
                  key={order.id}
                  style={styles.orderRow}
                >
                  <strong
                    style={
                      styles.orderId
                    }
                  >
                    {order.id}
                  </strong>

                  <div
                    style={
                      styles.customerCell
                    }
                  >
                    <div
                      style={
                        styles.customerAvatar
                      }
                    >
                      {order.customer
                        .charAt(0)}
                    </div>

                    <span>
                      {order.customer}
                    </span>
                  </div>

                  <strong
                    style={
                      styles.amount
                    }
                  >
                    {formatCurrency(
                      order.amount,
                    )}
                  </strong>

                  <StatusBadge
                    status={
                      order.status
                    }
                  />

                  <span
                    style={
                      styles.time
                    }
                  >
                    {order.time}
                  </span>
                </div>
              ),
            )}
          </div>
        </section>

        <section style={styles.card}>
          <div style={styles.cardHeader}>
            <div>
              <h3 style={styles.cardTitle}>
                Popular Foods
              </h3>

              <p style={styles.cardSubtitle}>
                Your best-selling menu items
              </p>
            </div>
          </div>

          <div style={styles.foodList}>
            {popularFoods.map(
              (food, index) => (
                <div
                  key={food.name}
                  style={styles.foodRow}
                >
                  <div
                    style={
                      styles.foodRank
                    }
                  >
                    {index + 1}
                  </div>

                  <div
                    style={
                      styles.foodInfo
                    }
                  >
                    <strong
                      style={
                        styles.foodName
                      }
                    >
                      {food.name}
                    </strong>

                    <span
                      style={
                        styles.foodOrders
                      }
                    >
                      {food.orders} orders
                      {" • "}
                      ⭐ {food.rating}
                    </span>
                  </div>

                  <strong
                    style={
                      styles.foodRevenue
                    }
                  >
                    {formatCurrency(
                      food.revenue,
                    )}
                  </strong>
                </div>
              ),
            )}
          </div>
        </section>
      </div>

      <section style={styles.alertCard}>
        <div style={styles.alertIcon}>
          🔔
        </div>

        <div style={styles.alertContent}>
          <strong>
            Restaurant is performing well
          </strong>

          <span>
            Your orders have increased
            compared with yesterday. Keep
            your best-selling items available
            during peak hours.
          </span>
        </div>

        <button
          type="button"
          style={styles.alertButton}
          onClick={() =>
            (window.location.href =
              "/analytics")
          }
        >
          View Analytics
        </button>
      </section>
    </div>
  );
}

const styles = {
  page: {
    maxWidth: "1250px",
    margin: "0 auto",
  },

  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "22px",
  },

  title: {
    margin: 0,
    fontSize: "24px",
    fontWeight: "800",
    color: "#1F2937",
  },

  subtitle: {
    margin: "5px 0 0",
    color: "#6B7280",
    fontSize: "13px",
  },

  restaurantStatus: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    backgroundColor: "#F0FDF4",
    border: "1px solid #BBF7D0",
    color: "#15803D",
    borderRadius: "20px",
    padding: "8px 12px",
    fontSize: "11px",
    fontWeight: "700",
  },

  onlineDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "#16A34A",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(4, minmax(0, 1fr))",
    gap: "16px",
    marginBottom: "20px",
  },

  statCard: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "14px",
    padding: "17px",
  },

  statTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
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
    fontWeight: "800",
  },

  changeBadge: {
    backgroundColor: "#DCFCE7",
    color: "#15803D",
    borderRadius: "20px",
    padding: "5px 8px",
    fontSize: "10px",
    fontWeight: "700",
  },

  statTitle: {
    margin: "15px 0 4px",
    color: "#6B7280",
    fontSize: "11px",
  },

  statValue: {
    margin: 0,
    color: "#1F2937",
    fontSize: "23px",
    fontWeight: "800",
  },

  statSubtitle: {
    display: "block",
    marginTop: "5px",
    color: "#9CA3AF",
    fontSize: "10px",
  },

  mainGrid: {
    display: "grid",
    gridTemplateColumns:
      "minmax(0, 1.5fr) minmax(300px, 1fr)",
    gap: "20px",
    marginBottom: "20px",
  },

  bottomGrid: {
    display: "grid",
    gridTemplateColumns:
      "minmax(0, 1.5fr) minmax(320px, 1fr)",
    gap: "20px",
    marginBottom: "20px",
  },

  card: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "14px",
    padding: "20px",
  },

  cardHeader: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: "18px",
  },

  cardTitle: {
    margin: 0,
    color: "#1F2937",
    fontSize: "16px",
    fontWeight: "750",
  },

  cardSubtitle: {
    margin: "4px 0 0",
    color: "#9CA3AF",
    fontSize: "11px",
  },

  select: {
    border: "1px solid #D1D5DB",
    borderRadius: "7px",
    padding: "7px 9px",
    color: "#374151",
    backgroundColor: "#FFFFFF",
    fontSize: "11px",
    outline: "none",
  },

  chart: {
    height: "270px",
    display: "flex",
  },

  chartYAxis: {
    width: "45px",
    paddingBottom: "24px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    color: "#9CA3AF",
    fontSize: "9px",
  },

  chartArea: {
    flex: 1,
    position: "relative",
    paddingBottom: "24px",
  },

  gridLines: {
    position: "absolute",
    inset: "0 0 24px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },

  chartBars: {
    position: "absolute",
    inset: "0 5px 24px",
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-around",
    gap: "14px",
  },

  chartColumn: {
    height: "100%",
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    flexDirection: "column",
    position: "relative",
  },

  chartBar: {
    width: "55%",
    minHeight: "5px",
    backgroundColor: "#1976D2",
    borderRadius: "6px 6px 0 0",
  },

  chartLabel: {
    position: "absolute",
    bottom: "-20px",
    color: "#6B7280",
    fontSize: "10px",
  },

  summaryList: {
    display: "flex",
    flexDirection: "column",
    gap: "11px",
  },

  summaryRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "9px",
    backgroundColor: "#F8FAFC",
    borderRadius: "9px",
  },

  summaryIcon: {
    width: "33px",
    height: "33px",
    borderRadius: "8px",
    backgroundColor: "#E3F2FD",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "14px",
  },

  summaryInfo: {
    flex: 1,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    color: "#6B7280",
    fontSize: "11px",
  },

  progressSection: {
    marginTop: "18px",
  },

  progressHeader: {
    display: "flex",
    justifyContent: "space-between",
    color: "#6B7280",
    fontSize: "11px",
    marginBottom: "7px",
  },

  progressTrack: {
    height: "8px",
    backgroundColor: "#E5E7EB",
    borderRadius: "10px",
    overflow: "hidden",
  },

  progressBar: {
    height: "100%",
    backgroundColor: "#1976D2",
    borderRadius: "10px",
  },

  viewButton: {
    border: 0,
    backgroundColor: "#EFF6FF",
    color: "#1976D2",
    borderRadius: "7px",
    padding: "7px 10px",
    cursor: "pointer",
    fontSize: "10px",
    fontWeight: "700",
  },

  ordersTable: {
    width: "100%",
  },

  tableHeader: {
    display: "grid",
    gridTemplateColumns:
      "90px minmax(130px, 1fr) 90px 100px 75px",
    gap: "8px",
    padding: "10px 0",
    borderBottom:
      "1px solid #E5E7EB",
    color: "#9CA3AF",
    fontSize: "9px",
    fontWeight: "700",
    textTransform: "uppercase",
  },

  orderRow: {
    display: "grid",
    gridTemplateColumns:
      "90px minmax(130px, 1fr) 90px 100px 75px",
    gap: "8px",
    alignItems: "center",
    padding: "12px 0",
    borderBottom:
      "1px solid #F1F5F9",
  },

  orderId: {
    color: "#1976D2",
    fontSize: "11px",
  },

  customerCell: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    color: "#374151",
    fontSize: "10px",
  },

  customerAvatar: {
    width: "25px",
    height: "25px",
    borderRadius: "50%",
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "10px",
    fontWeight: "800",
  },

  amount: {
    color: "#1F2937",
    fontSize: "11px",
  },

  statusBadge: {
    display: "inline-block",
    width: "fit-content",
    borderRadius: "20px",
    padding: "5px 8px",
    fontSize: "9px",
    fontWeight: "700",
  },

  time: {
    color: "#9CA3AF",
    fontSize: "9px",
  },

  foodList: {
    display: "flex",
    flexDirection: "column",
  },

  foodRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "12px 0",
    borderBottom:
      "1px solid #F1F5F9",
  },

  foodRank: {
    width: "30px",
    height: "30px",
    borderRadius: "8px",
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "11px",
    fontWeight: "800",
  },

  foodInfo: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "3px",
  },

  foodName: {
    color: "#1F2937",
    fontSize: "12px",
  },

  foodOrders: {
    color: "#9CA3AF",
    fontSize: "9px",
  },

  foodRevenue: {
    color: "#1976D2",
    fontSize: "11px",
  },

  alertCard: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    backgroundColor: "#E3F2FD",
    border: "1px solid #BFDBFE",
    borderRadius: "13px",
    padding: "15px 18px",
  },

  alertIcon: {
    width: "38px",
    height: "38px",
    borderRadius: "9px",
    backgroundColor: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "17px",
    flexShrink: 0,
  },

  alertContent: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    color: "#315B7D",
    fontSize: "11px",
  },

  alertButton: {
    border: 0,
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    borderRadius: "8px",
    padding: "9px 12px",
    fontSize: "10px",
    fontWeight: "700",
    cursor: "pointer",
  },
};