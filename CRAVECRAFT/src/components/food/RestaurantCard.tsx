"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, Heart, MapPin, Star, Tag } from "lucide-react";
import type { Restaurant } from "@/types/domain";
import { useApp } from "@/context/AppContext";

export function RestaurantCard({
  restaurant,
  dealBadge,
}: {
  restaurant: Restaurant;
  dealBadge?: string;
}) {
  const router = useRouter();
  const { isFavoriteRestaurant, toggleFavorite } = useApp();
  const fav = isFavoriteRestaurant(restaurant.id);
  const href = `/restaurants/${restaurant.id}`;

  return (
    <article
      onClick={() => router.push(href)}
      className="cc-card group overflow-hidden flex flex-col cursor-pointer hover:border-[#155EEF]/50 transition"
    >
      <div className="relative h-44 w-full overflow-hidden bg-slate-100">
        <Link href={href} className="block h-full w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={restaurant.imageUrl}
            alt={restaurant.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          {restaurant.isVegOnly && (
            <span className="rounded-lg bg-[#16A34A] px-2 py-0.5 text-[11px] font-bold text-white">
              PURE VEG
            </span>
          )}
          {!restaurant.isOpen && (
            <span className="rounded-lg bg-slate-900/85 px-2 py-0.5 text-[11px] font-bold text-white">
              CLOSED
            </span>
          )}
        </div>

        <span className="absolute left-3 bottom-3 inline-flex items-center gap-1 rounded-lg bg-[#155EEF]/95 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-sm backdrop-blur-xs">
          <Tag className="h-3 w-3 text-emerald-300" />
          {dealBadge || "UP TO 25%+ OFF"}
        </span>

        <button
          type="button"
          aria-label={fav ? "Remove favorite restaurant" : "Favorite restaurant"}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            void toggleFavorite({ restaurantId: restaurant.id });
          }}
          className="relative z-10 ml-auto mr-3 mt-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-sm hover:bg-white transition float-right"
        >
          <Heart
            className={`h-4 w-4 ${
              fav ? "fill-red-500 text-red-500" : "text-slate-600"
            }`}
          />
        </button>
      </div>

      <div className="p-4 flex flex-1 flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              href={href}
              onClick={(e) => e.stopPropagation()}
              className="text-base font-bold text-[#102A56] group-hover:text-[#155EEF] line-clamp-1"
            >
              {restaurant.name}
            </Link>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#16A34A] px-1.5 py-0.5 text-xs font-bold text-white">
              <Star className="h-3 w-3 fill-white" />
              {restaurant.rating.toFixed(1)}
            </span>
          </div>

          <p className="mt-1 text-xs font-medium text-slate-600 line-clamp-1">
            {restaurant.cuisines.join(" • ")}
          </p>
        </div>

        <div className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="h-3.5 w-3.5 text-[#155EEF] shrink-0" />
              {restaurant.area}, {restaurant.city}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#172554] shrink-0">
              <Clock className="h-3.5 w-3.5 text-[#155EEF]" />
              {restaurant.deliveryTimeMins} mins
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px] font-bold text-[#155EEF]">
            <span>View All Available Items</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </div>
        </div>
      </div>
    </article>
  );
}
