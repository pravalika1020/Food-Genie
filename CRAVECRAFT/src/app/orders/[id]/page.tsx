"use client";

import React, { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Phone,
  RefreshCw,
  Star,
} from "lucide-react";
import type { Order, OrderStatus } from "@/types/domain";
import { useApp } from "@/context/AppContext";
import {
  emitOrderSyncEvent,
  useOrderRealtimeSync,
} from "@/hooks/useOrderRealtimeSync";
import { formatPaise } from "@/lib/pricing/calculator";
import { DietaryBadge, OrderStatusBadge } from "@/components/common/Badges";
import { DeliveryMapCard } from "@/components/maps/DeliveryMapCard";
import { AiOrderAssistant } from "@/components/orders/AiOrderAssistant";

const LIFECYCLE_STEPS: Array<{ status: OrderStatus; label: string }> = [
  { status: "pending_payment", label: "Pending Payment" },
  { status: "confirmed", label: "Confirmed" },
  { status: "accepted_by_restaurant", label: "Accepted by Restaurant" },
  { status: "preparing", label: "Preparing" },
  { status: "ready_for_pickup", label: "Ready for Pickup" },
  { status: "picked_up", label: "Picked Up" },
  { status: "delivered", label: "Delivered" },
];

export default function OrderTrackingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user, notify } = useApp();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [complaintOpen, setComplaintOpen] = useState(false);
  const [complaintSubject, setComplaintSubject] = useState("");
  const [complaintDesc, setComplaintDesc] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSent, setReviewSent] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const fetchOrder = useCallback(async () => {
    try {
      const res = await fetch(`/api/orders/${id}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setOrder(data.order);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void fetchOrder();
  }, [fetchOrder]);

  useEffect(() => {
    if (
      !order ||
      order.status === "delivered" ||
      order.status === "cancelled" ||
      order.status === "rejected"
    ) {
      return;
    }
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [order]);

  useOrderRealtimeSync(fetchOrder, {
    orderId: id,
    enabled: true,
    intervalMs: 2500,
  });

  const handleCancelOrder = async () => {
    if (!order) return;
    const res = await fetch(`/api/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "cancelled",
        note: "Cancelled by customer",
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setOrder(data.order);
      emitOrderSyncEvent(order.id);
      notify("Order cancelled.", "info");
    } else {
      notify(data.error || "Cannot cancel order.", "error");
    }
  };

  const handleComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;
    const res = await fetch("/api/complaints", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: order.id,
        subject: complaintSubject,
        description: complaintDesc,
      }),
    });
    if (res.ok) {
      notify("Support ticket submitted to CraveCraft Admin.");
      setComplaintOpen(false);
      setComplaintSubject("");
      setComplaintDesc("");
    } else {
      notify("Could not submit complaint.", "error");
    }
  };

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        restaurantId: order.restaurantId,
        foodItemId: order.items[0]?.foodItemId,
        orderId: order.id,
        rating: reviewRating,
        comment: reviewComment,
      }),
    });
    if (res.ok) {
      setReviewSent(true);
      notify("Thank you for your review!");
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="h-80 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="cc-card p-8">
          <h1 className="text-xl font-extrabold text-[#102A56]">
            Order not found or unauthorized
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {user
              ? "This order does not belong to your account."
              : "Please sign in to view your order tracking."}
          </p>
          <Link
            href="/orders"
            className="mt-5 inline-block rounded-xl bg-[#155EEF] px-5 py-2.5 text-sm font-bold text-white"
          >
            Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  const currentIdx = LIFECYCLE_STEPS.findIndex(
    (s) => s.status === order.status
  );
  const canCancel = [
    "pending_payment",
    "confirmed",
    "accepted_by_restaurant",
  ].includes(order.status);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/orders"
            className="text-xs font-bold text-[#155EEF] hover:underline"
          >
            ← Back to Order History
          </Link>
          <h1 className="mt-1 text-2xl font-extrabold text-[#102A56] sm:text-3xl">
            Order {order.orderNumber}
          </h1>
          <p className="text-sm text-slate-600">{order.restaurantName}</p>
        </div>

        <div className="flex items-center gap-3">
          <OrderStatusBadge status={order.status} />
          <button
            type="button"
            onClick={() => void fetchOrder()}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#172554]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Sync
          </button>
          {canCancel && order.customerId === user?.id && (
            <button
              type="button"
              onClick={() => void handleCancelOrder()}
              className="rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
            >
              Cancel Order
            </button>
          )}
        </div>
      </div>

      {/* 7-Stage Lifecycle Progress */}
      <div className="cc-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-extrabold text-[#102A56]">
              Live Order Lifecycle
            </h2>
            {order.status !== "delivered" &&
              order.status !== "cancelled" &&
              order.status !== "rejected" && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-[#16A34A]">
                  <span className="h-2 w-2 rounded-full bg-[#16A34A] animate-pulse" />
                  LIVE TRACKING
                </span>
              )}
          </div>
          {order.status !== "cancelled" &&
            order.status !== "rejected" &&
            (() => {
              if (order.status === "delivered") {
                return (
                  <span className="text-xs font-extrabold text-[#16A34A]">
                    Delivered cleanly
                  </span>
                );
              }
              const confirmedEv = order.statusTimeline.find(
                (ev) => ev.status === "confirmed"
              );
              const startMs = new Date(
                confirmedEv?.timestamp ?? order.createdAt
              ).getTime();
              const remainingSec = Math.max(
                0,
                Math.round(90 - (nowMs - startMs) / 1000)
              );
              const mins = Math.floor(remainingSec / 60);
              const secs = remainingSec % 60;
              return (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#EFF6FF] px-3 py-1 text-xs font-extrabold text-[#155EEF]">
                  <Clock className="h-3.5 w-3.5" />
                  ETA {mins}:{secs.toString().padStart(2, "0")}
                </span>
              );
            })()}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {LIFECYCLE_STEPS.map((step, idx) => {
            const reached = currentIdx >= idx;
            return (
              <div
                key={step.status}
                className={`rounded-2xl border p-3 text-center transition ${
                  reached
                    ? "border-[#155EEF] bg-[#EFF6FF]"
                    : "border-slate-200 bg-slate-50 opacity-60"
                }`}
              >
                <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-xs">
                  {reached ? (
                    <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                  ) : (
                    <Clock className="h-4 w-4 text-slate-400" />
                  )}
                </div>
                <p className="mt-2 text-[11px] font-bold text-[#102A56]">
                  {step.label}
                </p>
              </div>
            );
          })}
        </div>

        {/* Status Timeline Log */}
        <div className="mt-6 border-t border-slate-100 pt-4 space-y-2">
          {order.statusTimeline.map((ev, i) => (
            <div
              key={`${ev.status}-${i}`}
              className="flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#155EEF]" />
                <span className="font-bold text-[#102A56]">{ev.label}</span>
                {ev.note && <span className="text-slate-500">— {ev.note}</span>}
              </div>
              <span className="text-slate-400">
                {new Date(ev.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <DeliveryMapCard
            pickupLabel={order.restaurantName}
            pickupAddress={order.restaurantAddress}
            dropLabel={order.addressSnapshot.label}
            dropAddress={`${order.addressSnapshot.line1}, ${order.addressSnapshot.city} - ${order.addressSnapshot.pincode}`}
            dropLatitude={order.addressSnapshot.latitude}
            dropLongitude={order.addressSnapshot.longitude}
          />

          {order.deliveryPartnerName && (
            <div className="cc-card flex items-center justify-between p-4">
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">
                  Assigned Delivery Partner
                </p>
                <p className="text-sm font-extrabold text-[#102A56]">
                  {order.deliveryPartnerName}
                </p>
              </div>
              {order.deliveryPartnerPhone && (
                <a
                  href={`tel:${order.deliveryPartnerPhone}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#EFF6FF] px-3.5 py-2 text-xs font-bold text-[#155EEF]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {order.deliveryPartnerPhone}
                </a>
              )}
            </div>
          )}

          {/* Review after delivery */}
          {order.status === "delivered" &&
            order.customerId === user?.id &&
            !reviewSent && (
              <form onSubmit={handleReview} className="cc-card p-5 space-y-3">
                <h3 className="flex items-center gap-2 text-base font-extrabold text-[#102A56]">
                  <Star className="h-4 w-4 text-[#16A34A]" />
                  Rate Your Order
                </h3>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setReviewRating(r)}
                      className={`rounded-lg px-3 py-1 text-xs font-bold ${
                        reviewRating >= r
                          ? "bg-[#16A34A] text-white"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {r}★
                    </button>
                  ))}
                </div>
                <textarea
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share how the food and pricing experience was..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs"
                  rows={2}
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#155EEF] px-4 py-2 text-xs font-bold text-white"
                >
                  Submit Review
                </button>
              </form>
            )}
        </div>

        {/* Receipt & Support */}
        <div className="lg:col-span-5 space-y-6">
          <AiOrderAssistant order={order} />
          <div className="cc-card p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-[#102A56]">
              Order Receipt
            </h2>

            <div className="space-y-2.5 border-b border-slate-100 pb-4">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <DietaryBadge type={item.dietaryType} />
                    <span className="font-semibold text-[#172554]">
                      {item.quantity} × {item.foodName}
                    </span>
                  </div>
                  <span className="font-bold text-[#102A56]">
                    {formatPaise(item.lineTotalPaise)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Food Subtotal</span>
                <span className="font-bold">
                  {formatPaise(order.pricing.foodSubtotalPaise)}
                </span>
              </div>
              {order.pricing.additionalDiscountPaise > 0 && (
                <div className="flex justify-between text-[#16A34A]">
                  <span>Coupon Discount</span>
                  <span className="font-bold">
                    -{formatPaise(order.pricing.additionalDiscountPaise)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Delivery Fee</span>
                <span className="font-bold">
                  {order.pricing.deliveryFeePaise === 0
                    ? "FREE (₹0)"
                    : formatPaise(order.pricing.deliveryFeePaise)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Taxes &amp; Charges</span>
                <span className="font-bold">
                  {formatPaise(
                    order.pricing.taxPaise + order.pricing.platformFeePaise
                  )}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-[#102A56]">
                <span>Total ({order.paymentMethod.toUpperCase()})</span>
                <span>{formatPaise(order.pricing.finalPayablePaise)}</span>
              </div>
            </div>

            {order.customerId === user?.id && (
              <div className="border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setComplaintOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#155EEF]"
                >
                  <AlertCircle className="h-4 w-4" />
                  Need help or have an issue with this order?
                </button>

                {complaintOpen && (
                  <form onSubmit={handleComplaint} className="mt-3 space-y-2">
                    <input
                      required
                      placeholder="Issue subject"
                      value={complaintSubject}
                      onChange={(e) => setComplaintSubject(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <textarea
                      required
                      placeholder="Describe the issue..."
                      value={complaintDesc}
                      onChange={(e) => setComplaintDesc(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      rows={2}
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#102A56] px-4 py-2 text-xs font-bold text-white"
                    >
                      Submit Support Ticket
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
