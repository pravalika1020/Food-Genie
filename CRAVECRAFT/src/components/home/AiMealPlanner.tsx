"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  HeartPulse,
  Loader2,
  PartyPopper,
  Sparkles,
  Star,
  Store,
  TicketPercent,
  Truck,
  Wallet,
} from "lucide-react";
import type { FoodItem, Restaurant } from "@/types/domain";
import type { AiOrderingMode, SuggestedMealCombo } from "@/lib/ai/crave-ai";
import { useApp } from "@/context/AppContext";
import { resolveLocationCity } from "@/lib/data/dish-matching";
import { formatPaise } from "@/lib/pricing/calculator";
import { DietaryBadge } from "@/components/common/Badges";

const MODE_OPTIONS: Array<{
  id: AiOrderingMode;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  presets: string[];
}> = [
  {
    id: "concierge",
    label: "Smart Order",
    desc: "Any craving or budget",
    icon: Sparkles,
    presets: [
      "Kadapa spicy chicken biryani",
      "Evening samosa & mango lassi",
      "Hyderabad veg dinner under ₹200",
    ],
  },
  {
    id: "party",
    label: "Group & Party",
    desc: "Auto-scaled feast",
    icon: PartyPopper,
    presets: [
      "Dinner feast for 4 guests",
      "Biryani & starters party for 6 people",
      "Veg family meal for 3",
    ],
  },
  {
    id: "healthy",
    label: "Healthy & Fit",
    desc: "Calorie & macro smart",
    icon: HeartPulse,
    presets: [
      "High-protein vegetarian bowl",
      "Millet healthy food",
      "Light low-oil dinner under ₹199",
    ],
  },
  {
    id: "budget",
    label: "Under ₹149",
    desc: "Max value deals",
    icon: Wallet,
    presets: [
      "Full meal under ₹99",
      "Best combo under ₹149",
      "Cheapest breakfast tiffin",
    ],
  },
];

export function AiMealPlanner() {
  const router = useRouter();
  const {
    addToCart,
    replaceCartWithEntries,
    applyAiCoupon,
    notify,
    locationArea,
    liveLocation,
    tasteProfile,
    cartContextPayload,
  } = useApp();

  const [mode, setMode] = useState<AiOrderingMode>("concierge");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [reply, setReply] = useState<string | null>(null);
  const [combo, setCombo] = useState<SuggestedMealCombo | null>(null);
  const [items, setItems] = useState<FoodItem[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [matchReasons, setMatchReasons] = useState<Record<string, string[]>>({});
  const [confirmingCombo, setConfirmingCombo] = useState(false);

  const activeMode =
    MODE_OPTIONS.find((m) => m.id === mode) ?? MODE_OPTIONS[0];

  const runPlanner = async (text: string, overrideMode?: AiOrderingMode) => {
    const q = text.trim();
    if (!q || loading) return;
    if (q.length < 2) {
      notify("Please enter at least 2 characters for CraveAI.", "info");
      return;
    }
    setLoading(true);
    setConfirmingCombo(false);
    const activeCity = resolveLocationCity(locationArea, liveLocation?.city);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: q,
          mode: overrideMode ?? mode,
          tasteProfile,
          cartContext: cartContextPayload,
          ...(activeCity
            ? { requirements: { city: activeCity.toLowerCase() } }
            : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "CraveAI could not process that prompt.", "error");
        return;
      }
      setReply(data.reply ?? null);
      setCombo(data.suggestedCombo ?? null);
      setItems(data.recommendedItems ?? []);
      setRestaurants(data.recommendedRestaurants ?? []);
      setMatchReasons(data.itemMatchReasons ?? {});
    } catch {
      notify("CraveAI is temporarily busy. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmComboCheckout = () => {
    if (!combo || combo.items.length === 0) return;
    replaceCartWithEntries(
      combo.items.map((foodItem) => ({
        foodItem,
        quantity: combo.itemQuantities?.[foodItem.id] ?? 1,
      }))
    );
    if (combo.couponCode) {
      applyAiCoupon(combo.couponCode);
    }
    setConfirmingCombo(false);
    router.push(
      combo.couponCode
        ? `/checkout?coupon=${encodeURIComponent(combo.couponCode)}`
        : "/checkout"
    );
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pt-10 pb-4 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-blue-200 bg-gradient-to-br from-[#EFF6FF] via-white to-[#EFF6FF] p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#155EEF] px-3 py-1 text-[11px] font-bold text-white">
              <Sparkles className="h-3 w-3 text-emerald-300" />
              MULTI-MODE AI MEAL STUDIO
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-[#102A56] sm:text-3xl">
              Build Solo, Party, Healthy, or Budget AI Orders
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Switch modes below — CraveAI scales portions, excludes allergens,
              finds the best coupon, and optimizes for ₹99+ free delivery.
            </p>
          </div>
          <Link
            href="/ai"
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-blue-200 bg-white px-4 py-2 text-xs font-bold text-[#155EEF] hover:bg-blue-50"
          >
            <Bot className="h-4 w-4" />
            Open Full CraveAI Concierge →
          </Link>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {MODE_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMode(opt.id)}
                className={`flex items-center gap-2.5 rounded-2xl border p-3 text-left transition ${
                  active
                    ? "border-[#155EEF] bg-[#155EEF] text-white shadow-sm"
                    : "border-blue-100 bg-white text-[#102A56] hover:border-[#155EEF]"
                }`}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 ${
                    active ? "text-emerald-300" : "text-[#155EEF]"
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-xs font-extrabold truncate">{opt.label}</p>
                  <p
                    className={`text-[10px] truncate ${
                      active ? "text-blue-100" : "text-slate-500"
                    }`}
                  >
                    {opt.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runPlanner(prompt);
          }}
          className="flex flex-col gap-2 sm:flex-row"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={`Ask ${activeMode.label} AI: e.g. "${activeMode.presets[0]}"...`}
            className="flex-1 rounded-2xl border border-blue-200 bg-white px-4 py-3 text-sm text-[#172554] outline-none focus:border-[#155EEF]"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#155EEF] px-6 py-3 text-sm font-bold text-white hover:bg-[#102A56] disabled:opacity-60 transition"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {loading ? "Crafting Meal..." : "Build AI Meal"}
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {activeMode.presets.map((mood) => (
            <button
              key={mood}
              type="button"
              onClick={() => {
                setPrompt(mood);
                void runPlanner(mood, mode);
              }}
              className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#155EEF] hover:bg-[#155EEF] hover:text-white transition"
            >
              {mood}
            </button>
          ))}
        </div>

        {/* AI Response + Single-Restaurant Curated Combo */}
        {(combo || items.length > 0 || reply) && !loading && (
          <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
            {combo && (
              <div className="lg:col-span-5 rounded-2xl border border-emerald-200 bg-white p-5 shadow-md flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-extrabold text-[#16A34A]">
                      CURATED AI MEAL COMBO
                    </span>
                    {combo.qualifiesFreeDelivery && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#16A34A]">
                        <Truck className="h-3.5 w-3.5" />
                        FREE Delivery
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-base font-extrabold text-[#102A56]">
                    {combo.restaurantName}
                  </h3>
                  <p className="text-xs text-slate-500">{combo.reason}</p>

                  <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                    {combo.items.map((it) => {
                      const qty = combo.itemQuantities?.[it.id] ?? 1;
                      return (
                        <div
                          key={it.id}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <DietaryBadge type={it.dietaryType} />
                            <span className="font-semibold text-[#172554] truncate">
                              {qty > 1 ? `${qty} × ` : ""}
                              {it.name}
                            </span>
                          </div>
                          <span className="font-bold text-[#102A56] shrink-0">
                            {formatPaise(it.sellingPricePaise * qty)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3 space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span>Combo Subtotal</span>
                    <span className="font-bold text-[#102A56]">
                      {formatPaise(combo.totalSellingPaise)}
                    </span>
                  </div>
                  {combo.couponCode && (combo.couponSavingsPaise ?? 0) > 0 && (
                    <div className="flex items-center justify-between text-xs font-bold text-[#16A34A]">
                      <span className="inline-flex items-center gap-1">
                        <TicketPercent className="h-3.5 w-3.5" />
                        Best Coupon ({combo.couponCode})
                      </span>
                      <span>-{formatPaise(combo.couponSavingsPaise ?? 0)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-sm font-extrabold text-[#102A56]">
                    <span>Est. Total Payable</span>
                    <span>
                      {formatPaise(
                        combo.estimatedPayablePaise ?? combo.totalSellingPaise
                      )}
                    </span>
                  </div>

                  {confirmingCombo ? (
                    <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-2.5">
                      <span className="text-xs font-bold text-emerald-900">
                        Confirm &amp; go to checkout?
                      </span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmingCombo(false)}
                          className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 border border-slate-200"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleConfirmComboCheckout}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#16A34A] px-3 py-1 text-xs font-bold text-white"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Yes, Checkout
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmingCombo(true)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] py-2.5 text-xs font-extrabold text-white hover:bg-emerald-700 transition"
                    >
                      Order This AI Combo
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            )}

            <div
              className={
                combo ? "lg:col-span-7 space-y-3" : "lg:col-span-12 space-y-3"
              }
            >
              {reply && (
                <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs text-[#172554] whitespace-pre-line leading-relaxed">
                  {reply}
                </div>
              )}
              {restaurants.length > 0 && (
                <div className="space-y-1.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-[#102A56]">
                    <Store className="h-3.5 w-3.5 text-[#155EEF]" />
                    Recommended Hotels
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {restaurants.map((rest) => (
                      <Link
                        key={rest.id}
                        href={`/restaurants/${rest.id}`}
                        className="rounded-xl border border-blue-200 bg-white p-2.5 hover:border-[#155EEF]"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="truncate text-xs font-extrabold text-[#102A56]">
                            {rest.name}
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#16A34A] shrink-0">
                            <Star className="h-3 w-3 fill-[#16A34A]" />
                            {rest.rating.toFixed(1)}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-[10px] text-slate-500">
                          {rest.city} • {rest.deliveryTimeMins} mins
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {items.map((item) => {
                  const reasons = matchReasons[item.id] ?? [];
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="h-12 w-12 rounded-xl object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <DietaryBadge type={item.dietaryType} />
                              <Link
                                href={`/food/${item.id}`}
                                className="text-xs font-bold text-[#102A56] hover:text-[#155EEF] truncate"
                              >
                                {item.name}
                              </Link>
                            </div>
                            <p className="text-[11px] text-slate-500 truncate">
                              {item.restaurantName} •{" "}
                              <strong className="text-[#102A56]">
                                {formatPaise(item.sellingPricePaise)}
                              </strong>
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => addToCart(item, 1)}
                          className="shrink-0 rounded-xl bg-[#EFF6FF] px-3 py-1.5 text-xs font-bold text-[#155EEF] hover:bg-[#155EEF] hover:text-white transition"
                        >
                          + Add
                        </button>
                      </div>
                      {reasons.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {reasons.map((r) => (
                            <span
                              key={r}
                              className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold text-[#155EEF]"
                            >
                              {r}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
