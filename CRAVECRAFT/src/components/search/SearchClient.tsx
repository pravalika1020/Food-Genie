"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, MapPin, Plus, Search, SlidersHorizontal, Sparkles, Store } from "lucide-react";
import type { FoodCategory, FoodItem, Restaurant } from "@/types/domain";
import { FoodCard } from "@/components/food/FoodCard";
import { RestaurantCard } from "@/components/food/RestaurantCard";
import { DietaryBadge } from "@/components/common/Badges";
import { formatPaise } from "@/lib/pricing/calculator";
import { useApp } from "@/context/AppContext";
import {
  findRestaurantsPreparingSearch,
  resolveLocationCity,
} from "@/lib/data/dish-matching";
import Link from "next/link";

const SUGGESTIONS = [
  "Samosa",
  "Biryani",
  "Butter Chicken",
  "Thali",
  "Dosa",
  "Millet",
  "Momos",
  "Gulab Jamun",
  "Rasmalai",
  "Mango Lassi",
  "Ice Cream",
  "Cake",
];

export function SearchClient({
  initialItems,
  categories,
  allRestaurants = [],
  hotelDeals = [],
}: {
  initialItems: FoodItem[];
  categories: FoodCategory[];
  allRestaurants?: Restaurant[];
  hotelDeals?: Array<[string, string]>;
}) {
  const router = useRouter();
  const sp = useSearchParams();

  const [q, setQ] = useState(sp.get("q") || "");
  const [city, setCity] = useState(sp.get("city") || "");
  const [category, setCategory] = useState(sp.get("category") || "all");
  const [maxPrice, setMaxPrice] = useState(sp.get("maxPrice") || "");
  const [dietary, setDietary] = useState(sp.get("dietary") || "all");
  const [minRating, setMinRating] = useState(sp.get("minRating") || "");
  const [maxDeliveryTime, setMaxDeliveryTime] = useState(
    sp.get("maxDeliveryTime") || ""
  );
  const [minDiscount, setMinDiscount] = useState(sp.get("minDiscount") || "");
  const [sort, setSort] = useState(sp.get("sort") || "popularity");

  const {
    addToCart,
    replaceCartWithEntries,
    applyAiCoupon,
    locationArea,
    liveLocation,
    tasteProfile,
    cartContextPayload,
  } = useApp();
  const [items, setItems] = useState<FoodItem[]>(initialItems);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<{
    reply: string;
    items: FoodItem[];
    combo?: {
      restaurantId: string;
      restaurantName: string;
      items: FoodItem[];
      itemQuantities?: Record<string, number>;
      totalSellingPaise: number;
      couponCode?: string | null;
    } | null;
  } | null>(null);

  const dealMap = useMemo(() => new Map(hotelDeals), [hotelDeals]);
  const availableCities = useMemo(
    () =>
      Array.from(
        new Set(allRestaurants.filter((r) => r.isApproved && r.isOpen).map((r) => r.city))
      ).sort(),
    [allRestaurants]
  );
  const savedLocationCity = useMemo(
    () => resolveLocationCity(locationArea, liveLocation?.city),
    [locationArea, liveLocation?.city]
  );

  const matchingHotels = useMemo(
    () =>
      findRestaurantsPreparingSearch({
        query: q,
        matchedItems: items,
        allRestaurants,
        city,
      }),
    [allRestaurants, city, items, q]
  );

  const runAiPicks = async (queryText: string) => {
    const clean = queryText.trim();
    if (!clean) return;
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: clean,
          tasteProfile,
          cartContext: cartContextPayload,
        }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        reply?: string;
        recommendedItems?: FoodItem[];
        suggestedCombo?: {
          restaurantId: string;
          restaurantName: string;
          items: FoodItem[];
          itemQuantities?: Record<string, number>;
          totalSellingPaise: number;
          couponCode?: string | null;
        } | null;
      };
      setAiResult({
        reply: data.reply ?? "",
        items: data.recommendedItems ?? [],
        combo: data.suggestedCombo ?? null,
      });
    } catch {
      // silent fallback to normal search
    } finally {
      setAiLoading(false);
    }
  };

  const runSearch = async (overrides?: Record<string, string>) => {
    const next = {
      q: overrides?.q ?? q,
      city: overrides?.city ?? city,
      category: overrides?.category ?? category,
      maxPrice: overrides?.maxPrice ?? maxPrice,
      dietary: overrides?.dietary ?? dietary,
      minRating: overrides?.minRating ?? minRating,
      maxDeliveryTime: overrides?.maxDeliveryTime ?? maxDeliveryTime,
      minDiscount: overrides?.minDiscount ?? minDiscount,
      sort: overrides?.sort ?? sort,
    };

    const params = new URLSearchParams();
    if (next.q.trim()) params.set("q", next.q.trim());
    if (next.city.trim()) params.set("city", next.city.trim());
    if (next.category !== "all") params.set("category", next.category);
    if (next.maxPrice) params.set("maxPrice", next.maxPrice);
    if (next.dietary !== "all") params.set("dietary", next.dietary);
    if (next.minRating) params.set("minRating", next.minRating);
    if (next.maxDeliveryTime)
      params.set("maxDeliveryTime", next.maxDeliveryTime);
    if (next.minDiscount) params.set("minDiscount", next.minDiscount);
    if (next.sort !== "popularity") params.set("sort", next.sort);

    router.replace(`/search?${params.toString()}`, { scroll: false });
    setLoading(true);
    try {
      const apiParams = new URLSearchParams(params.toString());
      if (next.city.trim() && !next.q.trim() && next.category === "all") {
        apiParams.set("famous", "true");
        apiParams.set("limit", "36");
      } else if (next.q.trim() || next.category !== "all") {
        apiParams.set("includeVariants", "true");
        apiParams.set("limit", "60");
      }
      const res = await fetch(`/api/food-items?${apiParams.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      setItems(data.items ?? []);
      if (next.q.trim().split(/\s+/).length >= 2) {
        void runAiPicks(next.q.trim());
      } else if (!next.q.trim()) {
        setAiResult(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setQ(sp.get("q") || "");
    setCity(sp.get("city") || "");
    setCategory(sp.get("category") || "all");
    setMaxPrice(sp.get("maxPrice") || "");
    setDietary(sp.get("dietary") || "all");
  }, [sp]);

  const resetAll = () => {
    setQ("");
    setCity("");
    setCategory("all");
    setMaxPrice("");
    setDietary("all");
    setMinRating("");
    setMaxDeliveryTime("");
    setMinDiscount("");
    setSort("popularity");
    setAiResult(null);
    void runSearch({
      q: "",
      city: "",
      category: "all",
      maxPrice: "",
      dietary: "all",
      minRating: "",
      maxDeliveryTime: "",
      minDiscount: "",
      sort: "popularity",
    });
  };

  return (
    <div className="space-y-6">
      {/* Search Bar & Suggestions */}
      <div className="cc-card p-5 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runSearch();
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 focus-within:border-[#155EEF] focus-within:bg-white">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by food, restaurant, cuisine, or ingredient (e.g. saffron, paneer)..."
              className="w-full bg-transparent text-sm text-[#172554] outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[#155EEF] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#102A56]"
          >
            Search
          </button>
          <button
            type="button"
            onClick={() =>
              void runAiPicks(
                q.trim() || "Best rated affordable dishes under 150"
              )
            }
            disabled={aiLoading}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-[#EFF6FF] px-4 py-2.5 text-sm font-bold text-[#155EEF] hover:bg-blue-100 disabled:opacity-60"
          >
            {aiLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            AI Smart Picks
          </button>
          <Link
            href="/ai"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-[#102A56] hover:border-[#155EEF]"
          >
            Full AI Chat
          </Link>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-500">Suggestions:</span>
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setQ(s);
                void runSearch({ q: s });
              }}
              className="rounded-full bg-[#EFF6FF] px-3 py-1 font-semibold text-[#155EEF] hover:bg-blue-100"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-4 lg:grid-cols-8">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">
              City / Location
            </label>
            <select
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                void runSearch({ city: e.target.value });
              }}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-2.5 py-2 text-xs font-semibold text-[#172554]"
            >
              <option value="">All India (Curated Default)</option>
              {availableCities.map((c) => (
                <option key={c} value={c}>
                  {c} (Famous Items)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                void runSearch({ category: e.target.value });
              }}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-2.5 py-2 text-xs font-semibold text-[#172554]"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">
              Budget
            </label>
            <select
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                void runSearch({ maxPrice: e.target.value });
              }}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-2.5 py-2 text-xs font-semibold text-[#172554]"
            >
              <option value="">Any Price</option>
              <option value="99">Under ₹99</option>
              <option value="149">Under ₹149</option>
              <option value="199">Under ₹199</option>
              <option value="299">Under ₹299</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">
              Dietary
            </label>
            <select
              value={dietary}
              onChange={(e) => {
                setDietary(e.target.value);
                void runSearch({ dietary: e.target.value });
              }}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-2.5 py-2 text-xs font-semibold text-[#172554]"
            >
              <option value="all">Veg & Non-Veg</option>
              <option value="veg">Pure Veg</option>
              <option value="non_veg">Non-Veg</option>
              <option value="egg">Egg</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">
              Min Rating
            </label>
            <select
              value={minRating}
              onChange={(e) => {
                setMinRating(e.target.value);
                void runSearch({ minRating: e.target.value });
              }}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-2.5 py-2 text-xs font-semibold text-[#172554]"
            >
              <option value="">Any Rating</option>
              <option value="4.5">4.5★ & above</option>
              <option value="4.0">4.0★ & above</option>
              <option value="3.5">3.5★ & above</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">
              Delivery Time
            </label>
            <select
              value={maxDeliveryTime}
              onChange={(e) => {
                setMaxDeliveryTime(e.target.value);
                void runSearch({ maxDeliveryTime: e.target.value });
              }}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-2.5 py-2 text-xs font-semibold text-[#172554]"
            >
              <option value="">Any Time</option>
              <option value="25">Under 25 mins</option>
              <option value="30">Under 30 mins</option>
              <option value="45">Under 45 mins</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">
              Discount
            </label>
            <select
              value={minDiscount}
              onChange={(e) => {
                setMinDiscount(e.target.value);
                void runSearch({ minDiscount: e.target.value });
              }}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-2.5 py-2 text-xs font-semibold text-[#172554]"
            >
              <option value="">Any Discount</option>
              <option value="15">15%+ OFF</option>
              <option value="25">25%+ OFF</option>
              <option value="30">30%+ OFF</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">
              Sort By
            </label>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                void runSearch({ sort: e.target.value });
              }}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-2.5 py-2 text-xs font-semibold text-[#172554]"
            >
              <option value="popularity">Popularity</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="discount">Biggest Discount</option>
            </select>
          </div>
        </div>
      </div>

      {/* CraveAI Smart Picks Banner */}
      {(aiLoading || (aiResult && aiResult.items.length > 0)) && (
        <div className="rounded-2xl border border-[#3B82F6]/30 bg-gradient-to-br from-[#EFF6FF] to-white p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#155EEF]">
              <Sparkles className="h-4 w-4" />
              CraveAI Smart Picks
            </p>
            <button
              type="button"
              onClick={() => setAiResult(null)}
              className="text-xs font-bold text-slate-400 hover:text-slate-600"
            >
              Dismiss
            </button>
          </div>
          {aiLoading ? (
            <p className="text-xs font-medium text-slate-600">
              Matching real kitchen dishes with your craving...
            </p>
          ) : (
            aiResult && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#102A56]">
                    {aiResult.reply}
                  </p>
                  {aiResult.combo && aiResult.combo.items.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        const c = aiResult.combo;
                        if (!c) return;
                        replaceCartWithEntries(
                          c.items.map((foodItem) => ({
                            foodItem,
                            quantity: c.itemQuantities?.[foodItem.id] ?? 1,
                          }))
                        );
                        if (c.couponCode) applyAiCoupon(c.couponCode);
                        router.push("/checkout");
                      }}
                      className="shrink-0 rounded-xl bg-[#16A34A] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-emerald-700"
                    >
                      1-Tap Order AI Combo ({formatPaise(aiResult.combo.totalSellingPaise)}) →
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {aiResult.items.slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3"
                    >
                      <Link href={`/food/${item.id}`} className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <DietaryBadge type={item.dietaryType} />
                          <span className="truncate text-xs font-bold text-[#102A56] hover:text-[#155EEF]">
                            {item.name}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-slate-500">
                          {item.restaurantName} •{" "}
                          <span className="font-bold text-[#102A56]">
                            {formatPaise(item.sellingPricePaise)}
                          </span>
                        </p>
                      </Link>
                      <button
                        type="button"
                        onClick={() => addToCart(item, 1)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#155EEF] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#102A56]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )
          )}
        </div>
      )}

      {/* Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <p className="flex items-center gap-2 text-sm font-bold text-[#102A56]">
            <SlidersHorizontal className="h-4 w-4 text-[#155EEF]" />
            {loading
              ? "Updating results..."
              : `${matchingHotels.length} hotel${
                  matchingHotels.length === 1 ? "" : "s"
                } & ${items.length} dish${items.length === 1 ? "" : "es"} found${
                  city ? ` in ${city}` : ""
                }`}
          </p>
          {savedLocationCity &&
            savedLocationCity.toLowerCase() !== city.toLowerCase() && (
              <button
                type="button"
                onClick={() => {
                  setCity(savedLocationCity);
                  void runSearch({ city: savedLocationCity });
                }}
                className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#155EEF] hover:bg-blue-100"
              >
                <MapPin className="h-3 w-3" />
                Filter to {savedLocationCity}
              </button>
            )}
        </div>
        <button
          type="button"
          onClick={resetAll}
          className="text-xs font-bold text-[#155EEF] hover:underline"
        >
          Reset all filters
        </button>
      </div>

      {/* Hotels Preparing Matching Dishes */}
      {!loading && matchingHotels.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#102A56]">
              <Store className="h-4 w-4 text-[#155EEF]" />
              Hotels Preparing{q ? ` "${q}"` : " Matching Dishes"} (
              {matchingHotels.length})
            </h2>
            <span className="text-xs text-slate-500">
              Click any hotel to view all items available in that restaurant
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {matchingHotels.slice(0, 8).map(({ restaurant, matchedDishCount }) => (
              <div key={restaurant.id} className="space-y-1">
                <RestaurantCard
                  restaurant={restaurant}
                  dealBadge={dealMap.get(restaurant.id)}
                />
                {matchedDishCount > 0 && (
                  <p className="px-2 text-[11px] font-bold text-[#155EEF]">
                    {matchedDishCount} matching dish
                    {matchedDishCount === 1 ? "" : "es"} on menu →
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-72 animate-pulse rounded-2xl bg-slate-200"
            />
          ))}
        </div>
      ) : items.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-lg font-extrabold text-[#102A56]">
            No matching dishes found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try removing a filter or ask CraveAI for personalized meal ideas
            within your budget.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={resetAll}
              className="rounded-xl bg-[#155EEF] px-4 py-2 text-sm font-bold text-white"
            >
              Show All Dishes
            </button>
            <Link
              href="/ai"
              className="rounded-xl border border-[#155EEF] px-4 py-2 text-sm font-bold text-[#155EEF]"
            >
              Ask CraveAI
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
