import type { DietaryType, OrderStatus } from "@/types/domain";

export function DietaryBadge({ type }: { type: DietaryType }) {
  const isVeg = type === "veg";
  const isEgg = type === "egg";
  const borderColor = isVeg
    ? "border-[#16A34A]"
    : isEgg
    ? "border-amber-500"
    : "border-red-600";
  const dotColor = isVeg
    ? "bg-[#16A34A]"
    : isEgg
    ? "bg-amber-500"
    : "bg-red-600";
  const label = isVeg ? "Vegetarian" : isEgg ? "Contains Egg" : "Non-Vegetarian";

  return (
    <span
      title={label}
      aria-label={label}
      className={`inline-flex h-4 w-4 items-center justify-center rounded-[4px] border-[1.5px] bg-white ${borderColor}`}
    >
      <span className={`h-2 w-2 rounded-full ${dotColor}`} />
    </span>
  );
}

const STATUS_STYLES: Record<OrderStatus, { label: string; cls: string }> = {
  pending_payment: {
    label: "Pending Payment",
    cls: "bg-amber-50 text-amber-800 border-amber-200",
  },
  confirmed: {
    label: "Confirmed",
    cls: "bg-blue-50 text-[#155EEF] border-blue-200",
  },
  accepted_by_restaurant: {
    label: "Accepted",
    cls: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  preparing: {
    label: "Preparing",
    cls: "bg-sky-50 text-sky-800 border-sky-200",
  },
  ready_for_pickup: {
    label: "Ready for Pickup",
    cls: "bg-violet-50 text-violet-800 border-violet-200",
  },
  picked_up: {
    label: "Out for Delivery",
    cls: "bg-blue-100 text-[#102A56] border-blue-300",
  },
  delivered: {
    label: "Delivered",
    cls: "bg-emerald-50 text-[#16A34A] border-emerald-200",
  },
  rejected: {
    label: "Rejected",
    cls: "bg-red-50 text-red-700 border-red-200",
  },
  cancelled: {
    label: "Cancelled",
    cls: "bg-slate-100 text-slate-700 border-slate-300",
  },
  payment_failed: {
    label: "Payment Failed",
    cls: "bg-red-50 text-red-700 border-red-200",
  },
  refunded: {
    label: "Refunded",
    cls: "bg-purple-50 text-purple-700 border-purple-200",
  },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const cfg = STATUS_STYLES[status] ?? {
    label: status,
    cls: "bg-slate-100 text-slate-700 border-slate-200",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cfg.cls}`}
    >
      {cfg.label}
    </span>
  );
}
