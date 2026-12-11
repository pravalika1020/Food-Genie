"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Crosshair, Loader2, MapPin, Sparkles, Store, UtensilsCrossed } from "lucide-react";
import type { FoodItem, Restaurant } from "@/types/domain";
import { useApp } from "@/context/AppContext";
import { ALL_INDIA_LABEL } from "@/lib/locations/india";
import { resolveLocationCity } from "@/lib/data/dish-matching";
import { RestaurantCard } from "@/components/food/RestaurantCard";
import { FoodCard } from "@/components/food/FoodCard";
import { LocationSelector } from "@/components/location/LocationSelector";

const QUICK_CITY_CHIPS = [
  "All India",
  "Hyderabad",
  "Vijayawada",
  "Visakhapatnam",
  "Kadapa",
  "Tirupati",
  "Guntur",
  "Warangal",
  "Bengaluru",
  "Chennai",
  "Mumbai",
  "Delhi NCR",
];

export function LocationCatalogSection({
  restaurants,
  items,
  hotelDeals,
}: {
  restaurants: Restaurant[];
  items: FoodItem[];
  hotelDeals: Array<[string, string]>;
}) {
  const {
    locationArea,
    setLocationArea,
    liveLocation,
    detectingLocation,
    detectLiveLocation,
  } = useApp();

  const [famousDishes, setFamousDishes] = useState<FoodItem[]>([]);
  const [loadingFamous, setLoadingFamous] = useState(false);

  const dealMap = useMemo(() => new Map(hotelDeals), [hotelDeals]);
  const activeCity = useMemo(
    () => resolveLocationCity(locationArea, liveLocation?.city),
    [locationArea, liveLocation?.city]
  );

  const matchedRestaurants = useMemo(() => {
    const approved = restaurants.filter((r) => r.isApproved && r.isOpen);
    if (!activeCity) return approved;
    const cityLower = activeCity.toLowerCase();
    return approved.filter((r) => r.city.toLowerCase().includes(cityLower));
  }, [activeCity, restaurants]);

  const matchedRestaurantIds = useMemo(
    () => new Set(matchedRestaurants.map((r) => r.id)),
    [matchedRestaurants]
  );

  const defaultSignatureDishes = useMemo(() => {
    return items
      .filter((i) => i.isAvailable && !i.isCatalogVariant && matchedRestaurantIds.has(i.restaurantId))
      .sort((a, b) => {
        if (a.isTrending !== b.isTrending) return a.isTrending ? -1 : 1;
        return b.orderCount - a.orderCount;
      });
  }, [items, matchedRestaurantIds]);

  useEffect(() => {
    if (!activeCity) {
      setFamousDishes([]);
      return;
    }

    let cancelled = false;
    setLoadingFamous(true);
    fetch(
      `/api/food-items?city=${encodeURIComponent(activeCity)}&famous=true&limit=12`,
      { cache: "no-store" }
    )
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) {
          setFamousDishes(data.items ?? []);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFamousDishes(defaultSignatureDishes.slice(0, 12));
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingFamous(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeCity, defaultSignatureDishes]);

  const visibleDishes = activeCity
    ? famousDishes.length > 0
      ? famousDishes
      : defaultSignatureDishes
    : defaultSignatureDishes;

  const cityLabel = activeCity || "All India";
  const restaurantsLink = activeCity
    ? `/restaurants?city=${encodeURIComponent(activeCity)}`
    : "/restaurants";
  const searchLink = activeCity
    ? `/search?city=${encodeURIComponent(activeCity)}`
    : "/search";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      {/* Interactive Location Selector & Famous Dishes Discovery Strip */}
      <div className="rounded-3xl border border-blue-200 bg-gradient-to-r from-[#EFF6FF] via-white to-[#EFF6FF] p-5 space-y-3 shadow-2xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#155EEF] text-white shrink-0">
              <MapPin className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold text-[#102A56]">
                {activeCity
                  ? `Famous Dishes & Hotels in ${cityLabel}`
                  : "Choose or Detect Your Location for Famous Local Dishes"}
              </h2>
              <p className="text-xs text-slate-600">
                {activeCity ? (
                  <>
                    Showing{" "}
                    <strong>
                      {matchedRestaurants.length} hotel
                      {matchedRestaurants.length === 1 ? "" : "s"}
                    </strong>{" "}
                    and dishes famous in <strong>{activeCity}</strong>.
                  </>
                ) : (
                  <>
                    Showing curated top picks across India by default — select
                    or detect your city to unlock dishes famous in your
                    location from 1,370+ regional specialties.
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void detectLiveLocation()}
              disabled={detectingLocation}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#16A34A] px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {detectingLocation ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Crosshair className="h-3.5 w-3.5" />
              )}
              {detectingLocation ? "Detecting..." : "Detect Location"}
            </button>
            <LocationSelector variant="navbar" />
            {activeCity && (
              <button
                type="button"
                onClick={() => setLocationArea(ALL_INDIA_LABEL)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:border-[#155EEF]"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {QUICK_CITY_CHIPS.map((city) => {
            const isActive =
              (city === "All India" && !activeCity) ||
              (activeCity &&
                (activeCity.toLowerCase() === city.toLowerCase() ||
                  (city === "Delhi NCR" && activeCity.toLowerCase() === "delhi")));
            return (
              <button
                key={city}
                type="button"
                onClick={() => setLocationArea(city)}
                className={`rounded-full px-3 py-1 text-xs font-bold border transition ${
                  isActive
                    ? "bg-[#155EEF] text-white border-[#155EEF]"
                    : "bg-white text-[#102A56] border-blue-200 hover:bg-[#EFF6FF]"
                }`}
              >
                {city}
              </button>
            );
          })}
        </div>
      </div>

      {/* Hotels in Selected Location */}
      <section>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-extrabold text-[#102A56]">
              <Store className="h-5 w-5 text-[#155EEF]" />
              Hotels in {cityLabel}
            </h2>
            <p className="text-sm text-slate-500">
              Select a hotel to view all food items available in that restaurant.
            </p>
          </div>
          <Link
            href={restaurantsLink}
            className="text-sm font-bold text-[#155EEF] hover:underline"
          >
            See All ({matchedRestaurants.length}) →
          </Link>
        </div>

        {matchedRestaurants.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {matchedRestaurants.slice(0, 8).map((rest) => (
              <RestaurantCard
                key={rest.id}
                restaurant={rest}
                dealBadge={dealMap.get(rest.id)}
              />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-sm font-bold text-[#102A56]">
              No partner hotels registered yet for &ldquo;{locationArea}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setLocationArea(ALL_INDIA_LABEL)}
              className="mt-3 rounded-xl bg-[#155EEF] px-4 py-2 text-xs font-bold text-white"
            >
              Browse All India Hotels
            </button>
          </div>
        )}
      </section>

      {/* Location-Famous Dishes */}
      <section>
        <div className="flex items-center justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="flex items-center gap-2 text-2xl font-extrabold text-[#102A56]">
                <UtensilsCrossed className="h-5 w-5 text-[#155EEF]" />
                {activeCity
                  ? `Famous Specialties in ${activeCity}`
                  : "Featured Dishes Across India"}
              </h2>
              {activeCity && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-[#16A34A]">
                  <Sparkles className="h-3 w-3" />
                  Location Famous Picks
                </span>
              )}
            </div>
            <p className="text-sm text-slate-500">
              {activeCity
                ? `Authentic dishes famous in ${activeCity}. Click any dish to compare all hotels preparing it.`
                : "Top signature picks shown by default — choose your city above to see regional famous specials."}
            </p>
          </div>
          <Link
            href={searchLink}
            className="text-sm font-bold text-[#155EEF] hover:underline"
          >
            Explore All →
          </Link>
        </div>

        {loadingFamous ? (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-72 animate-pulse rounded-2xl bg-slate-200"
              />
            ))}
          </div>
        ) : visibleDishes.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {visibleDishes.slice(0, 8).map((item) => (
              <FoodCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            Select another city or All India above to explore live dishes.
          </div>
        )}
      </section>
    </div>
  );
}
