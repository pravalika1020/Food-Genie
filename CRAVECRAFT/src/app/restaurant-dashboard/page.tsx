"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  CheckCircle2,
  ChefHat,
  Plus,
  Store,
  Tag,
  Trash2,
  Upload,
} from "lucide-react";
import type {
  DietaryType,
  FoodCategory,
  FoodItem,
  Offer,
  Order,
  Restaurant,
} from "@/types/domain";
import { useApp } from "@/context/AppContext";
import {
  emitOrderSyncEvent,
  useOrderRealtimeSync,
} from "@/hooks/useOrderRealtimeSync";
import { formatPaise } from "@/lib/pricing/calculator";
import { DietaryBadge, OrderStatusBadge } from "@/components/common/Badges";

export default function RestaurantDashboardPage() {
  const { user, authLoading, notify } = useApp();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestId, setSelectedRestId] = useState<string>("");
  const [menu, setMenu] = useState<FoodItem[]>([]);
  const [categories, setCategories] = useState<FoodCategory[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [tab, setTab] = useState<
    "orders" | "menu" | "offers" | "analytics" | "profile"
  >("orders");
  const [loading, setLoading] = useState(true);

  const [newRest, setNewRest] = useState({
    name: "",
    description: "",
    cuisines: "North Indian, Biryani",
    address: "",
    area: "",
    city: "",
    phone: "",
    deliveryTimeMins: 30,
    isVegOnly: false,
  });

  const [newFood, setNewFood] = useState({
    name: "",
    categoryId: "",
    description: "",
    dietaryType: "veg" as DietaryType,
    originalPriceRupees: "149",
    sellingPriceRupees: "99",
    ingredients: "spices, herbs",
    spiceLevel: "medium" as "mild" | "medium" | "spicy",
    imageUrl: "",
  });

  const [newOffer, setNewOffer] = useState({
    title: "",
    description: "",
    discountType: "percent" as "percent" | "flat",
    discountValue: "20",
    minOrderRupees: "99",
    badgeText: "PARTNER DEAL",
  });

  const loadDashboard = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const [restRes, catRes, ordRes] = await Promise.all([
          fetch("/api/restaurants?mine=true", { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
          fetch("/api/orders?scope=restaurant", { cache: "no-store" }),
        ]);
        const restJson = await restRes.json();
        const catJson = await catRes.json();
        const ordJson = await ordRes.json();

        const myRests: Restaurant[] = restJson.restaurants ?? [];
        setRestaurants(myRests);
        const cats: FoodCategory[] = catJson.categories ?? [];
        setCategories(cats);
        if (cats.length > 0) {
          setNewFood((prev) => ({
            ...prev,
            categoryId: prev.categoryId || cats[0].id,
          }));
        }
        setOrders(ordJson.orders ?? []);

        const activeId = selectedRestId || myRests[0]?.id || "";
        setSelectedRestId(activeId);
        if (activeId && !silent) {
          const detailRes = await fetch(`/api/restaurants/${activeId}`, {
            cache: "no-store",
          });
          const detailJson = await detailRes.json();
          setMenu(detailJson.menu ?? []);
          setOffers(detailJson.offers ?? []);
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [selectedRestId]
  );

  const silentRefreshOrders = useCallback(() => {
    void loadDashboard(true);
  }, [loadDashboard]);

  useEffect(() => {
    if (!authLoading && user && ["restaurant", "admin"].includes(user.role)) {
      void loadDashboard(false);
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [authLoading, loadDashboard, user]);

  useOrderRealtimeSync(silentRefreshOrders, {
    enabled: Boolean(
      !authLoading && user && ["restaurant", "admin"].includes(user.role)
    ),
    intervalMs: 4000,
  });

  const selectedRestaurant = restaurants.find((r) => r.id === selectedRestId);

  const handleRegisterRestaurant = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/restaurants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newRest,
        cuisines: newRest.cuisines
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Registration failed.", "error");
      return;
    }
    notify("Restaurant registered! Pending admin approval if newly created.");
    setSelectedRestId(data.restaurant.id);
    await loadDashboard();
  };

  const handleToggleOpen = async () => {
    if (!selectedRestaurant) return;
    const res = await fetch(`/api/restaurants/${selectedRestaurant.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isOpen: !selectedRestaurant.isOpen }),
    });
    if (res.ok) {
      notify(
        selectedRestaurant.isOpen
          ? "Restaurant marked as closed."
          : "Restaurant is now open!"
      );
      await loadDashboard();
    }
  };

  const handleUploadImage = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      setNewFood((prev) => ({ ...prev, imageUrl: data.url }));
      notify("Image uploaded!");
    } else {
      notify(data.error || "Upload failed.", "error");
    }
  };

  const handleAddFoodItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRestId) return;
    const origPaise = Math.round(Number(newFood.originalPriceRupees) * 100);
    const sellPaise = Math.round(Number(newFood.sellingPriceRupees) * 100);

    const res = await fetch("/api/food-items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        restaurantId: selectedRestId,
        categoryId: newFood.categoryId,
        name: newFood.name,
        description: newFood.description,
        dietaryType: newFood.dietaryType,
        originalPricePaise: origPaise,
        sellingPricePaise: sellPaise,
        ingredients: newFood.ingredients
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        spiceLevel: newFood.spiceLevel,
        imageUrl: newFood.imageUrl || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to add dish.", "error");
      return;
    }
    notify(`${data.item.name} added to menu!`);
    setNewFood((prev) => ({
      ...prev,
      name: "",
      description: "",
      imageUrl: "",
    }));
    await loadDashboard();
  };

  const handleToggleFoodAvail = async (item: FoodItem) => {
    const res = await fetch(`/api/food-items/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAvailable: !item.isAvailable }),
    });
    if (res.ok) {
      notify(`${item.name} availability updated.`);
      await loadDashboard();
    }
  };

  const handleDeleteFood = async (id: string) => {
    await fetch(`/api/food-items/${id}`, { method: "DELETE" });
    notify("Menu item deleted.", "info");
    await loadDashboard();
  };

  const handleOrderTransition = async (
    orderId: string,
    status:
      | "accepted_by_restaurant"
      | "preparing"
      | "ready_for_pickup"
      | "rejected"
  ) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      emitOrderSyncEvent(orderId);
      notify(`Order updated to ${status.replaceAll("_", " ")}`);
      await loadDashboard(true);
    } else {
      const data = await res.json();
      notify(data.error || "Failed to update order.", "error");
    }
  };

  const handleCreateOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRestId) return;
    const res = await fetch("/api/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "offer",
        restaurantId: selectedRestId,
        title: newOffer.title,
        description: newOffer.description,
        discountType: newOffer.discountType,
        discountValue: Number(newOffer.discountValue),
        minOrderPaise: Math.round(Number(newOffer.minOrderRupees) * 100),
        maxDiscountPaise: 10000,
        badgeText: newOffer.badgeText,
      }),
    });
    if (res.ok) {
      notify("Offer created!");
      setNewOffer({
        title: "",
        description: "",
        discountType: "percent",
        discountValue: "20",
        minOrderRupees: "99",
        badgeText: "PARTNER DEAL",
      });
      await loadDashboard();
    }
  };

  if (!authLoading && (!user || !["restaurant", "admin"].includes(user.role))) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="cc-card p-8">
          <Store className="mx-auto h-10 w-10 text-[#155EEF]" />
          <h1 className="mt-3 text-2xl font-extrabold text-[#102A56]">
            Restaurant Partner Portal
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Sign in with a Restaurant Partner account to manage your menu and
            incoming orders.
          </p>
          <Link
            href="/auth/login?next=/restaurant-dashboard"
            className="mt-5 inline-block rounded-xl bg-[#155EEF] px-6 py-3 text-sm font-bold text-white"
          >
            Sign In as Restaurant Partner
          </Link>
        </div>
      </div>
    );
  }

  const validOrders = orders.filter(
    (o) => !["cancelled", "rejected", "payment_failed"].includes(o.status)
  );
  const totalSalesPaise = validOrders.reduce(
    (sum, o) => sum + o.pricing.foodSubtotalPaise,
    0
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#155EEF]">
            Restaurant Partner Dashboard
          </span>
          <h1 className="text-3xl font-extrabold text-[#102A56]">
            {selectedRestaurant?.name || "Partner Kitchen"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {restaurants.length > 1 && (
            <select
              value={selectedRestId}
              onChange={(e) => setSelectedRestId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold"
            >
              {restaurants.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          )}
          {selectedRestaurant && (
            <button
              type="button"
              onClick={() => void handleToggleOpen()}
              className={`rounded-xl px-4 py-2 text-xs font-bold text-white ${
                selectedRestaurant.isOpen ? "bg-[#16A34A]" : "bg-slate-600"
              }`}
            >
              {selectedRestaurant.isOpen
                ? "Kitchen Open (Accepting Orders)"
                : "Kitchen Closed"}
            </button>
          )}
        </div>
      </div>

      {!loading && restaurants.length === 0 ? (
        <form
          onSubmit={handleRegisterRestaurant}
          className="cc-card max-w-2xl p-6 space-y-4"
        >
          <h2 className="text-xl font-extrabold text-[#102A56]">
            Register Your Restaurant
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              required
              placeholder="Restaurant Name"
              value={newRest.name}
              onChange={(e) => setNewRest({ ...newRest, name: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Phone"
              value={newRest.phone}
              onChange={(e) => setNewRest({ ...newRest, phone: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Cuisines (comma separated)"
              value={newRest.cuisines}
              onChange={(e) =>
                setNewRest({ ...newRest, cuisines: e.target.value })
              }
              className="sm:col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Street Address"
              value={newRest.address}
              onChange={(e) =>
                setNewRest({ ...newRest, address: e.target.value })
              }
              className="sm:col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Area"
              value={newRest.area}
              onChange={(e) => setNewRest({ ...newRest, area: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="City"
              value={newRest.city}
              onChange={(e) => setNewRest({ ...newRest, city: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <textarea
              required
              placeholder="Short description..."
              value={newRest.description}
              onChange={(e) =>
                setNewRest({ ...newRest, description: e.target.value })
              }
              className="sm:col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-sm"
              rows={2}
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[#155EEF] px-6 py-2.5 text-sm font-bold text-white"
          >
            Submit Restaurant Registration
          </button>
        </form>
      ) : (
        <>
          {/* Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
            {[
              { id: "orders", label: `Orders (${orders.length})` },
              { id: "menu", label: `Menu (${menu.length})` },
              { id: "offers", label: `Offers (${offers.length})` },
              { id: "analytics", label: "Sales Analytics" },
              { id: "profile", label: "Register Another / Info" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                  tab === t.id
                    ? "bg-[#155EEF] text-white"
                    : "bg-white border border-slate-200 text-slate-700"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === "orders" && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="cc-card p-10 text-center text-sm text-slate-500">
                  No incoming orders yet.
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order.id} className="cc-card p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-[#155EEF]">
                          {order.orderNumber}
                        </span>
                        <h3 className="text-base font-extrabold text-[#102A56]">
                          {order.customerName} •{" "}
                          {formatPaise(order.pricing.foodSubtotalPaise)}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {order.items
                            .map((i) => `${i.quantity}× ${i.foodName}`)
                            .join(", ")}
                        </p>
                      </div>
                      <OrderStatusBadge status={order.status} />
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                      {order.status === "confirmed" && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              void handleOrderTransition(
                                order.id,
                                "accepted_by_restaurant"
                              )
                            }
                            className="rounded-xl bg-[#16A34A] px-3.5 py-1.5 text-xs font-bold text-white"
                          >
                            Accept Order
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void handleOrderTransition(order.id, "rejected")
                            }
                            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-bold text-red-700"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {order.status === "accepted_by_restaurant" && (
                        <button
                          type="button"
                          onClick={() =>
                            void handleOrderTransition(order.id, "preparing")
                          }
                          className="rounded-xl bg-[#155EEF] px-3.5 py-1.5 text-xs font-bold text-white"
                        >
                          Mark Preparing
                        </button>
                      )}
                      {order.status === "preparing" && (
                        <button
                          type="button"
                          onClick={() =>
                            void handleOrderTransition(
                              order.id,
                              "ready_for_pickup"
                            )
                          }
                          className="rounded-xl bg-[#102A56] px-3.5 py-1.5 text-xs font-bold text-white"
                        >
                          Mark Ready for Pickup
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "menu" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleAddFoodItem}
                className="lg:col-span-5 cc-card p-5 space-y-3 h-fit"
              >
                <h2 className="flex items-center gap-2 text-base font-extrabold text-[#102A56]">
                  <Plus className="h-4 w-4 text-[#155EEF]" />
                  Add Menu Item
                </h2>
                <input
                  required
                  placeholder="Dish Name"
                  value={newFood.name}
                  onChange={(e) =>
                    setNewFood({ ...newFood, name: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newFood.categoryId}
                    onChange={(e) =>
                      setNewFood({ ...newFood, categoryId: e.target.value })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={newFood.dietaryType}
                    onChange={(e) =>
                      setNewFood({
                        ...newFood,
                        dietaryType: e.target.value as DietaryType,
                      })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  >
                    <option value="veg">Veg</option>
                    <option value="non_veg">Non-Veg</option>
                    <option value="egg">Egg</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-bold text-slate-500">
                      Original Price (₹)
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={newFood.originalPriceRupees}
                      onChange={(e) =>
                        setNewFood({
                          ...newFood,
                          originalPriceRupees: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-500">
                      Discounted Price (₹)
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={newFood.sellingPriceRupees}
                      onChange={(e) =>
                        setNewFood({
                          ...newFood,
                          sellingPriceRupees: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <textarea
                  required
                  placeholder="Dish description"
                  value={newFood.description}
                  onChange={(e) =>
                    setNewFood({ ...newFood, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  rows={2}
                />
                <input
                  placeholder="Ingredients (comma-separated)"
                  value={newFood.ingredients}
                  onChange={(e) =>
                    setNewFood({ ...newFood, ingredients: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <div className="flex items-center gap-2">
                  <input
                    placeholder="Image URL (or upload)"
                    value={newFood.imageUrl}
                    onChange={(e) =>
                      setNewFood({ ...newFood, imageUrl: e.target.value })
                    }
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <label className="cursor-pointer inline-flex items-center gap-1 rounded-xl bg-[#EFF6FF] px-3 py-2 text-xs font-bold text-[#155EEF]">
                    <Upload className="h-3.5 w-3.5" />
                    Upload
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleUploadImage(file);
                      }}
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#155EEF] py-2.5 text-xs font-bold text-white hover:bg-[#102A56]"
                >
                  Publish Dish
                </button>
              </form>

              <div className="lg:col-span-7 space-y-3">
                {menu.map((item) => (
                  <div
                    key={item.id}
                    className="cc-card flex items-center justify-between gap-4 p-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-14 w-14 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <DietaryBadge type={item.dietaryType} />
                          <p className="text-sm font-bold text-[#102A56] truncate">
                            {item.name}
                          </p>
                        </div>
                        <p className="text-xs text-slate-500">
                          {formatPaise(item.sellingPricePaise)}{" "}
                          <span className="line-through">
                            {formatPaise(item.originalPricePaise)}
                          </span>{" "}
                          ({item.discountPercent}% off)
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleToggleFoodAvail(item)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                          item.isAvailable
                            ? "bg-emerald-50 text-[#16A34A]"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.isAvailable ? "In Stock" : "Out of Stock"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteFood(item.id)}
                        className="text-slate-400 hover:text-red-600"
                        aria-label="Delete food item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "offers" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleCreateOffer}
                className="lg:col-span-5 cc-card p-5 space-y-3 h-fit"
              >
                <h2 className="flex items-center gap-2 text-base font-extrabold text-[#102A56]">
                  <Tag className="h-4 w-4 text-[#155EEF]" />
                  Create Restaurant Offer
                </h2>
                <input
                  required
                  placeholder="Offer Title"
                  value={newOffer.title}
                  onChange={(e) =>
                    setNewOffer({ ...newOffer, title: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  required
                  placeholder="Description"
                  value={newOffer.description}
                  onChange={(e) =>
                    setNewOffer({ ...newOffer, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newOffer.discountType}
                    onChange={(e) =>
                      setNewOffer({
                        ...newOffer,
                        discountType: e.target.value as "percent" | "flat",
                      })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  >
                    <option value="percent">Percentage (%)</option>
                    <option value="flat">Flat (Paise)</option>
                  </select>
                  <input
                    type="number"
                    required
                    value={newOffer.discountValue}
                    onChange={(e) =>
                      setNewOffer({
                        ...newOffer,
                        discountValue: e.target.value,
                      })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#155EEF] py-2.5 text-xs font-bold text-white"
                >
                  Launch Offer
                </button>
              </form>

              <div className="lg:col-span-7 space-y-3">
                {offers.map((o) => (
                  <div key={o.id} className="cc-card p-4">
                    <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-bold text-[#155EEF]">
                      {o.badgeText}
                    </span>
                    <h3 className="mt-2 text-sm font-extrabold text-[#102A56]">
                      {o.title}
                    </h3>
                    <p className="text-xs text-slate-600">{o.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "analytics" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="cc-card p-5">
                <BarChart3 className="h-5 w-5 text-[#155EEF]" />
                <p className="mt-2 text-xs font-bold text-slate-500">
                  Total Completed / Active Orders
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#102A56]">
                  {validOrders.length}
                </p>
              </div>
              <div className="cc-card p-5">
                <ChefHat className="h-5 w-5 text-[#16A34A]" />
                <p className="mt-2 text-xs font-bold text-slate-500">
                  Net Food Revenue
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#102A56]">
                  {formatPaise(totalSalesPaise)}
                </p>
              </div>
              <div className="cc-card p-5">
                <CheckCircle2 className="h-5 w-5 text-[#155EEF]" />
                <p className="mt-2 text-xs font-bold text-slate-500">
                  Active Menu Dishes
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#102A56]">
                  {menu.filter((m) => m.isAvailable).length} / {menu.length}
                </p>
              </div>
            </div>
          )}

          {tab === "profile" && (
            <form
              onSubmit={handleRegisterRestaurant}
              className="cc-card max-w-2xl p-6 space-y-4"
            >
              <h2 className="text-lg font-extrabold text-[#102A56]">
                Register Additional Restaurant Branch
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  required
                  placeholder="Restaurant Name"
                  value={newRest.name}
                  onChange={(e) =>
                    setNewRest({ ...newRest, name: e.target.value })
                  }
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Phone"
                  value={newRest.phone}
                  onChange={(e) =>
                    setNewRest({ ...newRest, phone: e.target.value })
                  }
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Address"
                  value={newRest.address}
                  onChange={(e) =>
                    setNewRest({ ...newRest, address: e.target.value })
                  }
                  className="sm:col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <textarea
                  required
                  placeholder="Description"
                  value={newRest.description}
                  onChange={(e) =>
                    setNewRest({ ...newRest, description: e.target.value })
                  }
                  className="sm:col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  rows={2}
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#155EEF] px-6 py-2.5 text-sm font-bold text-white"
              >
                Register Restaurant
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}
