const EmptyState = ({
  title = "No data found",
  message = "There is nothing to display here yet.",
  action = null,
}) => {
  return (
    <div className="cc-empty-state">
      <div className="cc-empty-icon" aria-hidden="true">
        ∅
      </div>

      <h3>{title}</h3>

      <p>{message}</p>

      {action ? (
        <div className="cc-empty-action">
          {action}
        </div>
      ) : null}
    </div>
  );
};

export default EmptyState;