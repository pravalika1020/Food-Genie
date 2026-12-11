"use client";

import React from "react";
import Link from "next/link";
import { Heart, Minus, Plus, Star } from "lucide-react";
import type { FoodItem } from "@/types/domain";
import { useApp } from "@/context/AppContext";
import { formatPaise } from "@/lib/pricing/calculator";
import { DietaryBadge } from "@/components/common/Badges";

export function FoodCard({ item }: { item: FoodItem }) {
  const {
    cartItems,
    addToCart,
    updateCartQty,
    isFavoriteFood,
    toggleFavorite,
  } = useApp();

  const inCart = cartItems.find((i) => i.foodItem.id === item.id);
  const fav = isFavoriteFood(item.id);

  return (
    <article className="cc-card group flex flex-col overflow-hidden">
      <div className="relative h-44 w-full overflow-hidden bg-slate-100">
        <Link href={`/food/${item.id}`} className="block h-full w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.imageUrl}
            alt={item.name}
            onError={(e) => {
              const target = e.currentTarget;
              if (!target.dataset.fallbackApplied) {
                target.dataset.fallbackApplied = "1";
                target.src = "/images/dishes/royal-thali.jpg";
              }
            }}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        {item.discountPercent > 0 && (
          <span className="absolute left-3 top-3 rounded-lg bg-[#16A34A] px-2 py-0.5 text-xs font-bold text-white shadow-xs">
            {item.discountPercent}% OFF
          </span>
        )}
        {item.orderCount >= 600 && (
          <span className="absolute left-3 bottom-3 rounded-lg bg-amber-500 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white shadow-xs">
            Bestseller
          </span>
        )}

        <button
          type="button"
          aria-label={fav ? "Remove from favorites" : "Save to favorites"}
          onClick={() => void toggleFavorite({ foodItemId: item.id })}
          className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm hover:bg-white transition"
        >
          <Heart
            className={`h-4 w-4 ${
              fav ? "fill-red-500 text-red-500" : "text-slate-600"
            }`}
          />
        </button>

        {!item.isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/60">
            <span className="rounded-lg bg-white px-3 py-1 text-xs font-bold text-slate-900">
              Currently Unavailable
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <DietaryBadge type={item.dietaryType} />
              <Link
                href={`/restaurants/${item.restaurantId}`}
                className="text-[11px] font-semibold text-[#155EEF] hover:underline truncate max-w-[160px]"
              >
                {item.restaurantName || "Partner Restaurant"}
              </Link>
            </div>
            <span className="inline-flex items-center gap-1 rounded-md bg-[#EFF6FF] px-1.5 py-0.5 text-xs font-bold text-[#102A56]">
              <Star className="h-3 w-3 fill-[#155EEF] text-[#155EEF]" />
              {item.rating.toFixed(1)}
            </span>
          </div>

          <Link
            href={`/food/${item.id}`}
            className="mt-2 block text-base font-bold text-[#172554] hover:text-[#155EEF] line-clamp-1"
          >
            {item.name}
          </Link>
          <p className="mt-1 text-xs text-slate-500 line-clamp-2">
            {item.description}
          </p>
          <Link
            href={`/food/${item.id}`}
            className="mt-1.5 inline-block text-[11px] font-bold text-[#155EEF] hover:underline"
          >
            Compare hotels making this →
          </Link>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-extrabold text-[#102A56]">
              {formatPaise(item.sellingPricePaise)}
            </span>
            {item.originalPricePaise > item.sellingPricePaise && (
              <span className="text-xs text-slate-400 line-through">
                {formatPaise(item.originalPricePaise)}
              </span>
            )}
          </div>

          {inCart ? (
            <div className="inline-flex items-center rounded-xl border border-[#155EEF] bg-[#EFF6FF]">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() =>
                  updateCartQty(item.id, inCart.quantity - 1)
                }
                className="px-2.5 py-1.5 text-[#155EEF] hover:bg-blue-100 rounded-l-xl"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="px-2 text-xs font-bold text-[#102A56]">
                {inCart.quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() =>
                  updateCartQty(item.id, inCart.quantity + 1)
                }
                className="px-2.5 py-1.5 text-[#155EEF] hover:bg-blue-100 rounded-r-xl"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={!item.isAvailable}
              onClick={() => addToCart(item, 1)}
              className="rounded-xl bg-[#155EEF] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#102A56] disabled:bg-slate-300 transition"
            >
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
