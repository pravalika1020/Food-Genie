"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Minus, Plus, ShoppingBag, Sparkles } from "lucide-react";
import type { FoodItem } from "@/types/domain";
import { useApp } from "@/context/AppContext";
import { formatPaise } from "@/lib/pricing/calculator";
import { DietaryBadge } from "@/components/common/Badges";

export function FoodDetailActions({ item }: { item: FoodItem }) {
  const { addToCart, isFavoriteFood, toggleFavorite } = useApp();
  const [qty, setQty] = useState(1);
  const fav = isFavoriteFood(item.id);
  const [pairings, setPairings] = useState<FoodItem[]>([]);
  const [pairingMessage, setPairingMessage] = useState("");
  const [loadingPairings, setLoadingPairings] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function loadPairings() {
      setLoadingPairings(true);
      try {
        const res = await fetch("/api/ai/addons", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            restaurantId: item.restaurantId,
            currentItemIds: [item.id],
            currentSubtotalPaise: item.sellingPricePaise * qty,
          }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          addons?: FoodItem[];
          message?: string;
        };
        if (!cancelled) {
          setPairings(data.addons ?? []);
          setPairingMessage(data.message ?? "");
        }
      } catch {
        // silent fallback
      } finally {
        if (!cancelled) setLoadingPairings(false);
      }
    }
    void loadPairings();
    return () => {
      cancelled = true;
    };
  }, [item.id, item.restaurantId, item.sellingPricePaise, qty]);

  return (
    <div className="mt-6 space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="px-3 py-2.5 text-slate-700 hover:bg-slate-50 rounded-l-xl"
            aria-label="Decrease quantity"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="px-4 text-sm font-bold text-[#102A56]">{qty}</span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(20, q + 1))}
            className="px-3 py-2.5 text-slate-700 hover:bg-slate-50 rounded-r-xl"
            aria-label="Increase quantity"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          disabled={!item.isAvailable}
          onClick={() => addToCart(item, qty)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#155EEF] px-6 py-3 text-sm font-bold text-white hover:bg-[#102A56] disabled:bg-slate-300 transition"
        >
          <ShoppingBag className="h-4 w-4" />
          {item.isAvailable ? "Add to Cart" : "Currently Unavailable"}
        </button>

        <button
          type="button"
          onClick={() => void toggleFavorite({ foodItemId: item.id })}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition ${
            fav
              ? "border-red-200 bg-red-50 text-red-600"
              : "border-slate-200 bg-white text-slate-700 hover:border-[#155EEF]"
          }`}
        >
          <Heart className={`h-4 w-4 ${fav ? "fill-red-500 text-red-500" : ""}`} />
          {fav ? "Saved" : "Save"}
        </button>
      </div>

      {/* CraveAI Smart Pairing & Nutrition Insight */}
      {!loadingPairings && pairings.length > 0 && (
        <div className="rounded-2xl border border-[#3B82F6]/25 bg-gradient-to-br from-[#EFF6FF] to-white p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#155EEF]">
                <Sparkles className="h-3.5 w-3.5" />
                CraveAI Smart Pairing &amp; Nutrition
              </p>
              <p className="mt-1 text-xs font-medium text-[#102A56]">
                {pairingMessage ||
                  "Matches your order from the same kitchen for maximum flavor and value."}
              </p>
            </div>
            {item.calories && (
              <span className="shrink-0 rounded-full bg-white border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-[#102A56]">
                ~{item.calories * qty} kcal
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {pairings.slice(0, 2).map((pairing) => (
              <div
                key={pairing.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2.5"
              >
                <Link
                  href={`/food/${pairing.id}`}
                  className="min-w-0 flex-1"
                >
                  <div className="flex items-center gap-1.5">
                    <DietaryBadge type={pairing.dietaryType} />
                    <span className="truncate text-xs font-bold text-[#102A56] hover:text-[#155EEF]">
                      {pairing.name}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
                    {formatPaise(pairing.sellingPricePaise)} •{" "}
                    {pairing.discountPercent}% OFF
                  </p>
                </Link>
                <button
                  type="button"
                  onClick={() => addToCart(pairing, 1)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#155EEF] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#102A56] transition"
                >
                  <Plus className="h-3 w-3" />
                  Add
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
