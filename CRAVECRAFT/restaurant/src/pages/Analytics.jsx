import React, { useMemo, useState } from "react";

const monthlyData = [
  { month: "Apr", revenue: 42000, orders: 310 },
  { month: "May", revenue: 48500, orders: 352 },
  { month: "Jun", revenue: 53200, orders: 389 },
  { month: "Jul", revenue: 61400, orders: 445 },
  { month: "Aug", revenue: 57800, orders: 421 },
  { month: "Sep", revenue: 68900, orders: 498 },
];

const topFoods = [
  {
    name: "Chicken Biryani",
    orders: 186,
    revenue: 39060,
  },
  {
    name: "Paneer Butter Masala",
    orders: 142,
    revenue: 25560,
  },
  {
    name: "Chicken 65",
    orders: 128,
    revenue: 19200,
  },
  {
    name: "Veg Fried Rice",
    orders: 104,
    revenue: 13520,
  },
  {
    name: "Masala Dosa",
    orders: 96,
    revenue: 8640,
  },
];

const orderStatus = [
  {
    label: "Delivered",
    value: 438,
    percentage: 88,
    className: "delivered",
  },
  {
    label: "Cancelled",
    value: 24,
    percentage: 5,
    className: "cancelled",
  },
  {
    label: "Pending",
    value: 18,
    percentage: 4,
    className: "pending",
  },
  {
    label: "Preparing",
    value: 18,
    percentage: 3,
    className: "preparing",
  },
];

function formatCurrency(value) {
  return `₹${Number(value).toLocaleString("en-IN")}`;
}

function calculateChange(current, previous) {
  if (!previous) {
    return 0;
  }

  return ((current - previous) / previous) * 100;
}

function MetricCard({
  title,
  value,
  change,
  subtitle,
  icon,
}) {
  const positive = change >= 0;

  return (
    <div style={styles.metricCard}>
      <div style={styles.metricTop}>
        <div style={styles.metricIcon}>
          {icon}
        </div>

        <span
          style={{
            ...styles.change,
            ...(positive
              ? styles.positiveChange
              : styles.negativeChange),
          }}
        >
          {positive ? "↑" : "↓"}{" "}
          {Math.abs(change).toFixed(1)}%
        </span>
      </div>

      <div style={styles.metricTitle}>
        {title}
      </div>

      <div style={styles.metricValue}>
        {value}
      </div>

      <div style={styles.metricSubtitle}>
        {subtitle}
      </div>
    </div>
  );
}

function RevenueChart({ data }) {
  const maxRevenue = Math.max(
    ...data.map((item) => item.revenue),
  );

  return (
    <div style={styles.chart}>
      <div style={styles.yAxis}>
        <span>₹70K</span>
        <span>₹52.5K</span>
        <span>₹35K</span>
        <span>₹17.5K</span>
        <span>₹0</span>
      </div>

      <div style={styles.chartArea}>
        <div style={styles.gridLines}>
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>

        <div style={styles.bars}>
          {data.map((item) => {
            const height =
              (item.revenue / maxRevenue) *
              100;

            return (
              <div
                key={item.month}
                style={styles.barColumn}
              >
                <div
                  style={styles.barValue}
                >
                  {formatCurrency(
                    item.revenue,
                  )}
                </div>

                <div
                  style={{
                    ...styles.bar,
                    height: `${height}%`,
                  }}
                  title={`${item.month}: ${formatCurrency(
                    item.revenue,
                  )}`}
                />

                <span
                  style={styles.barLabel}
                >
                  {item.month}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function OrdersChart({ data }) {
  const maxOrders = Math.max(
    ...data.map((item) => item.orders),
  );

  return (
    <div style={styles.ordersChart}>
      {data.map((item) => {
        const width =
          (item.orders / maxOrders) * 100;

        return (
          <div
            key={item.month}
            style={styles.orderRow}
          >
            <span style={styles.orderMonth}>
              {item.month}
            </span>

            <div
              style={styles.orderTrack}
            >
              <div
                style={{
                  ...styles.orderBar,
                  width: `${width}%`,
                }}
              />
            </div>

            <span style={styles.orderValue}>
              {item.orders}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function Analytics() {
  const [period, setPeriod] =
    useState("6 Months");

  const current =
    monthlyData[
      monthlyData.length - 1
    ];

  const previous =
    monthlyData[
      monthlyData.length - 2
    ];

  const revenueChange =
    calculateChange(
      current.revenue,
      previous.revenue,
    );

  const orderChange =
    calculateChange(
      current.orders,
      previous.orders,
    );

  const averageOrderValue =
    current.orders > 0
      ? current.revenue /
        current.orders
      : 0;

  const previousAverageOrderValue =
    previous.orders > 0
      ? previous.revenue /
        previous.orders
      : 0;

  const aovChange =
    calculateChange(
      averageOrderValue,
      previousAverageOrderValue,
    );

  const totalOrders = useMemo(
    () =>
      monthlyData.reduce(
        (sum, item) =>
          sum + item.orders,
        0,
      ),
    [],
  );

  const totalRevenue = useMemo(
    () =>
      monthlyData.reduce(
        (sum, item) =>
          sum + item.revenue,
        0,
      ),
    [],
  );

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>
            Analytics
          </h2>

          <p style={styles.subtitle}>
            Track your restaurant's
            performance and growth.
          </p>
        </div>

        <select
          value={period}
          onChange={(event) =>
            setPeriod(
              event.target.value,
            )
          }
          style={styles.periodSelect}
        >
          <option>7 Days</option>
          <option>30 Days</option>
          <option>3 Months</option>
          <option>6 Months</option>
          <option>1 Year</option>
        </select>
      </div>

      <div style={styles.metricsGrid}>
        <MetricCard
          title="Revenue"
          value={formatCurrency(
            current.revenue,
          )}
          change={revenueChange}
          subtitle="vs previous month"
          icon="₹"
        />

        <MetricCard
          title="Orders"
          value={current.orders}
          change={orderChange}
          subtitle="vs previous month"
          icon="🧾"
        />

        <MetricCard
          title="Average Order Value"
          value={formatCurrency(
            Math.round(
              averageOrderValue,
            ),
          )}
          change={aovChange}
          subtitle="vs previous month"
          icon="📊"
        />

        <MetricCard
          title="Customer Rating"
          value="4.8 / 5"
          change={4.2}
          subtitle="overall restaurant rating"
          icon="⭐"
        />
      </div>

      <div style={styles.mainGrid}>
        <section style={styles.card}>
          <div style={styles.cardHeader}>
            <div>
              <h3 style={styles.cardTitle}>
                Revenue Overview
              </h3>

              <p style={styles.cardSubtitle}>
                Monthly revenue performance
              </p>
            </div>

            <strong
              style={styles.totalValue}
            >
              {formatCurrency(
                totalRevenue,
              )}
            </strong>
          </div>

          <RevenueChart
            data={monthlyData}
          />
        </section>

        <section style={styles.card}>
          <div style={styles.cardHeader}>
            <div>
              <h3 style={styles.cardTitle}>
                Order Volume
              </h3>

              <p style={styles.cardSubtitle}>
                Orders by month
              </p>
            </div>

            <strong
              style={styles.totalValue}
            >
              {totalOrders}
            </strong>
          </div>

          <OrdersChart
            data={monthlyData}
          />
        </section>
      </div>

      <div style={styles.bottomGrid}>
        <section style={styles.card}>
          <div style={styles.cardHeader}>
            <div>
              <h3 style={styles.cardTitle}>
                Top Performing Foods
              </h3>

              <p style={styles.cardSubtitle}>
                Best-selling items this period
              </p>
            </div>
          </div>

          <div style={styles.foodList}>
            {topFoods.map(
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

        <section style={styles.card}>
          <div style={styles.cardHeader}>
            <div>
              <h3 style={styles.cardTitle}>
                Order Status
              </h3>

              <p style={styles.cardSubtitle}>
                Current order distribution
              </p>
            </div>
          </div>

          <div style={styles.statusSummary}>
            <div
              style={
                styles.statusCircle
              }
            >
              <strong>
                498
              </strong>

              <span>
                Orders
              </span>
            </div>
          </div>

          <div style={styles.statusList}>
            {orderStatus.map(
              (status) => (
                <div
                  key={status.label}
                  style={styles.statusRow}
                >
                  <div
                    style={
                      styles.statusLabel
                    }
                  >
                    <span
                      style={{
                        ...styles.statusDot,
                        ...(styles[
                          `${status.className}Dot`
                        ] || {}),
                      }}
                    />

                    <span>
                      {status.label}
                    </span>
                  </div>

                  <div
                    style={
                      styles.statusProgressTrack
                    }
                  >
                    <div
                      style={{
                        ...styles.statusProgress,
                        width: `${status.percentage}%`,
                        ...(styles[
                          `${status.className}Progress`
                        ] || {}),
                      }}
                    />
                  </div>

                  <strong
                    style={
                      styles.statusValue
                    }
                  >
                    {status.value}
                  </strong>
                </div>
              ),
            )}
          </div>
        </section>
      </div>

      <section style={styles.insightCard}>
        <div style={styles.insightIcon}>
          💡
        </div>

        <div>
          <h3 style={styles.insightTitle}>
            Performance Insight
          </h3>

          <p style={styles.insightText}>
            Your revenue increased by{" "}
            <strong>
              {revenueChange.toFixed(1)}%
            </strong>{" "}
            compared with the previous
            month. Chicken Biryani is your
            strongest-performing item and
            contributes significantly to
            current food sales.
          </p>
        </div>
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

  periodSelect: {
    border: "1px solid #D1D5DB",
    borderRadius: "8px",
    backgroundColor: "#FFFFFF",
    padding: "10px 13px",
    color: "#374151",
    fontSize: "13px",
    cursor: "pointer",
    outline: "none",
  },

  metricsGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(4, minmax(0, 1fr))",
    gap: "16px",
    marginBottom: "20px",
  },

  metricCard: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "14px",
    padding: "18px",
  },

  metricTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "15px",
  },

  metricIcon: {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
    fontWeight: "800",
  },

  change: {
    fontSize: "11px",
    fontWeight: "700",
    borderRadius: "20px",
    padding: "5px 8px",
  },

  positiveChange: {
    backgroundColor: "#DCFCE7",
    color: "#15803D",
  },

  negativeChange: {
    backgroundColor: "#FEE2E2",
    color: "#B91C1C",
  },

  metricTitle: {
    color: "#6B7280",
    fontSize: "12px",
    marginBottom: "5px",
  },

  metricValue: {
    color: "#1F2937",
    fontSize: "23px",
    fontWeight: "800",
  },

  metricSubtitle: {
    color: "#9CA3AF",
    fontSize: "10px",
    marginTop: "5px",
  },

  mainGrid: {
    display: "grid",
    gridTemplateColumns:
      "minmax(0, 1.4fr) minmax(0, 1fr)",
    gap: "20px",
    marginBottom: "20px",
  },

  bottomGrid: {
    display: "grid",
    gridTemplateColumns:
      "minmax(0, 1.2fr) minmax(0, 1fr)",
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
    marginBottom: "20px",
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

  totalValue: {
    color: "#1976D2",
    fontSize: "17px",
  },

  chart: {
    height: "290px",
    display: "flex",
  },

  yAxis: {
    width: "48px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    color: "#9CA3AF",
    fontSize: "10px",
    paddingBottom: "25px",
  },

  chartArea: {
    flex: 1,
    position: "relative",
    paddingBottom: "25px",
  },

  gridLines: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: "25px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },

  bars: {
    position: "absolute",
    inset: "0 0 25px",
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-around",
    gap: "10px",
    padding: "0 10px",
  },

  barColumn: {
    height: "100%",
    flex: 1,
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-end",
    alignItems: "center",
    position: "relative",
  },

  bar: {
    width: "55%",
    minHeight: "5px",
    backgroundColor: "#1976D2",
    borderRadius: "6px 6px 0 0",
  },

  barValue: {
    position: "absolute",
    bottom: "calc(100% + 5px)",
    color: "#6B7280",
    fontSize: "9px",
    whiteSpace: "nowrap",
  },

  barLabel: {
    position: "absolute",
    bottom: "-21px",
    color: "#6B7280",
    fontSize: "10px",
  },

  ordersChart: {
    display: "flex",
    flexDirection: "column",
    gap: "18px",
    paddingTop: "8px",
  },

  orderRow: {
    display: "grid",
    gridTemplateColumns:
      "35px 1fr 40px",
    alignItems: "center",
    gap: "10px",
  },

  orderMonth: {
    color: "#6B7280",
    fontSize: "11px",
  },

  orderTrack: {
    height: "12px",
    backgroundColor: "#E5E7EB",
    borderRadius: "10px",
    overflow: "hidden",
  },

  orderBar: {
    height: "100%",
    backgroundColor: "#1976D2",
    borderRadius: "10px",
  },

  orderValue: {
    textAlign: "right",
    color: "#1F2937",
    fontSize: "12px",
    fontWeight: "700",
  },

  foodList: {
    display: "flex",
    flexDirection: "column",
  },

  foodRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "13px 0",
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
    fontWeight: "800",
    fontSize: "12px",
  },

  foodInfo: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "3px",
  },

  foodName: {
    color: "#1F2937",
    fontSize: "13px",
  },

  foodOrders: {
    color: "#9CA3AF",
    fontSize: "10px",
  },

  foodRevenue: {
    color: "#1976D2",
    fontSize: "13px",
  },

  statusSummary: {
    display: "flex",
    justifyContent: "center",
    marginBottom: "20px",
  },

  statusCircle: {
    width: "125px",
    height: "125px",
    borderRadius: "50%",
    backgroundColor: "#E3F2FD",
    border: "10px solid #1976D2",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },

  statusList: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },

  statusRow: {
    display: "grid",
    gridTemplateColumns:
      "90px 1fr 35px",
    alignItems: "center",
    gap: "9px",
  },

  statusLabel: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    color: "#4B5563",
    fontSize: "11px",
  },

  statusDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
  },

  deliveredDot: {
    backgroundColor: "#16A34A",
  },

  cancelledDot: {
    backgroundColor: "#DC2626",
  },

  pendingDot: {
    backgroundColor: "#F59E0B",
  },

  preparingDot: {
    backgroundColor: "#1976D2",
  },

  statusProgressTrack: {
    height: "7px",
    backgroundColor: "#F1F5F9",
    borderRadius: "10px",
    overflow: "hidden",
  },

  statusProgress: {
    height: "100%",
    borderRadius: "10px",
  },

  deliveredProgress: {
    backgroundColor: "#16A34A",
  },

  cancelledProgress: {
    backgroundColor: "#DC2626",
  },

  pendingProgress: {
    backgroundColor: "#F59E0B",
  },

  preparingProgress: {
    backgroundColor: "#1976D2",
  },

  statusValue: {
    color: "#1F2937",
    fontSize: "11px",
    textAlign: "right",
  },

  insightCard: {
    backgroundColor: "#E3F2FD",
    border: "1px solid #BFDBFE",
    borderRadius: "14px",
    padding: "17px 20px",
    display: "flex",
    alignItems: "flex-start",
    gap: "13px",
  },

  insightIcon: {
    width: "38px",
    height: "38px",
    borderRadius: "10px",
    backgroundColor: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
    flexShrink: 0,
  },

  insightTitle: {
    margin: 0,
    color: "#0F3D68",
    fontSize: "14px",
  },

  insightText: {
    margin: "5px 0 0",
    color: "#315B7D",
    fontSize: "12px",
    lineHeight: 1.6,
  },
};