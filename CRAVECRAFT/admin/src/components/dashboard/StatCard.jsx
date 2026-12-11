const StatCard = ({
  title,
  value = 0,
  subtitle = "",
  icon = "•",
  trend,
  trendType = "neutral",
}) => {
  const hasTrend =
    trend !== undefined &&
    trend !== null &&
    trend !== "";

  return (
    <div className="cc-stat-card">
      <div className="cc-stat-card-top">
        <div className="cc-stat-icon" aria-hidden="true">
          {icon}
        </div>

        {hasTrend ? (
          <span
            className={`cc-stat-trend cc-stat-trend-${trendType}`}
          >
            {trend}
          </span>
        ) : null}
      </div>

      <div className="cc-stat-content">
        <p className="cc-stat-title">{title}</p>

        <h3 className="cc-stat-value">{value}</h3>

        {subtitle ? (
          <p className="cc-stat-subtitle">{subtitle}</p>
        ) : null}
      </div>
    </div>
  );
};

export default StatCard;