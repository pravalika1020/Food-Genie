"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  IndianRupee,
  Settings,
  ShieldAlert,
  Store,
  Users,
} from "lucide-react";
import type {
  Complaint,
  Coupon,
  DeliveryPartner,
  FoodCategory,
  Offer,
  Order,
  PricingSettings,
  Profile,
  Restaurant,
} from "@/types/domain";
import { useApp } from "@/context/AppContext";
import { formatPaise } from "@/lib/pricing/calculator";
import { OrderStatusBadge } from "@/components/common/Badges";

interface AdminOverviewData {
  metrics: {
    totalCustomers: number;
    totalRestaurants: number;
    pendingApprovals: number;
    totalOrders: number;
    totalRevenuePaise: number;
    platformFeeRevenuePaise: number;
    openComplaints: number;
  };
  profiles: Profile[];
  restaurants: Restaurant[];
  orders: Order[];
  deliveryPartners: DeliveryPartner[];
  categories: FoodCategory[];
  coupons: Coupon[];
  offers: Offer[];
  complaints: Complaint[];
  pricingSettings: PricingSettings;
}

export default function AdminDashboardPage() {
  const { user, authLoading, notify } = useApp();
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [tab, setTab] = useState<
    | "overview"
    | "restaurants"
    | "orders"
    | "users"
    | "catalog"
    | "pricing"
    | "complaints"
  >("overview");

  const [pricingForm, setPricingForm] = useState({
    freeDeliveryThresholdRupees: "99",
    deliveryFeeRupees: "29",
    platformFeeRupees: "2",
    defaultTaxRatePercent: "5",
  });

  const [newCatName, setNewCatName] = useState("");
  const [newCoupon, setNewCoupon] = useState({
    code: "",
    title: "",
    discountType: "percent" as "percent" | "flat",
    discountValue: "15",
    minOrderRupees: "99",
    maxDiscountRupees: "50",
  });

  const loadOverview = useCallback(async () => {
    const res = await fetch("/api/admin/overview", { cache: "no-store" });
    if (res.ok) {
      const json: AdminOverviewData = await res.json();
      setData(json);
      setPricingForm({
        freeDeliveryThresholdRupees: String(
          json.pricingSettings.freeDeliveryThresholdPaise / 100
        ),
        deliveryFeeRupees: String(json.pricingSettings.deliveryFeePaise / 100),
        platformFeeRupees: String(json.pricingSettings.platformFeePaise / 100),
        defaultTaxRatePercent: String(
          json.pricingSettings.defaultTaxRateBps / 100
        ),
      });
    }
  }, []);

  useEffect(() => {
    if (!authLoading && user?.role === "admin") {
      void loadOverview();
    }
  }, [authLoading, loadOverview, user]);

  const adminPatch = async (payload: Record<string, unknown>, msg: string) => {
    const res = await fetch("/api/admin/overview", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      notify(msg);
      await loadOverview();
    } else {
      notify("Admin action failed.", "error");
    }
  };

  if (!authLoading && user?.role !== "admin") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="cc-card p-8">
          <ShieldAlert className="mx-auto h-10 w-10 text-red-600" />
          <h1 className="mt-3 text-2xl font-extrabold text-[#102A56]">
            Authorized Administrators Only
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Access to CraveCraft Admin Control Panel is restricted to
            authenticated administrators.
          </p>
          <Link
            href="/auth/login?next=/admin"
            className="mt-5 inline-block rounded-xl bg-[#155EEF] px-6 py-3 text-sm font-bold text-white"
          >
            Sign In as Admin
          </Link>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#155EEF]">
            CraveCraft Control Panel
          </span>
          <h1 className="text-3xl font-extrabold text-[#102A56]">
            Admin Dashboard
          </h1>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="cc-card p-5">
          <Users className="h-5 w-5 text-[#155EEF]" />
          <p className="mt-2 text-xs font-bold text-slate-500">
            Total Customers
          </p>
          <p className="text-2xl font-extrabold text-[#102A56]">
            {data.metrics.totalCustomers}
          </p>
        </div>
        <div className="cc-card p-5">
          <Store className="h-5 w-5 text-[#155EEF]" />
          <p className="mt-2 text-xs font-bold text-slate-500">
            Registered Restaurants
          </p>
          <p className="text-2xl font-extrabold text-[#102A56]">
            {data.metrics.totalRestaurants}{" "}
            <span className="text-xs font-semibold text-amber-600">
              ({data.metrics.pendingApprovals} pending)
            </span>
          </p>
        </div>
        <div className="cc-card p-5">
          <IndianRupee className="h-5 w-5 text-[#16A34A]" />
          <p className="mt-2 text-xs font-bold text-slate-500">
            Revenue ({data.metrics.totalOrders} orders)
          </p>
          <p className="text-2xl font-extrabold text-[#102A56]">
            {formatPaise(data.metrics.totalRevenuePaise)}
          </p>
          <p className="text-[11px] text-slate-500">
            Platform fees: {formatPaise(data.metrics.platformFeeRevenuePaise)}
          </p>
        </div>
        <div className="cc-card p-5">
          <AlertTriangle className="h-5 w-5 text-amber-600" />
          <p className="mt-2 text-xs font-bold text-slate-500">
            Open Complaints
          </p>
          <p className="text-2xl font-extrabold text-[#102A56]">
            {data.metrics.openComplaints}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: "overview", label: "Sales Reports" },
          { id: "restaurants", label: "Restaurants" },
          { id: "orders", label: "Orders" },
          { id: "users", label: "Users & Riders" },
          { id: "catalog", label: "Categories & Coupons" },
          { id: "pricing", label: "Pricing & Fees" },
          { id: "complaints", label: "Complaints" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${
              tab === t.id
                ? "bg-[#155EEF] text-white"
                : "bg-white border border-slate-200 text-slate-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="cc-card p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-[#102A56]">
            Sales Report by Restaurant
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2">Restaurant</th>
                  <th className="py-2">Orders</th>
                  <th className="py-2">Food Sales</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.restaurants.map((r) => {
                  const rOrders = data.orders.filter(
                    (o) => o.restaurantId === r.id
                  );
                  const rTotal = rOrders.reduce(
                    (s, o) => s + o.pricing.foodSubtotalPaise,
                    0
                  );
                  return (
                    <tr key={r.id} className="border-b border-slate-100">
                      <td className="py-3 font-bold text-[#102A56]">{r.name}</td>
                      <td className="py-3">{rOrders.length}</td>
                      <td className="py-3 font-bold">{formatPaise(rTotal)}</td>
                      <td className="py-3">
                        {r.isApproved ? "Approved" : "Pending"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "restaurants" && (
        <div className="space-y-3">
          {data.restaurants.map((r) => (
            <div
              key={r.id}
              className="cc-card flex flex-wrap items-center justify-between gap-4 p-4"
            >
              <div>
                <h3 className="text-sm font-extrabold text-[#102A56]">
                  {r.name}
                </h3>
                <p className="text-xs text-slate-500">
                  {r.address}, {r.city} • {r.cuisines.join(", ")}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  void adminPatch(
                    {
                      action: "approve_restaurant",
                      restaurantId: r.id,
                      isApproved: !r.isApproved,
                    },
                    r.isApproved ? "Restaurant suspended" : "Restaurant approved"
                  )
                }
                className={`rounded-xl px-4 py-2 text-xs font-bold text-white ${
                  r.isApproved ? "bg-[#16A34A]" : "bg-[#155EEF]"
                }`}
              >
                {r.isApproved ? "Approved (Click to Suspend)" : "Approve Now"}
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === "orders" && (
        <div className="space-y-3">
          {data.orders.map((o) => (
            <div
              key={o.id}
              className="cc-card flex flex-wrap items-center justify-between gap-4 p-4 text-xs"
            >
              <div>
                <span className="font-bold text-[#155EEF]">{o.orderNumber}</span>{" "}
                •{" "}
                <span className="font-extrabold text-[#102A56]">
                  {o.restaurantName}
                </span>
                <p className="text-slate-500">
                  Customer: {o.customerName} • Total:{" "}
                  {formatPaise(o.pricing.finalPayablePaise)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <OrderStatusBadge status={o.status} />
                {data.deliveryPartners.length > 0 &&
                  !o.deliveryPartnerId &&
                  !["delivered", "cancelled", "rejected"].includes(o.status) && (
                    <button
                      type="button"
                      onClick={() =>
                        void adminPatch(
                          {
                            action: "assign_delivery_partner",
                            orderId: o.id,
                            deliveryPartnerId: data.deliveryPartners[0].id,
                          },
                          "Delivery partner assigned"
                        )
                      }
                      className="rounded-lg bg-[#EFF6FF] px-3 py-1.5 font-bold text-[#155EEF]"
                    >
                      Assign Rider
                    </button>
                  )}
                {o.status !== "refunded" && (
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/orders/${o.id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          status: "refunded",
                          note: "Refund processed by Admin",
                        }),
                      });
                      notify("Order marked refunded");
                      await loadOverview();
                    }}
                    className="rounded-lg border border-purple-200 px-3 py-1.5 font-bold text-purple-700"
                  >
                    Mark Refunded
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "users" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="cc-card p-5 space-y-3">
            <h2 className="text-base font-extrabold text-[#102A56]">
              Platform Users ({data.profiles.length})
            </h2>
            {data.profiles.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between border-b border-slate-100 pb-2 text-xs"
              >
                <div>
                  <p className="font-bold text-[#102A56]">{p.fullName}</p>
                  <p className="text-slate-500">
                    {p.email} • <span className="uppercase">{p.role}</span>
                  </p>
                </div>
                {p.role !== "admin" && (
                  <button
                    type="button"
                    onClick={() =>
                      void adminPatch(
                        {
                          action: "toggle_user_active",
                          userId: p.id,
                          isActive: !p.isActive,
                        },
                        "User status updated"
                      )
                    }
                    className={`rounded-lg px-3 py-1 font-bold ${
                      p.isActive
                        ? "bg-emerald-50 text-[#16A34A]"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {p.isActive ? "Active" : "Suspended"}
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="cc-card p-5 space-y-3">
            <h2 className="text-base font-extrabold text-[#102A56]">
              Delivery Partners ({data.deliveryPartners.length})
            </h2>
            {data.deliveryPartners.map((dp) => (
              <div
                key={dp.id}
                className="flex items-center justify-between border-b border-slate-100 pb-2 text-xs"
              >
                <div>
                  <p className="font-bold text-[#102A56]">{dp.fullName}</p>
                  <p className="text-slate-500">
                    {dp.vehicleType.toUpperCase()} • {dp.vehicleNumber} •{" "}
                    {dp.totalDeliveries} deliveries
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void adminPatch(
                      {
                        action: "verify_delivery_partner",
                        partnerId: dp.id,
                        isVerified: !dp.isVerified,
                      },
                      "Delivery partner updated"
                    )
                  }
                  className={`rounded-lg px-3 py-1 font-bold ${
                    dp.isVerified
                      ? "bg-emerald-50 text-[#16A34A]"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {dp.isVerified ? "Verified" : "Verify"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "catalog" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="cc-card p-5 space-y-4">
            <h2 className="text-base font-extrabold text-[#102A56]">
              Food Categories
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch("/api/categories", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ name: newCatName }),
                });
                if (res.ok) {
                  setNewCatName("");
                  notify("Category created");
                  await loadOverview();
                }
              }}
              className="flex gap-2"
            >
              <input
                required
                placeholder="New category name"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#155EEF] px-4 py-2 text-xs font-bold text-white"
              >
                Add
              </button>
            </form>
            <div className="space-y-2">
              {data.categories.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between text-xs border-b border-slate-100 pb-2"
                >
                  <span className="font-bold text-[#102A56]">{c.name}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch("/api/categories", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: c.id, isActive: !c.isActive }),
                      });
                      await loadOverview();
                    }}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold"
                  >
                    {c.isActive ? "Active" : "Hidden"}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="cc-card p-5 space-y-4">
            <h2 className="text-base font-extrabold text-[#102A56]">
              Promo Coupons
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch("/api/offers", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    kind: "coupon",
                    code: newCoupon.code,
                    title: newCoupon.title,
                    discountType: newCoupon.discountType,
                    discountValue:
                      newCoupon.discountType === "percent"
                        ? Number(newCoupon.discountValue)
                        : Math.round(Number(newCoupon.discountValue) * 100),
                    minOrderPaise: Math.round(
                      Number(newCoupon.minOrderRupees) * 100
                    ),
                    maxDiscountPaise: Math.round(
                      Number(newCoupon.maxDiscountRupees) * 100
                    ),
                  }),
                });
                if (res.ok) {
                  setNewCoupon({
                    code: "",
                    title: "",
                    discountType: "percent",
                    discountValue: "15",
                    minOrderRupees: "99",
                    maxDiscountRupees: "50",
                  });
                  notify("Coupon created!");
                  await loadOverview();
                }
              }}
              className="grid grid-cols-2 gap-2"
            >
              <input
                required
                placeholder="CODE (e.g. SAVE15)"
                value={newCoupon.code}
                onChange={(e) =>
                  setNewCoupon({ ...newCoupon, code: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs uppercase"
              />
              <input
                required
                placeholder="Title"
                value={newCoupon.title}
                onChange={(e) =>
                  setNewCoupon({ ...newCoupon, title: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                type="number"
                required
                placeholder="Value (% or ₹)"
                value={newCoupon.discountValue}
                onChange={(e) =>
                  setNewCoupon({ ...newCoupon, discountValue: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#155EEF] py-2 text-xs font-bold text-white"
              >
                Create Coupon
              </button>
            </form>
            <div className="space-y-2">
              {data.coupons.map((cp) => (
                <div
                  key={cp.id}
                  className="flex items-center justify-between text-xs border-b border-slate-100 pb-2"
                >
                  <div>
                    <span className="font-extrabold text-[#155EEF]">
                      {cp.code}
                    </span>{" "}
                    — {cp.title}
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch("/api/offers", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          kind: "coupon",
                          id: cp.id,
                          isActive: !cp.isActive,
                        }),
                      });
                      await loadOverview();
                    }}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold"
                  >
                    {cp.isActive ? "Active" : "Paused"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "pricing" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void adminPatch(
              {
                action: "update_pricing",
                freeDeliveryThresholdPaise: Math.round(
                  Number(pricingForm.freeDeliveryThresholdRupees) * 100
                ),
                deliveryFeePaise: Math.round(
                  Number(pricingForm.deliveryFeeRupees) * 100
                ),
                platformFeePaise: Math.round(
                  Number(pricingForm.platformFeeRupees) * 100
                ),
                defaultTaxRateBps: Math.round(
                  Number(pricingForm.defaultTaxRatePercent) * 100
                ),
              },
              "Central pricing rules updated!"
            );
          }}
          className="cc-card max-w-xl p-6 space-y-4"
        >
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#102A56]">
            <Settings className="h-5 w-5 text-[#155EEF]" />
            Platform Fee & Delivery Fee Configuration
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Free Delivery Threshold (₹)
              </label>
              <input
                type="number"
                required
                value={pricingForm.freeDeliveryThresholdRupees}
                onChange={(e) =>
                  setPricingForm({
                    ...pricingForm,
                    freeDeliveryThresholdRupees: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Delivery Fee below threshold (₹)
              </label>
              <input
                type="number"
                required
                value={pricingForm.deliveryFeeRupees}
                onChange={(e) =>
                  setPricingForm({
                    ...pricingForm,
                    deliveryFeeRupees: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Platform Fee per Order (₹)
              </label>
              <input
                type="number"
                required
                value={pricingForm.platformFeeRupees}
                onChange={(e) =>
                  setPricingForm({
                    ...pricingForm,
                    platformFeeRupees: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Default Tax Rate (%)
              </label>
              <input
                type="number"
                step="0.5"
                required
                value={pricingForm.defaultTaxRatePercent}
                onChange={(e) =>
                  setPricingForm({
                    ...pricingForm,
                    defaultTaxRatePercent: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[#155EEF] px-6 py-2.5 text-sm font-bold text-white"
          >
            Save Pricing Rules
          </button>
        </form>
      )}

      {tab === "complaints" && (
        <div className="space-y-3">
          {data.complaints.length === 0 ? (
            <div className="cc-card p-8 text-center text-sm text-slate-500">
              No customer complaints.
            </div>
          ) : (
            data.complaints.map((c) => (
              <div key={c.id} className="cc-card p-4 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-[#155EEF]">
                      {c.orderNumber}
                    </span>{" "}
                    •{" "}
                    <span className="font-extrabold text-[#102A56]">
                      {c.subject}
                    </span>
                    <p className="text-slate-600 mt-1">{c.description}</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 font-bold uppercase">
                    {c.status}
                  </span>
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch("/api/complaints", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          id: c.id,
                          status: "resolved",
                          adminNote: "Resolved by CraveCraft Support",
                        }),
                      });
                      notify("Complaint marked resolved");
                      await loadOverview();
                    }}
                    className="rounded-lg bg-[#16A34A] px-3 py-1 font-bold text-white"
                  >
                    Resolve
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
