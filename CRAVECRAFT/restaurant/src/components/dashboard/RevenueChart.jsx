import React from "react";

function RevenueChart({
  data = [],
  title = "Revenue Overview",
}) {
  const chartData = data.length
    ? data
    : [
        { label: "Mon", value: 4200 },
        { label: "Tue", value: 5800 },
        { label: "Wed", value: 4900 },
        { label: "Thu", value: 7200 },
        { label: "Fri", value: 6800 },
        { label: "Sat", value: 8900 },
        { label: "Sun", value: 7600 },
      ];

  const maxValue = Math.max(
    ...chartData.map((item) => Number(item.value) || 0),
    1
  );

  const formatCurrency = (value) => {
    const amount = Number(value) || 0;

    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L`;
    }

    if (amount >= 1000) {
      return `₹${(amount / 1000).toFixed(1)}K`;
    }

    return `₹${amount.toFixed(0)}`;
  };

  return (
    <div className="dashboard-chart dashboard-chart--revenue">
      <div className="dashboard-chart__header">
        <div>
          <h3>{title}</h3>
          <span>Revenue generated</span>
        </div>
      </div>

      <div className="dashboard-chart__body">
        <div className="dashboard-chart__y-axis">
          <span>{formatCurrency(maxValue)}</span>
          <span>{formatCurrency(maxValue * 0.75)}</span>
          <span>{formatCurrency(maxValue * 0.5)}</span>
          <span>{formatCurrency(maxValue * 0.25)}</span>
          <span>₹0</span>
        </div>

        <div className="dashboard-chart__area">
          <div className="dashboard-chart__grid">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>

          <div className="dashboard-chart__bars">
            {chartData.map((item, index) => {
              const value = Number(item.value) || 0;

              const height = `${Math.max(
                (value / maxValue) * 100,
                4
              )}%`;

              return (
                <div
                  className="dashboard-chart__bar-wrapper"
                  key={item.label || index}
                >
                  <div
                    className="dashboard-chart__bar dashboard-chart__bar--revenue"
                    style={{ height }}
                    title={`${item.label}: ₹${value.toFixed(2)}`}
                  >
                    <span>{formatCurrency(value)}</span>
                  </div>

                  <span className="dashboard-chart__label">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default RevenueChart;