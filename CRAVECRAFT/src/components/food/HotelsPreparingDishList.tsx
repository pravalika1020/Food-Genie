"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Clock, MapPin, Plus, Star, Store, Tag } from "lucide-react";
import type { FoodItem, Restaurant } from "@/types/domain";
import { useApp } from "@/context/AppContext";
import {
  findHotelsPreparingDish,
  resolveLocationCity,
} from "@/lib/data/dish-matching";
import { formatPaise } from "@/lib/pricing/calculator";
import { DietaryBadge } from "@/components/common/Badges";

export function HotelsPreparingDishList({
  targetItem,
  allItems,
  allRestaurants,
  hotelDeals,
}: {
  targetItem: FoodItem;
  allItems: FoodItem[];
  allRestaurants: Restaurant[];
  hotelDeals: Array<[string, string]>;
}) {
  const { locationArea, liveLocation, addToCart } = useApp();
  const [localOnly, setLocalOnly] = useState(false);

  const dealMap = useMemo(() => new Map(hotelDeals), [hotelDeals]);
  const preferredCity = useMemo(
    () => resolveLocationCity(locationArea, liveLocation?.city),
    [locationArea, liveLocation?.city]
  );

  const allMatches = useMemo(
    () =>
      findHotelsPreparingDish(
        targetItem,
        allItems,
        allRestaurants,
        preferredCity
      ),
    [allItems, allRestaurants, preferredCity, targetItem]
  );

  const localCount = useMemo(
    () => allMatches.filter((m) => m.isInPreferredCity).length,
    [allMatches]
  );

  const visibleMatches = useMemo(() => {
    if (localOnly && preferredCity && localCount > 0) {
      return allMatches.filter((m) => m.isInPreferredCity);
    }
    return allMatches;
  }, [allMatches, localCount, localOnly, preferredCity]);

  if (allMatches.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#102A56]">
            <Store className="h-5 w-5 text-[#155EEF]" />
            All Hotels Preparing This Dish ({allMatches.length} Hotel
            {allMatches.length === 1 ? "" : "s"})
          </h2>
          <p className="text-xs text-slate-600">
            Compare prices, ratings &amp; delivery times across every kitchen
            serving similar dishes — or open any hotel to see all items on its
            menu.
          </p>
        </div>

        {preferredCity && localCount > 0 && (
          <div className="flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setLocalOnly(false)}
              className={`rounded-lg px-3 py-1 transition ${
                !localOnly
                  ? "bg-[#155EEF] text-white"
                  : "text-[#102A56] hover:bg-blue-50"
              }`}
            >
              All India ({allMatches.length})
            </button>
            <button
              type="button"
              onClick={() => setLocalOnly(true)}
              className={`rounded-lg px-3 py-1 transition ${
                localOnly
                  ? "bg-[#155EEF] text-white"
                  : "text-[#102A56] hover:bg-blue-50"
              }`}
            >
              {preferredCity} Only ({localCount})
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {visibleMatches.map(({ restaurant, dish, isSameItem, isInPreferredCity }) => {
          const dealBadge = dealMap.get(restaurant.id);
          return (
            <div
              key={restaurant.id}
              className={`cc-card p-4 flex flex-col justify-between gap-3 ${
                isSameItem ? "border-[#155EEF] bg-[#EFF6FF]/40" : ""
              }`}
            >
              <div className="flex items-start gap-3">
                <Link
                  href={`/restaurants/${restaurant.id}`}
                  className="shrink-0"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={restaurant.imageUrl}
                    alt={restaurant.name}
                    className="h-16 w-16 rounded-xl object-cover border border-slate-200"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <Link
                      href={`/restaurants/${restaurant.id}`}
                      className="text-sm font-extrabold text-[#102A56] hover:text-[#155EEF] truncate"
                    >
                      {restaurant.name}
                    </Link>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-[#16A34A] shrink-0">
                      <Star className="h-3 w-3 fill-[#16A34A]" />
                      {restaurant.rating.toFixed(1)}
                    </span>
                  </div>

                  <p className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#155EEF]" />
                      {restaurant.area}, {restaurant.city}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-slate-400" />
                      {restaurant.deliveryTimeMins} mins
                    </span>
                  </p>

                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    {isSameItem && (
                      <span className="rounded-md bg-[#155EEF] px-2 py-0.5 text-[10px] font-bold text-white">
                        Selected Dish
                      </span>
                    )}
                    {isInPreferredCity && !isSameItem && (
                      <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-[#155EEF]">
                        In {preferredCity}
                      </span>
                    )}
                    {dealBadge && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-[#16A34A]">
                        <Tag className="h-2.5 w-2.5" />
                        {dealBadge}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <DietaryBadge type={dish.dietaryType} />
                    <Link
                      href={`/food/${dish.id}`}
                      className="truncate text-xs font-bold text-[#102A56] hover:text-[#155EEF]"
                    >
                      {dish.name}
                    </Link>
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-xs">
                    <span className="font-extrabold text-[#102A56]">
                      {formatPaise(dish.sellingPricePaise)}
                    </span>
                    {dish.originalPricePaise > dish.sellingPricePaise && (
                      <span className="line-through text-[11px] text-slate-400">
                        {formatPaise(dish.originalPricePaise)}
                      </span>
                    )}
                    {dish.discountPercent > 0 && (
                      <span className="text-[10px] font-bold text-[#16A34A]">
                        {dish.discountPercent}% OFF
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => addToCart(dish, 1)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#155EEF] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#102A56]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </button>
                  <Link
                    href={`/restaurants/${restaurant.id}`}
                    className="rounded-lg border border-blue-200 bg-[#EFF6FF] px-2.5 py-1.5 text-xs font-bold text-[#155EEF] hover:bg-blue-100"
                  >
                    Full Menu →
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
