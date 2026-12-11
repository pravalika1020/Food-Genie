export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "picked_up"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "failed";

export type OrderStatusInfo = {
  label: string;
  shortLabel: string;
  color: string;
  backgroundColor: string;
  icon: string;
};

const STATUS_INFO: Record<OrderStatus, OrderStatusInfo> = {
  pending: {
    label: "Order Placed",
    shortLabel: "Pending",
    color: "#F59E0B",
    backgroundColor: "#FFF7E6",
    icon: "⏳",
  },

  confirmed: {
    label: "Order Confirmed",
    shortLabel: "Confirmed",
    color: "#2563EB",
    backgroundColor: "#EAF2FF",
    icon: "✓",
  },

  preparing: {
    label: "Preparing Food",
    shortLabel: "Preparing",
    color: "#EA580C",
    backgroundColor: "#FFF0E8",
    icon: "👨‍🍳",
  },

  ready: {
    label: "Ready for Pickup",
    shortLabel: "Ready",
    color: "#7C3AED",
    backgroundColor: "#F3E8FF",
    icon: "📦",
  },

  picked_up: {
    label: "Picked Up",
    shortLabel: "Picked Up",
    color: "#0891B2",
    backgroundColor: "#E6F8FC",
    icon: "🛵",
  },

  out_for_delivery: {
    label: "Out for Delivery",
    shortLabel: "On the Way",
    color: "#2563EB",
    backgroundColor: "#EAF2FF",
    icon: "🛵",
  },

  delivered: {
    label: "Delivered",
    shortLabel: "Delivered",
    color: "#16A34A",
    backgroundColor: "#EAF8EE",
    icon: "✓",
  },

  cancelled: {
    label: "Order Cancelled",
    shortLabel: "Cancelled",
    color: "#DC2626",
    backgroundColor: "#FEECEC",
    icon: "✕",
  },

  failed: {
    label: "Order Failed",
    shortLabel: "Failed",
    color: "#DC2626",
    backgroundColor: "#FEECEC",
    icon: "!",
  },
};

const normalizeStatus = (
  status: string | null | undefined
): OrderStatus => {
  const normalized = String(status || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

  if (
    Object.prototype.hasOwnProperty.call(
      STATUS_INFO,
      normalized
    )
  ) {
    return normalized as OrderStatus;
  }

  return "pending";
};

export const getOrderStatusInfo = (
  status: string | null | undefined
): OrderStatusInfo => {
  return STATUS_INFO[normalizeStatus(status)];
};

export const getOrderStatusLabel = (
  status: string | null | undefined
): string => {
  return getOrderStatusInfo(status).label;
};

export const getOrderStatusShortLabel = (
  status: string | null | undefined
): string => {
  return getOrderStatusInfo(status).shortLabel;
};

export const getOrderStatusColor = (
  status: string | null | undefined
): string => {
  return getOrderStatusInfo(status).color;
};

export const getOrderStatusBackgroundColor = (
  status: string | null | undefined
): string => {
  return getOrderStatusInfo(status).backgroundColor;
};

export const getOrderStatusIcon = (
  status: string | null | undefined
): string => {
  return getOrderStatusInfo(status).icon;
};

export const isActiveOrder = (
  status: string | null | undefined
): boolean => {
  const normalized = normalizeStatus(status);

  return [
    "pending",
    "confirmed",
    "preparing",
    "ready",
    "picked_up",
    "out_for_delivery",
  ].includes(normalized);
};

export const isCompletedOrder = (
  status: string | null | undefined
): boolean => {
  return normalizeStatus(status) === "delivered";
};

export const isCancelledOrder = (
  status: string | null | undefined
): boolean => {
  const normalized = normalizeStatus(status);

  return (
    normalized === "cancelled" ||
    normalized === "failed"
  );
};

export const canCancelOrder = (
  status: string | null | undefined
): boolean => {
  const normalized = normalizeStatus(status);

  return [
    "pending",
    "confirmed",
    "preparing",
  ].includes(normalized);
};

export const canTrackOrder = (
  status: string | null | undefined
): boolean => {
  return isActiveOrder(status);
};

export const canReorder = (
  status: string | null | undefined
): boolean => {
  return [
    "delivered",
    "cancelled",
    "failed",
  ].includes(normalizeStatus(status));
};

export const getOrderStatusProgress = (
  status: string | null | undefined
): number => {
  const normalized = normalizeStatus(status);

  const progress: Record<OrderStatus, number> = {
    pending: 0.1,
    confirmed: 0.25,
    preparing: 0.45,
    ready: 0.6,
    picked_up: 0.75,
    out_for_delivery: 0.9,
    delivered: 1,
    cancelled: 0,
    failed: 0,
  };

  return progress[normalized];
};

export const getOrderStatusList = (): OrderStatus[] => {
  return [
    "pending",
    "confirmed",
    "preparing",
    "ready",
    "picked_up",
    "out_for_delivery",
    "delivered",
  ];
};