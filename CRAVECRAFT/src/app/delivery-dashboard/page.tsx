"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bike, IndianRupee, Loader2, MapPin, Navigation, PackageCheck } from "lucide-react";
import type { DeliveryPartner, Order } from "@/types/domain";
import { useApp } from "@/context/AppContext";
import { useLiveLocation } from "@/hooks/useLiveLocation";
import {
  emitOrderSyncEvent,
  useOrderRealtimeSync,
} from "@/hooks/useOrderRealtimeSync";
import { formatPaise } from "@/lib/pricing/calculator";
import { OrderStatusBadge } from "@/components/common/Badges";

export default function DeliveryDashboardPage() {
  const { user, authLoading, notify } = useApp();
  const {
    detectOnce,
    detecting,
    watching,
    startWatching,
    stopWatching,
  } = useLiveLocation();
  const [partner, setPartner] = useState<DeliveryPartner | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [regForm, setRegForm] = useState({
    fullName: "",
    phone: "",
    vehicleType: "ev" as DeliveryPartner["vehicleType"],
    vehicleNumber: "",
  });

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/delivery", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setPartner(data.partner);
        setOrders(data.orders ?? []);
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  const silentRefresh = useCallback(() => {
    void loadData(true);
  }, [loadData]);

  useEffect(() => {
    if (!authLoading && user && ["delivery", "admin"].includes(user.role)) {
      setRegForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.fullName,
        phone: prev.phone || user.phone,
      }));
      void loadData(false);
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [authLoading, loadData, user]);

  useOrderRealtimeSync(silentRefresh, {
    enabled: Boolean(
      !authLoading && user && ["delivery", "admin"].includes(user.role)
    ),
    intervalMs: 4000,
  });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/delivery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(regForm),
    });
    if (res.ok) {
      notify("Delivery partner profile activated!");
      await loadData();
    }
  };

  const handleToggleAvailability = async () => {
    if (!partner) return;
    const res = await fetch("/api/delivery", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAvailable: !partner.isAvailable }),
    });
    if (res.ok) {
      notify(partner.isAvailable ? "You are now Offline" : "You are Online!");
      await loadData();
    }
  };

  const pushPartnerCoords = useCallback(
    async (latitude: number, longitude: number, silent = false) => {
      const res = await fetch("/api/delivery", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentLatitude: latitude,
          currentLongitude: longitude,
        }),
      });
      if (res.ok && !silent) {
        notify(
          `Real GPS shared (${latitude.toFixed(4)}, ${longitude.toFixed(4)}).`
        );
        await loadData();
      }
    },
    [loadData, notify]
  );

  const handleShareRealGps = async () => {
    const pos = await detectOnce();
    if (!pos) {
      notify(
        "Location permission denied. Live GPS tracking stays off (never fabricated).",
        "info"
      );
      return;
    }
    await pushPartnerCoords(pos.latitude, pos.longitude);
  };

  const handleToggleWatchGps = () => {
    if (watching) {
      stopWatching();
      notify("Live GPS broadcast paused.", "info");
      return;
    }
    startWatching((coords) => {
      void pushPartnerCoords(coords.latitude, coords.longitude, true);
    });
    notify("Live GPS broadcast active (uses real device coordinates).", "info");
  };

  const handleUpdateOrder = async (
    orderId: string,
    status: "picked_up" | "delivered"
  ) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      emitOrderSyncEvent(orderId);
      notify(
        status === "picked_up"
          ? "Order marked Picked Up!"
          : "Order Delivered! Earnings credited."
      );
      await loadData(true);
    }
  };

  if (!authLoading && (!user || !["delivery", "admin"].includes(user.role))) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="cc-card p-8">
          <Bike className="mx-auto h-10 w-10 text-[#155EEF]" />
          <h1 className="mt-3 text-2xl font-extrabold text-[#102A56]">
            Delivery Partner Portal
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Sign in with a Delivery Partner account to manage deliveries and
            earnings.
          </p>
          <Link
            href="/auth/login?next=/delivery-dashboard"
            className="mt-5 inline-block rounded-xl bg-[#155EEF] px-6 py-3 text-sm font-bold text-white"
          >
            Sign In as Delivery Partner
          </Link>
        </div>
      </div>
    );
  }

  const activeOrders = orders.filter((o) =>
    ["accepted_by_restaurant", "preparing", "ready_for_pickup", "picked_up"].includes(
      o.status
    )
  );
  const completedOrders = orders.filter((o) => o.status === "delivered");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#155EEF]">
            Delivery Partner Dashboard
          </span>
          <h1 className="text-3xl font-extrabold text-[#102A56]">
            {partner?.fullName || user?.fullName}
          </h1>
        </div>

        {partner && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={detecting}
              onClick={() => void handleShareRealGps()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-[#EFF6FF] px-3.5 py-2 text-xs font-bold text-[#155EEF] disabled:opacity-50"
            >
              {detecting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Navigation className="h-3.5 w-3.5" />
              )}
              {detecting ? "Detecting GPS..." : "Detect & Share GPS"}
            </button>
            <button
              type="button"
              onClick={handleToggleWatchGps}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold ${
                watching
                  ? "border-emerald-300 bg-emerald-50 text-[#16A34A]"
                  : "border-slate-200 bg-white text-slate-700"
              }`}
            >
              {watching ? "Live GPS: ON" : "Live GPS: OFF"}
            </button>
            <button
              type="button"
              onClick={() => void handleToggleAvailability()}
              className={`rounded-xl px-4 py-2 text-xs font-bold text-white ${
                partner.isAvailable ? "bg-[#16A34A]" : "bg-slate-600"
              }`}
            >
              {partner.isAvailable ? "Online • Ready" : "Offline"}
            </button>
          </div>
        )}
      </div>

      {!loading && !partner ? (
        <form
          onSubmit={handleRegister}
          className="cc-card max-w-lg p-6 space-y-4"
        >
          <h2 className="text-xl font-extrabold text-[#102A56]">
            Complete Delivery Partner Registration
          </h2>
          <input
            required
            placeholder="Full Name"
            value={regForm.fullName}
            onChange={(e) =>
              setRegForm({ ...regForm, fullName: e.target.value })
            }
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="Phone Number"
            value={regForm.phone}
            onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <select
            value={regForm.vehicleType}
            onChange={(e) =>
              setRegForm({
                ...regForm,
                vehicleType: e.target.value as DeliveryPartner["vehicleType"],
              })
            }
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="ev">Electric Scooter / EV</option>
            <option value="bike">Motorcycle</option>
            <option value="scooter">Scooter</option>
            <option value="bicycle">Bicycle</option>
          </select>
          <input
            required
            placeholder="Vehicle Registration Number"
            value={regForm.vehicleNumber}
            onChange={(e) =>
              setRegForm({ ...regForm, vehicleNumber: e.target.value })
            }
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-[#155EEF] py-2.5 text-sm font-bold text-white"
          >
            Activate Rider Profile
          </button>
        </form>
      ) : (
        partner && (
          <>
            {/* Earnings & Summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="cc-card p-5">
                <IndianRupee className="h-5 w-5 text-[#16A34A]" />
                <p className="mt-2 text-xs font-bold text-slate-500">
                  Total Earnings
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#102A56]">
                  {formatPaise(partner.totalEarningsPaise)}
                </p>
              </div>
              <div className="cc-card p-5">
                <PackageCheck className="h-5 w-5 text-[#155EEF]" />
                <p className="mt-2 text-xs font-bold text-slate-500">
                  Completed Deliveries
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#102A56]">
                  {partner.totalDeliveries}
                </p>
              </div>
              <div className="cc-card p-5">
                <Bike className="h-5 w-5 text-[#102A56]" />
                <p className="mt-2 text-xs font-bold text-slate-500">
                  Vehicle & Rating
                </p>
                <p className="mt-1 text-lg font-extrabold text-[#102A56]">
                  {partner.vehicleNumber} • ★ {partner.rating.toFixed(1)}
                </p>
              </div>
            </div>

            {/* Assigned & Available Orders */}
            <section className="space-y-4">
              <h2 className="text-xl font-extrabold text-[#102A56]">
                Active & Pickup-Ready Orders ({activeOrders.length})
              </h2>
              {activeOrders.length === 0 ? (
                <div className="cc-card p-8 text-center text-sm text-slate-500">
                  No active or pickup-ready deliveries right now.
                </div>
              ) : (
                activeOrders.map((order) => (
                  <div key={order.id} className="cc-card p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-[#155EEF]">
                          {order.orderNumber}
                        </span>
                        <h3 className="text-base font-extrabold text-[#102A56]">
                          {order.restaurantName} → {order.customerName}
                        </h3>
                      </div>
                      <OrderStatusBadge status={order.status} />
                    </div>

                    <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                      <div className="rounded-xl bg-[#F8FAFC] p-3">
                        <p className="font-bold text-slate-500 flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#155EEF]" />
                          Pickup Restaurant
                        </p>
                        <p className="mt-1 font-semibold text-[#102A56]">
                          {order.restaurantAddress}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#F8FAFC] p-3">
                        <p className="font-bold text-slate-500 flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#16A34A]" />
                          Drop Customer ({order.customerPhone})
                        </p>
                        <p className="mt-1 font-semibold text-[#102A56]">
                          {order.addressSnapshot.line1},{" "}
                          {order.addressSnapshot.city} -{" "}
                          {order.addressSnapshot.pincode}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {order.status === "ready_for_pickup" && (
                        <button
                          type="button"
                          onClick={() =>
                            void handleUpdateOrder(order.id, "picked_up")
                          }
                          className="rounded-xl bg-[#155EEF] px-4 py-2 text-xs font-bold text-white"
                        >
                          Claim & Mark Picked Up
                        </button>
                      )}
                      {order.status === "picked_up" && (
                        <button
                          type="button"
                          onClick={() =>
                            void handleUpdateOrder(order.id, "delivered")
                          }
                          className="rounded-xl bg-[#16A34A] px-4 py-2 text-xs font-bold text-white"
                        >
                          Mark Delivered
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </section>

            {/* Delivery History */}
            <section className="space-y-3">
              <h2 className="text-xl font-extrabold text-[#102A56]">
                Delivery History ({completedOrders.length})
              </h2>
              {completedOrders.map((order) => (
                <div
                  key={order.id}
                  className="cc-card flex flex-wrap items-center justify-between gap-2 p-4 text-xs"
                >
                  <div>
                    <span className="font-bold text-[#102A56]">
                      {order.orderNumber}
                    </span>{" "}
                    • {order.restaurantName}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-[#16A34A]">
                      +₹35 Delivery Earning
                    </span>
                    <OrderStatusBadge status={order.status} />
                  </div>
                </div>
              ))}
            </section>
          </>
        )
      )}
    </div>
  );
}
