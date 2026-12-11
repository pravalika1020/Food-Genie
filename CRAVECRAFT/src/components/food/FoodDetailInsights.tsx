"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, Plus, Sparkles } from "lucide-react";
import type { FoodItem } from "@/types/domain";
import { useApp } from "@/context/AppContext";
import { formatPaise } from "@/lib/pricing/calculator";
import { DietaryBadge } from "@/components/common/Badges";

export function FoodDetailInsights({ item }: { item: FoodItem }) {
  const { tasteProfile, hasTasteProfile, addToCart, setTasteModalOpen } =
    useApp();
  const [pairings, setPairings] = useState<FoodItem[]>([]);
  const [pairingMsg, setPairingMsg] = useState<string>("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/ai/addons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        restaurantId: item.restaurantId,
        currentItemIds: [item.id],
        currentSubtotalPaise: item.sellingPricePaise,
        dietary: tasteProfile.dietary,
        avoidIngredients: tasteProfile.avoidIngredients,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setPairings(data.addons ?? []);
        setPairingMsg(data.message ?? "");
      })
      .catch(() => {});
    return () => controller.abort();
  }, [
    item.id,
    item.restaurantId,
    item.sellingPricePaise,
    tasteProfile.avoidIngredients,
    tasteProfile.dietary,
  ]);

  const dishText = [item.name, item.description, ...item.ingredients]
    .join(" ")
    .toLowerCase();

  const avoidedHits = (tasteProfile.avoidIngredients ?? []).filter((term) =>
    dishText.includes(term.toLowerCase())
  );
  const dietaryMismatch =
    Boolean(tasteProfile.dietary) && tasteProfile.dietary !== item.dietaryType;
  const overBudget =
    Boolean(tasteProfile.maxBudgetRupees) &&
    item.sellingPricePaise > (tasteProfile.maxBudgetRupees ?? 0) * 100;

  return (
    <section className="rounded-3xl border border-blue-200 bg-gradient-to-br from-[#EFF6FF] via-white to-[#EFF6FF] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#155EEF] text-white">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-[#102A56]">
              CraveAI Dish Fit &amp; Smart Pairings
            </h2>
            <p className="text-xs text-slate-500">
              Evaluated against your AI Taste Profile and same-kitchen delivery
              optimization.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setTasteModalOpen(true)}
          className="rounded-xl border border-blue-200 bg-white px-3 py-1.5 text-xs font-bold text-[#155EEF] hover:bg-blue-50"
        >
          {hasTasteProfile ? "Edit Taste Profile" : "Set AI Taste Profile"}
        </button>
      </div>

      {/* Taste Fit Checks */}
      <div className="flex flex-wrap gap-2 text-xs">
        {avoidedHits.length > 0 ? (
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 font-bold text-amber-800">
            <AlertTriangle className="h-3.5 w-3.5" />
            Contains avoided ingredient: {avoidedHits.join(", ")}
          </span>
        ) : dietaryMismatch ? (
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 font-bold text-amber-800">
            <AlertTriangle className="h-3.5 w-3.5" />
            Outside your {tasteProfile.dietary?.replace("_", "-")} preference
          </span>
        ) : overBudget ? (
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 font-bold text-amber-800">
            <AlertTriangle className="h-3.5 w-3.5" />
            Above your ₹{tasteProfile.maxBudgetRupees} per-dish budget
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-bold text-[#16A34A]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {hasTasteProfile
              ? "Great match for your AI Taste Profile!"
              : `AI Highlight: ${item.rating.toFixed(1)}★ rated • ${
                  item.sellingPricePaise >= 9900
                    ? "Qualifies for ₹0 FREE delivery"
                    : `Pair with 1 add-on to unlock ₹0 delivery`
                }`}
          </span>
        )}
      </div>

      {/* Smart Same-Kitchen Pairings */}
      {pairings.length > 0 && (
        <div className="space-y-2.5 pt-1">
          <p className="text-xs font-extrabold text-[#102A56]">
            {pairingMsg || "CraveAI Same-Kitchen Pairings:"}
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {pairings.map((addon) => (
              <div
                key={addon.id}
                className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <DietaryBadge type={addon.dietaryType} />
                    <Link
                      href={`/food/${addon.id}`}
                      className="truncate text-xs font-bold text-[#102A56] hover:text-[#155EEF]"
                    >
                      {addon.name}
                    </Link>
                  </div>
                  <p className="mt-0.5 text-[11px] font-bold text-[#155EEF]">
                    {formatPaise(addon.sellingPricePaise)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => addToCart(addon, 1)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#EFF6FF] px-2.5 py-1.5 text-xs font-bold text-[#155EEF] hover:bg-[#155EEF] hover:text-white transition"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
