import React from "react";

function SalesCard({
  title = "Today's Sales",
  amount = 0,
  orders = 0,
  change,
  changeLabel = "vs yesterday",
  icon = "₹",
}) {
  const numericAmount = Number(amount) || 0;
  const numericOrders = Number(orders) || 0;

  const hasChange = change !== undefined && change !== null;
  const numericChange = hasChange ? Number(change) || 0 : 0;
  const isPositive = numericChange >= 0;

  const formatAmount = (value) => {
    if (value >= 100000) {
      return `₹${(value / 100000).toFixed(1)}L`;
    }

    if (value >= 1000) {
      return `₹${(value / 1000).toFixed(1)}K`;
    }

    return `₹${value.toFixed(0)}`;
  };

  return (
    <div className="sales-card">
      <div className="sales-card__top">
        <div className="sales-card__icon">
          {icon}
        </div>

        {hasChange && (
          <span
            className={`sales-card__change ${
              isPositive
                ? "sales-card__change--positive"
                : "sales-card__change--negative"
            }`}
          >
            {isPositive ? "↑" : "↓"}{" "}
            {Math.abs(numericChange).toFixed(1)}%
          </span>
        )}
      </div>

      <div className="sales-card__content">
        <span className="sales-card__title">{title}</span>

        <strong className="sales-card__amount">
          {formatAmount(numericAmount)}
        </strong>

        <div className="sales-card__footer">
          <span>
            {numericOrders}{" "}
            {numericOrders === 1 ? "order" : "orders"}
          </span>

          {hasChange && (
            <span>{changeLabel}</span>
          )}
        </div>
      </div>
    </div>
  );
}

export default SalesCard;