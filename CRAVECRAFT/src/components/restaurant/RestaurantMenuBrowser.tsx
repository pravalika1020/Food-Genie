"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Truck,
} from "lucide-react";
import type { FoodItem } from "@/types/domain";
import type { SuggestedMealCombo } from "@/lib/ai/crave-ai";
import { useApp } from "@/context/AppContext";
import { formatPaise } from "@/lib/pricing/calculator";
import { DietaryBadge } from "@/components/common/Badges";
import { FoodCard } from "@/components/food/FoodCard";

const MENU_AI_CHIPS = [
  "Best combo under ₹200",
  "Pure veg picks",
  "Under ₹99 snacks",
  "Dinner feast for 2",
  "Spicy bestsellers",
];

export function RestaurantMenuBrowser({
  items,
  restaurantName,
  restaurantId,
}: {
  items: FoodItem[];
  restaurantName?: string;
  restaurantId?: string;
}) {
  const router = useRouter();
  const {
    tasteProfile,
    addToCart,
    replaceCartWithEntries,
    applyAiCoupon,
    notify,
  } = useApp();

  const [query, setQuery] = useState("");
  const [dietary, setDietary] = useState<"all" | "veg" | "non_veg">("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [sort, setSort] = useState<"popular" | "price_asc" | "rating">(
    "popular"
  );

  // AI Menu Concierge State
  const [aiQuery, setAiQuery] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiReply, setAiReply] = useState<string | null>(null);
  const [aiItems, setAiItems] = useState<FoodItem[]>([]);
  const [aiCombo, setAiCombo] = useState<SuggestedMealCombo | null>(null);
  const [confirmCombo, setConfirmCombo] = useState(false);

  const askMenuAI = async (text: string) => {
    const q = text.trim();
    const targetRestId = restaurantId || items[0]?.restaurantId;
    if (!q || !targetRestId || aiLoading) return;
    if (q.length < 2) {
      notify("Please enter at least 2 characters for Menu AI.", "info");
      return;
    }
    setAiLoading(true);
    setConfirmCombo(false);
    try {
      const res = await fetch("/api/ai/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId: targetRestId,
          query: q,
          tasteProfile,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Could not run AI Menu Concierge.", "error");
        return;
      }
      setAiReply(data.reply ?? null);
      setAiItems(data.recommendedItems ?? []);
      setAiCombo(data.suggestedCombo ?? null);
    } catch {
      notify("Could not run AI Menu Concierge right now.", "error");
    } finally {
      setAiLoading(false);
    }
  };

  const availableCategories = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      const cat = item.categoryName || "Specials";
      map.set(cat, (map.get(cat) ?? 0) + 1);
    }
    return Array.from(map.entries());
  }, [items]);

  const filtered = useMemo(() => {
    const result = items.filter((item) => {
      if (!item.isAvailable) return false;
      if (
        selectedCategory !== "all" &&
        (item.categoryName || "Specials") !== selectedCategory
      ) {
        return false;
      }
      if (dietary === "veg" && item.dietaryType !== "veg") return false;
      if (dietary === "non_veg" && item.dietaryType === "veg") return false;
      if (maxPrice && item.sellingPricePaise > maxPrice) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hit =
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          (item.categoryName || "").toLowerCase().includes(q) ||
          item.ingredients.some((ing) => ing.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });

    if (sort === "price_asc") {
      return [...result].sort(
        (a, b) => a.sellingPricePaise - b.sellingPricePaise
      );
    }
    if (sort === "rating") {
      return [...result].sort((a, b) => b.rating - a.rating);
    }
    return [...result].sort((a, b) => b.orderCount - a.orderCount);
  }, [dietary, items, maxPrice, query, selectedCategory, sort]);

  const resetFilters = () => {
    setQuery("");
    setDietary("all");
    setSelectedCategory("all");
    setMaxPrice(null);
    setSort("popular");
  };

  return (
    <div className="space-y-5">
      {/* AI Menu Concierge for this Restaurant */}
      {(restaurantId || items[0]?.restaurantId) && (
        <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-[#EFF6FF] via-white to-[#EFF6FF] p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#155EEF] text-white">
                <Bot className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-extrabold text-[#102A56]">
                  Ask CraveAI About {restaurantName || "This Kitchen"}&apos;s Menu
                </p>
                <p className="text-[11px] text-slate-500">
                  Instant grounded picks &amp; combos from available dishes only.
                </p>
              </div>
            </div>
            {aiReply && (
              <button
                type="button"
                onClick={() => {
                  setAiReply(null);
                  setAiItems([]);
                  setAiCombo(null);
                }}
                className="text-xs font-bold text-slate-500 hover:text-[#155EEF]"
              >
                Clear AI Picks
              </button>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void askMenuAI(aiQuery);
            }}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <input
              type="text"
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
              placeholder={`Ask AI: "Best veg combo under ₹200 at ${
                restaurantName || "this hotel"
              }"...`}
              className="flex-1 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-xs text-[#172554] outline-none focus:border-[#155EEF]"
            />
            <button
              type="submit"
              disabled={aiLoading}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#155EEF] px-4 py-2 text-xs font-bold text-white hover:bg-[#102A56] disabled:opacity-60"
            >
              {aiLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              {aiLoading ? "Analyzing Menu..." : "Ask Menu AI"}
            </button>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {MENU_AI_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  setAiQuery(chip);
                  void askMenuAI(chip);
                }}
                className="rounded-full border border-blue-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#155EEF] hover:bg-[#155EEF] hover:text-white transition"
              >
                {chip}
              </button>
            ))}
          </div>

          {(aiReply || aiCombo || aiItems.length > 0) && !aiLoading && (
            <div className="space-y-3 border-t border-blue-100 pt-3">
              {aiReply && (
                <p className="text-xs font-semibold text-[#102A56]">{aiReply}</p>
              )}

              {aiCombo && aiCombo.items.length > 0 && (
                <div className="rounded-xl border border-emerald-200 bg-white p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-extrabold text-[#16A34A]">
                      <Sparkles className="h-3 w-3" />
                      AI KITCHEN COMBO • {formatPaise(aiCombo.totalSellingPaise)}
                    </span>
                    {aiCombo.qualifiesFreeDelivery && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#16A34A]">
                        <Truck className="h-3 w-3" />
                        FREE Delivery
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {aiCombo.items.map((ci) => (
                      <span
                        key={ci.id}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#F8FAFC] border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-[#102A56]"
                      >
                        <DietaryBadge type={ci.dietaryType} />
                        {ci.name} ({formatPaise(ci.sellingPricePaise)})
                      </span>
                    ))}
                  </div>
                  {confirmCombo ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          replaceCartWithEntries(
                            aiCombo.items.map((foodItem) => ({
                              foodItem,
                              quantity:
                                aiCombo.itemQuantities?.[foodItem.id] ?? 1,
                            }))
                          );
                          if (aiCombo.couponCode) {
                            applyAiCoupon(aiCombo.couponCode);
                          }
                          setConfirmCombo(false);
                          router.push("/checkout");
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#16A34A] px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Confirm &amp; Checkout Combo
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmCombo(false)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmCombo(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#16A34A] px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700"
                    >
                      Order This AI Combo
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}

              {aiItems.length > 0 && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {aiItems.slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <DietaryBadge type={item.dietaryType} />
                          <p className="truncate text-xs font-bold text-[#102A56]">
                            {item.name}
                          </p>
                        </div>
                        <p className="text-[11px] font-bold text-[#155EEF]">
                          {formatPaise(item.sellingPricePaise)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(item, 1)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-bold text-[#155EEF] hover:bg-[#155EEF] hover:text-white"
                      >
                        <Plus className="h-3 w-3" />
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search available dishes in ${
                restaurantName || "this restaurant"
              }...`}
              className="w-full bg-transparent text-sm text-[#172554] outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["all", "veg", "non_veg"] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDietary(d)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                  dietary === d
                    ? "bg-[#155EEF] text-white border-[#155EEF]"
                    : "bg-white text-slate-700 border-slate-200"
                }`}
              >
                {d === "all" ? "All" : d === "veg" ? "Veg Only" : "Non-Veg / Egg"}
              </button>
            ))}

            <button
              type="button"
              onClick={() =>
                setMaxPrice((p) => (p === 9900 ? null : 9900))
              }
              className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                maxPrice === 9900
                  ? "bg-[#16A34A] text-white border-[#16A34A]"
                  : "bg-white text-[#16A34A] border-emerald-200"
              }`}
            >
              Under ₹99
            </button>

            <select
              value={sort}
              aria-label="Sort restaurant menu items"
              onChange={(e) =>
                setSort(e.target.value as "popular" | "price_asc" | "rating")
              }
              className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-bold text-[#102A56]"
            >
              <option value="popular">Popular First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        {/* Category Filter Tabs */}
        {availableCategories.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                selectedCategory === "all"
                  ? "bg-[#102A56] text-white"
                  : "bg-[#EFF6FF] text-[#155EEF] hover:bg-blue-100"
              }`}
            >
              All Available ({items.length})
            </button>
            {availableCategories.map(([catName, count]) => (
              <button
                key={catName}
                type="button"
                onClick={() => setSelectedCategory(catName)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                  selectedCategory === catName
                    ? "bg-[#102A56] text-white"
                    : "bg-[#EFF6FF] text-[#155EEF] hover:bg-blue-100"
                }`}
              >
                {catName} ({count})
              </button>
            ))}
          </div>
        )}
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 space-y-3">
          <p>
            {items.length === 0
              ? "No items are currently available at this restaurant."
              : "No available menu items match your active filters."}
          </p>
          {items.length > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-xl bg-[#155EEF] px-4 py-2 text-xs font-bold text-white hover:bg-[#102A56]"
            >
              Show All Available Items ({items.length})
            </button>
          )}
        </div>
      )}
    </div>
  );
}
