import React from "react";

const STATUS_CONFIG = {
  pending: {
    label: "Accept Order",
    nextStatus: "confirmed",
    variant: "primary",
  },

  confirmed: {
    label: "Start Preparing",
    nextStatus: "preparing",
    variant: "primary",
  },

  preparing: {
    label: "Mark Ready",
    nextStatus: "ready",
    variant: "primary",
  },

  ready: {
    label: "Ready",
    nextStatus: "ready",
    variant: "success",
  },

  picked_up: {
    label: "Picked Up",
    nextStatus: "picked_up",
    variant: "info",
  },

  out_for_delivery: {
    label: "Out for Delivery",
    nextStatus: "out_for_delivery",
    variant: "info",
  },

  delivered: {
    label: "Delivered",
    nextStatus: "delivered",
    variant: "success",
  },

  cancelled: {
    label: "Cancelled",
    nextStatus: "cancelled",
    variant: "danger",
  },
};

function OrderStatusButton({
  status = "pending",
  onStatusChange,
  onClick,
  loading = false,
  disabled = false,
  className = "",
}) {
  const normalizedStatus = String(status).toLowerCase();

  const config =
    STATUS_CONFIG[normalizedStatus] ||
    STATUS_CONFIG.pending;

  const handleClick = (event) => {
    event.stopPropagation();

    if (loading || disabled) {
      return;
    }

    if (onStatusChange) {
      onStatusChange(config.nextStatus);
      return;
    }

    if (onClick) {
      onClick(config.nextStatus);
    }
  };

  const isFinalStatus =
    normalizedStatus === "delivered" ||
    normalizedStatus === "cancelled";

  return (
    <button
      type="button"
      className={[
        "order-status-button",
        `order-status-button--${config.variant}`,
        `order-status-button--${normalizedStatus}`,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      onClick={handleClick}
      disabled={
        disabled ||
        loading ||
        isFinalStatus
      }
      aria-label={config.label}
    >
      {loading ? (
        <>
          <span
            className="order-status-button__spinner"
            aria-hidden="true"
          />
          Processing...
        </>
      ) : (
        config.label
      )}
    </button>
  );
}

export default OrderStatusButton;