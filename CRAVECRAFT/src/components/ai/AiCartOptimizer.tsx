"use client";

import React, { useEffect, useState } from "react";
import { Plus, Sparkles, TicketPercent } from "lucide-react";
import type { FoodItem } from "@/types/domain";
import type { BestCouponSuggestion } from "@/lib/ai/crave-ai";
import { useApp } from "@/context/AppContext";
import { formatPaise } from "@/lib/pricing/calculator";
import { DietaryBadge } from "@/components/common/Badges";

export function AiCartOptimizer({
  onApplyCoupon,
  activeCouponCode,
}: {
  onApplyCoupon?: (code: string) => void;
  activeCouponCode?: string | null;
}) {
  const {
    cartItems,
    cartRestaurantId,
    cartPricing,
    addToCart,
    tasteProfile,
    applyAiCoupon,
  } = useApp();
  const [addons, setAddons] = useState<FoodItem[]>([]);
  const [bestCoupon, setBestCoupon] = useState<BestCouponSuggestion | null>(
    null
  );
  const [message, setMessage] = useState<string>("");

  useEffect(() => {
    if (!cartRestaurantId || cartItems.length === 0) {
      setAddons([]);
      setBestCoupon(null);
      return;
    }
    const controller = new AbortController();
    fetch("/api/ai/addons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        restaurantId: cartRestaurantId,
        currentItemIds: cartItems.map((i) => i.foodItem.id),
        currentSubtotalPaise: cartPricing.foodSubtotalPaise,
        dietary: tasteProfile.dietary,
        avoidIngredients: tasteProfile.avoidIngredients,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setAddons(data.addons ?? []);
        setBestCoupon(data.bestCoupon ?? null);
        setMessage(data.message ?? "");
      })
      .catch(() => {});
    return () => controller.abort();
  }, [
    cartItems,
    cartPricing.foodSubtotalPaise,
    cartRestaurantId,
    tasteProfile.avoidIngredients,
    tasteProfile.dietary,
  ]);

  const showBestCoupon =
    bestCoupon &&
    bestCoupon.savingsPaise > 0 &&
    activeCouponCode !== bestCoupon.code;

  if (addons.length === 0 && !showBestCoupon) return null;

  const handleCouponClick = () => {
    if (!bestCoupon) return;
    if (onApplyCoupon) {
      onApplyCoupon(bestCoupon.code);
    } else {
      applyAiCoupon(bestCoupon.code);
    }
  };

  return (
    <div className="rounded-2xl border border-blue-200 bg-[#EFF6FF] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-extrabold text-[#102A56]">
          <Sparkles className="h-4 w-4 text-[#155EEF] shrink-0" />
          <span>{message || "CraveAI Cart Optimization"}</span>
        </div>

        {showBestCoupon && bestCoupon && (
          <button
            type="button"
            onClick={handleCouponClick}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#16A34A] px-3 py-1 text-[11px] font-extrabold text-white hover:bg-emerald-700 transition"
          >
            <TicketPercent className="h-3.5 w-3.5" />
            AI Apply {bestCoupon.code} (Save {formatPaise(bestCoupon.savingsPaise)})
          </button>
        )}
      </div>

      {addons.length > 0 && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {addons.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-blue-100 bg-white p-2.5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <DietaryBadge type={item.dietaryType} />
                  <p className="text-xs font-bold text-[#102A56] truncate">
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
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#155EEF] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#102A56]"
              >
                <Plus className="h-3 w-3" />
                Add
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
