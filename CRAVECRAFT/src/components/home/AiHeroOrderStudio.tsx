"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Loader2,
  Mic,
  MicOff,
  Search,
  SlidersHorizontal,
  Sparkles,
  Store,
  TicketPercent,
  Truck,
} from "lucide-react";
import type { FoodItem, Restaurant } from "@/types/domain";
import type { SuggestedMealCombo } from "@/lib/ai/crave-ai";
import { useApp } from "@/context/AppContext";
import { LocationSelector } from "@/components/location/LocationSelector";
import { resolveLocationCity } from "@/lib/data/dish-matching";
import { formatPaise } from "@/lib/pricing/calculator";
import { DietaryBadge } from "@/components/common/Badges";

const HERO_AI_CHIPS = [
  { label: "Meal Under ₹99", prompt: "Full tasty meal under ₹99" },
  { label: "Party for 4", prompt: "Build a dinner feast for 4 guests" },
  { label: "High-Protein Veg", prompt: "Healthy high protein vegetarian bowl" },
  { label: "Spicy Biryani + Drink", prompt: "Spicy biryani and drink under ₹250" },
  { label: "Quick Breakfast", prompt: "South Indian breakfast tiffin under ₹100" },
];

type SpeechRecognitionCtor = new () => {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export function AiHeroOrderStudio({
  initialCombo,
}: {
  initialCombo: SuggestedMealCombo | null;
}) {
  const router = useRouter();
  const {
    locationArea,
    liveLocation,
    tasteProfile,
    hasTasteProfile,
    setTasteModalOpen,
    cartContextPayload,
    replaceCartWithEntries,
    applyAiCoupon,
    notify,
  } = useApp();

  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [combo, setCombo] = useState<SuggestedMealCombo | null>(initialCombo);
  const [aiNote, setAiNote] = useState<string>(
    "Live AI-curated single-kitchen draft from verified menu prices."
  );
  const [matchedHotels, setMatchedHotels] = useState<Restaurant[]>([]);
  const [matchedItems, setMatchedItems] = useState<FoodItem[]>([]);
  const [confirmingOrder, setConfirmingOrder] = useState(false);
  const recognitionRef = useRef<InstanceType<SpeechRecognitionCtor> | null>(null);

  const activeCity = resolveLocationCity(locationArea, liveLocation?.city);

  // Auto-refresh hero AI draft when user updates Taste Profile or location
  useEffect(() => {
    if (!hasTasteProfile && !activeCity) return;
    const controller = new AbortController();
    const autoParts: string[] = [];
    if (activeCity) autoParts.push(`in ${activeCity}`);
    if (tasteProfile.dietary === "veg") autoParts.push("veg");
    if (tasteProfile.dietary === "non_veg") autoParts.push("non-veg");
    if (tasteProfile.spiceLevel) autoParts.push(`${tasteProfile.spiceLevel} spice`);
    if (tasteProfile.maxBudgetRupees)
      autoParts.push(`under ₹${tasteProfile.maxBudgetRupees}`);
    const message =
      autoParts.length > 0
        ? `Best meal ${autoParts.join(" ")}`
        : "Best rated meal";

    fetch("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        message,
        tasteProfile,
        cartContext: cartContextPayload,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        if (data.suggestedCombo) {
          setCombo(data.suggestedCombo);
          setMatchedHotels(data.recommendedRestaurants ?? []);
          setMatchedItems(data.recommendedItems ?? []);
          setAiNote(
            data.suggestedCombo.reason ||
              "Personalized from your AI Taste Profile & location."
          );
        }
      })
      .catch(() => {});

    return () => controller.abort();
    // Only re-craft when tasteProfile or activeCity changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCity, tasteProfile]);

  const runHeroAi = async (text: string) => {
    const q = text.trim();
    if (!q || loading) return;
    if (q.length < 2) {
      notify("Please enter at least 2 characters for CraveAI.", "info");
      return;
    }
    setLoading(true);
    setConfirmingOrder(false);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: q,
          requirements: activeCity ? { city: activeCity.toLowerCase() } : undefined,
          tasteProfile,
          cartContext: cartContextPayload,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Could not process AI request.", "error");
        return;
      }
      if (data.suggestedCombo) {
        setCombo(data.suggestedCombo);
        setAiNote(data.suggestedCombo.reason || "Crafted by CraveAI.");
      } else {
        setAiNote(
          data.reply || "Updated live recommendations based on your request."
        );
      }
      setMatchedHotels(data.recommendedRestaurants ?? []);
      setMatchedItems(data.recommendedItems ?? []);
    } catch {
      notify("CraveAI is temporarily busy. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const toggleVoice = () => {
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) {
      notify("Voice ordering is not supported in this browser.", "info");
      return;
    }
    const recognition = new Ctor();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (ev) => {
      const transcript = ev.results[0]?.[0]?.transcript;
      if (transcript) {
        setPrompt(transcript);
        void runHeroAi(transcript);
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const confirmOrderCombo = (goCheckout: boolean) => {
    if (!combo || combo.items.length === 0) return;
    const entries = combo.items.map((foodItem) => ({
      foodItem,
      quantity: combo.itemQuantities?.[foodItem.id] ?? 1,
    }));
    replaceCartWithEntries(entries);
    if (combo.couponCode) {
      applyAiCoupon(combo.couponCode);
    }
    setConfirmingOrder(false);
    if (goCheckout) {
      router.push(
        combo.couponCode
          ? `/checkout?coupon=${encodeURIComponent(combo.couponCode)}`
          : "/checkout"
      );
    }
  };

  const profileTags = [
    tasteProfile.dietary
      ? tasteProfile.dietary === "veg"
        ? "Pure Veg"
        : tasteProfile.dietary === "non_veg"
        ? "Non-Veg"
        : "Egg"
      : null,
    tasteProfile.spiceLevel ? `${tasteProfile.spiceLevel} spice` : null,
    tasteProfile.maxBudgetRupees ? `≤ ₹${tasteProfile.maxBudgetRupees}` : null,
    tasteProfile.healthyOnly ? "Healthy" : null,
    ...(tasteProfile.avoidIngredients ?? []).map((a) => `No ${a}`),
  ].filter((x): x is string => Boolean(x));

  return (
    <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
      {/* Left: AI Ordering Prompt & Voice Console */}
      <div className="lg:col-span-7 space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold text-blue-100 backdrop-blur-xs">
            <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
            AI-FIRST FOOD ORDERING • CRAVECRAFT
          </span>
          <button
            type="button"
            onClick={() => setTasteModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/40 bg-emerald-500/20 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-500/35 transition"
          >
            <SlidersHorizontal className="h-3 w-3 text-emerald-300" />
            {profileTags.length > 0
              ? `AI Profile: ${profileTags.slice(0, 3).join(" • ")}`
              : "Set AI Taste Profile"}
          </button>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl leading-tight">
          Order Any Meal Just By{" "}
          <span className="text-blue-200">Asking CraveAI.</span>
        </h1>

        <p className="max-w-2xl text-base text-blue-100 sm:text-lg">
          Describe your craving, budget, spice level, or guest count — or speak
          naturally. CraveAI builds a verified single-kitchen order with{" "}
          <strong className="text-white">FREE delivery on ₹99+</strong> and best
          coupon savings.
        </p>

        {/* AI Command Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runHeroAi(prompt);
          }}
          className="flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl sm:flex-row sm:items-center"
        >
          <div className="flex items-center border-b border-slate-100 px-3 py-1.5 sm:border-b-0 sm:border-r sm:w-52">
            <LocationSelector variant="hero" />
          </div>

          <div className="flex flex-1 items-center gap-2 px-3 py-1">
            <Bot className="h-4 w-4 text-[#155EEF] shrink-0" />
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder='Ask AI: "Spicy veg biryani & lassi under ₹250"...'
              className="w-full bg-transparent py-1.5 text-sm text-[#172554] placeholder:text-slate-400 outline-none"
            />
            <button
              type="button"
              onClick={toggleVoice}
              title={listening ? "Stop voice ordering" : "Order by voice"}
              className={`rounded-xl p-2 transition shrink-0 ${
                listening
                  ? "bg-red-100 text-red-600 animate-pulse"
                  : "bg-[#F8FAFC] text-[#102A56] hover:bg-blue-50"
              }`}
            >
              {listening ? (
                <MicOff className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#155EEF] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#102A56] disabled:opacity-60 transition shrink-0"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {loading ? "Crafting..." : "Craft AI Order"}
          </button>
        </form>

        {/* Instant Mood / Craving Chips */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-blue-100">1-Tap AI Orders:</span>
          {HERO_AI_CHIPS.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => {
                setPrompt(chip.prompt);
                void runHeroAi(chip.prompt);
              }}
              className="rounded-full bg-white/15 px-3 py-1.5 font-semibold text-white hover:bg-white/25 transition"
            >
              {chip.label}
            </button>
          ))}
          <Link
            href={
              prompt.trim()
                ? `/search?q=${encodeURIComponent(prompt.trim())}`
                : "/search"
            }
            className="inline-flex items-center gap-1 rounded-full border border-white/25 px-3 py-1.5 font-semibold text-blue-100 hover:bg-white/15 transition"
          >
            <Search className="h-3 w-3" />
            Catalog Search
          </Link>
        </div>
      </div>

      {/* Right: Live Interactive AI Order Draft Card */}
      <div className="lg:col-span-5">
        <div className="rounded-3xl bg-white p-5 text-[#172554] shadow-2xl space-y-4">
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <p className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-[#155EEF]">
                <Sparkles className="h-3.5 w-3.5" />
                Live CraveAI Order Draft
              </p>
              <p className="mt-0.5 text-base font-extrabold text-[#102A56]">
                {combo ? combo.restaurantName : "Smart Single-Kitchen Draft"}
              </p>
              <p className="text-[11px] text-slate-500">{aiNote}</p>
            </div>
            <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-[#16A34A]">
              {loading ? "Updating..." : "Live Verified"}
            </span>
          </div>

          {combo && combo.items.length > 0 ? (
            <>
              <div className="space-y-2.5">
                {combo.items.map((item) => {
                  const qty = combo.itemQuantities?.[item.id] ?? 1;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 text-sm"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <DietaryBadge type={item.dietaryType} />
                        <Link
                          href={`/food/${item.id}`}
                          className="truncate font-semibold text-[#102A56] hover:text-[#155EEF]"
                        >
                          {qty > 1 ? `${qty} × ` : ""}
                          {item.name}
                        </Link>
                      </div>
                      <span className="shrink-0 font-bold text-[#102A56]">
                        {formatPaise(item.sellingPricePaise * qty)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-1.5 border-t border-slate-100 pt-3 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Food Subtotal</span>
                  <span className="font-bold text-[#102A56]">
                    {formatPaise(combo.totalSellingPaise)}
                  </span>
                </div>
                {combo.couponCode && (combo.couponSavingsPaise ?? 0) > 0 && (
                  <div className="flex justify-between text-[#16A34A] font-bold">
                    <span className="inline-flex items-center gap-1">
                      <TicketPercent className="h-3.5 w-3.5" />
                      AI Auto-Coupon ({combo.couponCode})
                    </span>
                    <span>-{formatPaise(combo.couponSavingsPaise ?? 0)}</span>
                  </div>
                )}
                <div className="flex justify-between text-emerald-700">
                  <span className="inline-flex items-center gap-1">
                    <Truck className="h-3.5 w-3.5" />
                    Delivery Fee (₹99+ Free)
                  </span>
                  <span className="font-bold">
                    {combo.qualifiesFreeDelivery ? "₹0 FREE" : "₹29"}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-[#102A56]">
                  <span>Est. Payable (incl. ₹2 fee &amp; GST)</span>
                  <span>
                    {formatPaise(
                      combo.estimatedPayablePaise ?? combo.totalSellingPaise
                    )}
                  </span>
                </div>
              </div>

              {confirmingOrder ? (
                <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-3 space-y-2">
                  <p className="text-xs font-bold text-emerald-900">
                    Load this AI-crafted order into your cart?
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => confirmOrderCombo(true)}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-[#16A34A] px-3 py-2 text-xs font-extrabold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Confirm &amp; Checkout
                    </button>
                    <button
                      type="button"
                      onClick={() => confirmOrderCombo(false)}
                      className="rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs font-bold text-[#102A56] hover:bg-emerald-100"
                    >
                      Add to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingOrder(false)}
                      className="rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-600 hover:bg-white"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmingOrder(true)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#16A34A] py-2.5 text-xs font-extrabold text-white hover:bg-emerald-700 transition"
                  >
                    Order This AI Meal
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <Link
                    href="/ai"
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-blue-200 bg-[#EFF6FF] px-3.5 py-2.5 text-xs font-bold text-[#155EEF] hover:bg-blue-100 transition"
                  >
                    <Bot className="h-4 w-4" />
                    AI Studio
                  </Link>
                </div>
              )}

              {matchedHotels.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5 text-[11px]">
                  <span className="inline-flex items-center gap-1 font-bold text-slate-500">
                    <Store className="h-3 w-3 text-[#155EEF]" />
                    Also matched:
                  </span>
                  {matchedHotels.slice(0, 2).map((h) => (
                    <Link
                      key={h.id}
                      href={`/restaurants/${h.id}`}
                      className="rounded-full bg-[#F8FAFC] border border-slate-200 px-2 py-0.5 font-semibold text-[#102A56] hover:border-[#155EEF]"
                    >
                      {h.name} ({h.deliveryTimeMins}m)
                    </Link>
                  ))}
                  {matchedItems.length > 2 && (
                    <Link
                      href="/ai"
                      className="font-bold text-[#155EEF] hover:underline"
                    >
                      +{matchedItems.length - 2} more in AI Studio
                    </Link>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="py-6 text-center space-y-3">
              <p className="text-xs text-slate-500">
                Type any food requirement on the left to generate a live
                single-kitchen AI meal draft.
              </p>
              <Link
                href="/ai"
                className="inline-flex items-center gap-2 rounded-xl bg-[#155EEF] px-4 py-2.5 text-xs font-bold text-white"
              >
                <Sparkles className="h-4 w-4" />
                Open CraveAI Studio
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
