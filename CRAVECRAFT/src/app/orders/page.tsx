"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Package, RefreshCw, RotateCcw } from "lucide-react";
import type { FoodItem, Order } from "@/types/domain";
import { useApp } from "@/context/AppContext";
import { useOrderRealtimeSync } from "@/hooks/useOrderRealtimeSync";
import { formatPaise } from "@/lib/pricing/calculator";
import { OrderStatusBadge } from "@/components/common/Badges";

export default function OrdersHistoryPage() {
  const router = useRouter();
  const { user, authLoading, addToCart, clearCart, notify } = useApp();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders ?? []);
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  const silentRefreshOrders = useCallback(() => {
    void loadOrders(true);
  }, [loadOrders]);

  useEffect(() => {
    if (!authLoading && user) {
      void loadOrders(false);
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [authLoading, loadOrders, user]);

  useOrderRealtimeSync(silentRefreshOrders, {
    enabled: Boolean(!authLoading && user),
    intervalMs: 4000,
  });

  const handleReorder = async (
    e: React.MouseEvent,
    order: Order
  ) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await fetch(
        `/api/restaurants/${encodeURIComponent(order.restaurantId)}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      const menu: FoodItem[] = data.menu ?? [];
      const menuMap = new Map(menu.map((m) => [m.id, m]));
      const itemsToAdd = order.items
        .map((oi) => ({
          food: menuMap.get(oi.foodItemId),
          qty: oi.quantity,
        }))
        .filter((x): x is { food: FoodItem; qty: number } =>
          Boolean(x.food && x.food.isAvailable)
        );

      if (itemsToAdd.length === 0) {
        notify("Items from this order are currently unavailable.", "error");
        return;
      }

      clearCart();
      itemsToAdd.forEach(({ food, qty }) => addToCart(food, qty));
      router.push("/checkout");
    } catch {
      notify("Could not reorder right now.", "error");
    }
  };

  if (!authLoading && !user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="cc-card p-8">
          <Package className="mx-auto h-10 w-10 text-[#155EEF]" />
          <h1 className="mt-3 text-2xl font-extrabold text-[#102A56]">
            Sign in to view your orders
          </h1>
          <Link
            href="/auth/login?next=/orders"
            className="mt-5 inline-block rounded-xl bg-[#155EEF] px-5 py-2.5 text-sm font-bold text-white"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-[#102A56]">
            Order History
          </h1>
          <p className="text-sm text-slate-600">
            Track live deliveries, reorder in 1 tap, and inspect receipts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadOrders()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#172554] hover:border-[#155EEF]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-2xl bg-slate-200"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="cc-card p-10 text-center">
          <p className="text-base font-bold text-[#102A56]">
            No orders placed yet.
          </p>
          <Link
            href="/restaurants"
            className="mt-4 inline-block rounded-xl bg-[#155EEF] px-5 py-2.5 text-sm font-bold text-white"
          >
            Order Something Delicious
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="cc-card block p-5 hover:border-[#155EEF]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-[#155EEF]">
                    {order.orderNumber}
                  </span>
                  <h2 className="text-lg font-extrabold text-[#102A56]">
                    {order.restaurantName}
                  </h2>
                </div>
                <div className="flex items-center gap-3">
                  <OrderStatusBadge status={order.status} />
                  <span className="text-base font-extrabold text-[#102A56]">
                    {formatPaise(order.pricing.finalPayablePaise)}
                  </span>
                </div>
              </div>

              <p className="mt-2 text-xs text-slate-600">
                {order.items
                  .map((it) => `${it.quantity} × ${it.foodName}`)
                  .join(", ")}
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>
                  Placed {new Date(order.createdAt).toLocaleString()}
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={(e) => void handleReorder(e, order)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#EFF6FF] px-3 py-1.5 text-xs font-bold text-[#155EEF] hover:bg-blue-100"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reorder
                  </button>
                  <span className="font-bold text-[#155EEF]">
                    Track Order →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
