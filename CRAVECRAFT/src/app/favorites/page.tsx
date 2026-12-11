"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import type { FoodItem, Restaurant } from "@/types/domain";
import { useApp } from "@/context/AppContext";
import { RestaurantCard } from "@/components/food/RestaurantCard";
import { FoodCard } from "@/components/food/FoodCard";

export default function FavoritesPage() {
  const { user, favorites, authLoading } = useApp();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [tab, setTab] = useState<"dishes" | "restaurants">("dishes");

  useEffect(() => {
    Promise.all([
      fetch("/api/restaurants").then((r) => r.json()),
      fetch("/api/food-items").then((r) => r.json()),
    ])
      .then(([rData, fData]) => {
        setRestaurants(rData.restaurants ?? []);
        setFoods(fData.items ?? []);
      })
      .catch(() => {});
  }, []);

  if (!authLoading && !user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="cc-card p-8">
          <Heart className="mx-auto h-10 w-10 text-red-500" />
          <h1 className="mt-3 text-2xl font-extrabold text-[#102A56]">
            Sign in to view saved favorites
          </h1>
          <Link
            href="/auth/login?next=/favorites"
            className="mt-5 inline-block rounded-xl bg-[#155EEF] px-5 py-2.5 text-sm font-bold text-white"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  const favRestIds = new Set(
    favorites.filter((f) => f.restaurantId).map((f) => f.restaurantId!)
  );
  const favFoodIds = new Set(
    favorites.filter((f) => f.foodItemId).map((f) => f.foodItemId!)
  );

  const favRestaurants = restaurants.filter((r) => favRestIds.has(r.id));
  const favFoods = foods.filter((f) => favFoodIds.has(f.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#102A56]">
            Your Favorites
          </h1>
          <p className="text-sm text-slate-600">
            Quickly reorder dishes and kitchens you love.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("dishes")}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${
              tab === "dishes"
                ? "bg-[#155EEF] text-white"
                : "bg-white border border-slate-200 text-slate-700"
            }`}
          >
            Favorite Dishes ({favFoods.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("restaurants")}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${
              tab === "restaurants"
                ? "bg-[#155EEF] text-white"
                : "bg-white border border-slate-200 text-slate-700"
            }`}
          >
            Favorite Restaurants ({favRestaurants.length})
          </button>
        </div>
      </div>

      {tab === "dishes" ? (
        favFoods.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {favFoods.map((item) => (
              <FoodCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="cc-card p-10 text-center text-sm text-slate-500">
            No favorite dishes saved yet. Tap the heart icon on any dish card!
          </div>
        )
      ) : favRestaurants.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {favRestaurants.map((rest) => (
            <RestaurantCard key={rest.id} restaurant={rest} />
          ))}
        </div>
      ) : (
        <div className="cc-card p-10 text-center text-sm text-slate-500">
          No favorite restaurants saved yet.
        </div>
      )}
    </div>
  );
}
