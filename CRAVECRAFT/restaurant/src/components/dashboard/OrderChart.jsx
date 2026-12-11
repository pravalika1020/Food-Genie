import React from "react";

function OrderChart({
  data = [],
  title = "Orders Overview",
}) {
  const chartData = data.length
    ? data
    : [
        { label: "Mon", value: 12 },
        { label: "Tue", value: 18 },
        { label: "Wed", value: 15 },
        { label: "Thu", value: 24 },
        { label: "Fri", value: 20 },
        { label: "Sat", value: 30 },
        { label: "Sun", value: 26 },
      ];

  const maxValue = Math.max(
    ...chartData.map((item) => Number(item.value) || 0),
    1
  );

  return (
    <div className="dashboard-chart dashboard-chart--orders">
      <div className="dashboard-chart__header">
        <div>
          <h3>{title}</h3>
          <span>Orders received</span>
        </div>
      </div>

      <div className="dashboard-chart__body">
        <div className="dashboard-chart__y-axis">
          <span>{maxValue}</span>
          <span>{Math.round(maxValue * 0.75)}</span>
          <span>{Math.round(maxValue * 0.5)}</span>
          <span>{Math.round(maxValue * 0.25)}</span>
          <span>0</span>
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
                    className="dashboard-chart__bar"
                    style={{ height }}
                    title={`${item.label}: ${value} orders`}
                  >
                    <span>{value}</span>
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

export default OrderChart;