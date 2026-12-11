"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ClipboardList,
  Clock,
  HeartPulse,
  MapPin,
  Mic,
  MicOff,
  PartyPopper,
  RotateCcw,
  Send,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  Store,
  TicketPercent,
  Truck,
  Wallet,
  X,
} from "lucide-react";
import type { FoodItem, Restaurant } from "@/types/domain";
import type {
  AiOrderingMode,
  BestCouponSuggestion,
  CustomerRequirements,
  SuggestedMealCombo,
  SuggestedOrderAction,
} from "@/lib/ai/crave-ai";
import { useApp } from "@/context/AppContext";
import { formatPaise } from "@/lib/pricing/calculator";
import { DietaryBadge } from "@/components/common/Badges";

interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  items?: FoodItem[];
  restaurants?: Restaurant[];
  combo?: SuggestedMealCombo | null;
  action?: SuggestedOrderAction | null;
  bestCoupon?: BestCouponSuggestion | null;
  matchReasons?: Record<string, string[]>;
  followUpQuestions?: string[];
  notedRequirements?: CustomerRequirements;
  usedOpenAI?: boolean;
}

const MODE_TABS: Array<{
  id: AiOrderingMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "concierge", label: "Smart Order", icon: Sparkles },
  { id: "party", label: "Group / Party", icon: PartyPopper },
  { id: "healthy", label: "Healthy & Fit", icon: HeartPulse },
  { id: "budget", label: "Budget Deals", icon: Wallet },
];

const SAMPLE_PROMPTS = [
  "I am in Hyderabad, dinner for 2 veg under ₹250",
  "Kadapa spicy chicken biryani under ₹200",
  "Vijayawada breakfast tiffin under ₹100",
  "Build a biryani feast for 4 guests",
  "Recommend healthy millet food",
  "I want samosa and mango lassi under ₹100",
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

export default function CraveAIPage() {
  const router = useRouter();
  const {
    addToCart,
    replaceCartWithEntries,
    applyAiCoupon,
    cartCount,
    cartRestaurantName,
    cartPricing,
    cartContextPayload,
    tasteProfile,
    hasTasteProfile,
    setTasteModalOpen,
    notify,
  } = useApp();

  const [mode, setMode] = useState<AiOrderingMode>("concierge");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [requirements, setRequirements] = useState<CustomerRequirements>({});
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [confirmItemId, setConfirmItemId] = useState<string | null>(null);
  const [confirmComboTurnId, setConfirmComboTurnId] = useState<string | null>(
    null
  );
  const [confirmActionTurnId, setConfirmActionTurnId] = useState<string | null>(
    null
  );
  const recognitionRef = useRef<InstanceType<SpeechRecognitionCtor> | null>(
    null
  );
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! I am CraveAI, your full-stack AI food ordering concierge. Tell me your city, budget, dietary preference, spice level, or guest count — or ask me to add items, unlock ₹0 delivery, apply the best coupon, and prepare your checkout!",
      followUpQuestions: [
        "I am in Hyderabad looking for veg dinner under ₹200",
        "Spicy biryani for 2 in Kadapa",
        "Build a party dinner for 4 guests",
      ],
    },
  ]);

  const sendMessage = async (
    text: string,
    overrideRequirements?: CustomerRequirements,
    resetRequirements = false,
    overrideMode?: AiOrderingMode
  ) => {
    const q = text.trim();
    if (!q || loading) return;

    const reqSnapshot = overrideRequirements ?? requirements;
    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: "user",
      content: q,
    };
    setTurns((prev) => [...prev, userTurn]);
    setInput("");
    setLoading(true);
    setConfirmItemId(null);
    setConfirmComboTurnId(null);
    setConfirmActionTurnId(null);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: q,
          conversationId,
          requirements: reqSnapshot,
          tasteProfile,
          cartContext: cartContextPayload,
          mode: overrideMode ?? mode,
          resetRequirements,
        }),
      });
      const data = await res.json();
      if (data.conversationId) setConversationId(data.conversationId);
      if (data.notedRequirements) {
        setRequirements(data.notedRequirements);
      }

      setTurns((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content:
            data.reply ||
            data.error ||
            "Sorry, I could not process that request.",
          items: data.recommendedItems ?? [],
          restaurants: data.recommendedRestaurants ?? [],
          combo: data.suggestedCombo ?? null,
          action: data.suggestedAction ?? null,
          bestCoupon: data.bestCoupon ?? null,
          matchReasons: data.itemMatchReasons ?? {},
          followUpQuestions: data.followUpQuestions ?? [],
          notedRequirements: data.notedRequirements,
          usedOpenAI: data.usedOpenAI,
        },
      ]);
    } catch {
      setTurns((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content: "Network error reaching CraveAI. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const executeSuggestedAction = (action: SuggestedOrderAction) => {
    if (action.type === "add_items" || action.type === "optimize_free_delivery") {
      for (const entry of action.items) {
        addToCart(entry.item, entry.quantity);
      }
      if (action.couponCode) {
        applyAiCoupon(action.couponCode);
      }
    } else if (action.type === "apply_coupon") {
      if (action.couponCode) {
        applyAiCoupon(action.couponCode);
      }
    } else if (action.type === "build_combo" || action.type === "checkout_ready") {
      if (action.items.length > 0) {
        replaceCartWithEntries(
          action.items.map((e) => ({
            foodItem: e.item,
            quantity: e.quantity,
          }))
        );
      }
      if (action.couponCode) {
        applyAiCoupon(action.couponCode);
      }
      if (action.autoProceedToCheckout) {
        router.push(
          action.couponCode
            ? `/checkout?coupon=${encodeURIComponent(action.couponCode)}`
            : "/checkout"
        );
      }
    }
    setConfirmActionTurnId(null);
  };

  const toggleVoiceInput = () => {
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
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const removeRequirementKey = (key: keyof CustomerRequirements) => {
    const next = { ...requirements };
    delete next[key];
    setRequirements(next);
  };

  const clearAllRequirements = () => {
    setRequirements({});
  };

  const hasNotedRequirements =
    Boolean(requirements.city) ||
    Boolean(requirements.dietary) ||
    Boolean(requirements.maxBudgetRupees) ||
    Boolean(requirements.spiceLevel) ||
    Boolean(requirements.guestCount) ||
    Boolean(requirements.mealType) ||
    Boolean(requirements.healthyOnly) ||
    Boolean(requirements.cravings?.length) ||
    Boolean(requirements.avoidIngredients?.length) ||
    Boolean(requirements.specialNotes?.length);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-5">
      <div className="cc-gradient-hero rounded-3xl p-6 sm:p-8 text-white flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
              <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
              CraveAI Ordering Studio
            </span>
            <button
              type="button"
              onClick={() => setTasteModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/40 bg-emerald-500/20 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-500/35"
            >
              <SlidersHorizontal className="h-3 w-3 text-emerald-300" />
              {hasTasteProfile ? "AI Taste Profile Active" : "Set AI Taste Profile"}
            </button>
          </div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">
            Ask CraveAI. Review Draft. Order in 1 Tap.
          </h1>
          <p className="text-xs sm:text-sm text-blue-100 max-w-2xl">
            Remembers your city, budget, dietary, allergens, spice &amp; guest
            count across turns. Builds single-kitchen carts, finds the highest
            coupon savings, and unlocks ₹0 delivery at ₹99+.
          </p>
        </div>

        <div className="rounded-2xl bg-white/10 px-4 py-3 text-xs space-y-1 backdrop-blur-xs shrink-0">
          <p className="flex items-center gap-1.5 font-bold">
            <ShieldCheck className="h-4 w-4 text-emerald-300" />
            AI Safety Guardrails
          </p>
          <p className="text-blue-100">
            • 100% grounded in live restaurant menus
            <br />• Never adds or charges without your Confirm click
          </p>
        </div>
      </div>

      {/* Mode Switcher + Active Cart Bar */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {MODE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-2.5 text-xs font-extrabold transition ${
                  active
                    ? "border-[#155EEF] bg-[#155EEF] text-white shadow-xs"
                    : "border-slate-200 bg-white text-[#102A56] hover:border-[#155EEF]"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    active ? "text-emerald-300" : "text-[#155EEF]"
                  }`}
                />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-5 flex items-center justify-between gap-2 rounded-2xl border border-blue-200 bg-[#EFF6FF] px-4 py-2.5">
          {cartCount > 0 ? (
            <>
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#102A56] truncate">
                  <ShoppingBag className="h-3.5 w-3.5 text-[#155EEF] shrink-0" />
                  Cart: {cartCount} item{cartCount > 1 ? "s" : ""} (
                  {formatPaise(cartPricing.foodSubtotalPaise)})
                </p>
                <p className="text-[11px] text-slate-600 truncate">
                  {cartRestaurantName || "Active Kitchen"}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    void sendMessage("Optimize my cart for FREE delivery and best coupon")
                  }
                  className="rounded-xl bg-[#155EEF] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#102A56]"
                >
                  Optimize Cart
                </button>
                <Link
                  href="/checkout"
                  className="rounded-xl bg-[#16A34A] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
                >
                  Checkout
                </Link>
              </div>
            </>
          ) : (
            <div className="flex w-full items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-600">
                Cart empty — ask CraveAI to build a single-kitchen order!
              </span>
              <button
                type="button"
                onClick={() => setTasteModalOpen(true)}
                className="shrink-0 font-bold text-[#155EEF] hover:underline"
              >
                Tune Profile
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Live Noted Requirements Board */}
      <div className="cc-card p-4 bg-white border border-blue-200 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#102A56]">
            <ClipboardList className="h-4 w-4 text-[#155EEF]" />
            <span>Noted Customer Requirements</span>
          </div>
          {hasNotedRequirements && (
            <button
              type="button"
              onClick={clearAllRequirements}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-3 w-3" />
              Clear All
            </button>
          )}
        </div>

        {hasNotedRequirements ? (
          <div className="flex flex-wrap gap-2">
            {requirements.city && (
              <RequirementPill
                label={`City: ${requirements.city}`}
                onRemove={() => removeRequirementKey("city")}
              />
            )}
            {requirements.dietary && (
              <RequirementPill
                label={`Diet: ${
                  requirements.dietary === "veg"
                    ? "Vegetarian"
                    : requirements.dietary === "non_veg"
                    ? "Non-Veg"
                    : "Egg"
                }`}
                onRemove={() => removeRequirementKey("dietary")}
              />
            )}
            {requirements.maxBudgetRupees && (
              <RequirementPill
                label={`Budget: ≤ ₹${requirements.maxBudgetRupees}`}
                onRemove={() => removeRequirementKey("maxBudgetRupees")}
              />
            )}
            {requirements.spiceLevel && (
              <RequirementPill
                label={`Spice: ${requirements.spiceLevel}`}
                onRemove={() => removeRequirementKey("spiceLevel")}
              />
            )}
            {requirements.guestCount && (
              <RequirementPill
                label={`Guests: ${requirements.guestCount}`}
                onRemove={() => removeRequirementKey("guestCount")}
              />
            )}
            {requirements.mealType && (
              <RequirementPill
                label={`Meal: ${requirements.mealType}`}
                onRemove={() => removeRequirementKey("mealType")}
              />
            )}
            {requirements.healthyOnly && (
              <RequirementPill
                label="Healthy / Light"
                onRemove={() => removeRequirementKey("healthyOnly")}
              />
            )}
            {requirements.cravings && requirements.cravings.length > 0 && (
              <RequirementPill
                label={`Cravings: ${requirements.cravings.join(", ")}`}
                onRemove={() => removeRequirementKey("cravings")}
              />
            )}
            {requirements.avoidIngredients &&
              requirements.avoidIngredients.length > 0 && (
                <RequirementPill
                  label={`Avoid: ${requirements.avoidIngredients.join(", ")}`}
                  onRemove={() => removeRequirementKey("avoidIngredients")}
                />
              )}
            {requirements.specialNotes &&
              requirements.specialNotes.length > 0 && (
                <RequirementPill
                  label={`Notes: ${requirements.specialNotes.join(", ")}`}
                  onRemove={() => removeRequirementKey("specialNotes")}
                />
              )}
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            No requirements noted yet — tell CraveAI your city, budget, spice
            level, allergens, or cravings below and it will remember them across
            turns.
          </p>
        )}
      </div>

      {/* Sample Prompts */}
      <div className="flex flex-wrap gap-2">
        {SAMPLE_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => void sendMessage(prompt)}
            className="rounded-full border border-blue-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#155EEF] hover:bg-[#EFF6FF] transition"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Stream */}
      <div className="cc-card flex flex-col overflow-hidden">
        <div className="max-h-[600px] min-h-[360px] overflow-y-auto p-5 space-y-5 bg-[#F8FAFC]">
          {turns.map((turn) => (
            <div
              key={turn.id}
              className={`flex ${
                turn.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-3xl rounded-2xl p-4 ${
                  turn.role === "user"
                    ? "bg-[#155EEF] text-white"
                    : "bg-white border border-slate-200 text-[#172554]"
                }`}
              >
                <div className="flex items-center gap-2 mb-1.5 text-[11px] font-bold opacity-80">
                  {turn.role === "assistant" && (
                    <>
                      <Bot className="h-3.5 w-3.5 text-[#155EEF]" />
                      <span>
                        CraveAI{" "}
                        {turn.usedOpenAI === false &&
                          "(Live Menu Concierge)"}
                      </span>
                    </>
                  )}
                  {turn.role === "user" && <span>You</span>}
                </div>

                <p className="text-sm whitespace-pre-line leading-relaxed">
                  {turn.content}
                </p>

                {/* Agentic Order Action Card */}
                {turn.action &&
                  (turn.action.type === "optimize_free_delivery" ||
                    turn.action.type === "apply_coupon" ||
                    turn.action.type === "add_items" ||
                    turn.action.type === "checkout_ready") && (
                    <div className="mt-4 rounded-xl border border-blue-200 bg-[#EFF6FF] p-3.5 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="rounded-full bg-[#155EEF] px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                            AI CART ACTION READY
                          </span>
                          <p className="mt-1 text-xs font-extrabold text-[#102A56]">
                            {turn.action.title}
                          </p>
                          <p className="text-[11px] text-slate-600">
                            {turn.action.description}
                          </p>
                        </div>
                        {turn.action.couponCode && (
                          <span className="shrink-0 rounded-lg bg-emerald-100 px-2 py-1 text-[10px] font-extrabold text-[#16A34A]">
                            {turn.action.couponCode}
                          </span>
                        )}
                      </div>

                      {confirmActionTurnId === turn.id ? (
                        <div className="flex items-center justify-between gap-2 rounded-lg bg-white border border-blue-200 px-3 py-2">
                          <span className="text-xs font-bold text-[#102A56]">
                            Apply this AI action now?
                          </span>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => setConfirmActionTurnId(null)}
                              className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                turn.action && executeSuggestedAction(turn.action)
                              }
                              className="inline-flex items-center gap-1 rounded-md bg-[#16A34A] px-3 py-1 text-xs font-bold text-white"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Confirm Action
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmActionTurnId(turn.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#102A56]"
                        >
                          Confirm &amp; Execute AI Action
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  )}

                {/* Recommended Hotels / Partner Kitchens */}
                {turn.restaurants && turn.restaurants.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-[#102A56]">
                      <Store className="h-3.5 w-3.5 text-[#155EEF]" />
                      Matching Hotels &amp; Kitchens
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {turn.restaurants.map((rest) => (
                        <Link
                          key={rest.id}
                          href={`/restaurants/${rest.id}`}
                          className="rounded-xl border border-blue-100 bg-[#F8FAFC] p-3 hover:border-[#155EEF] transition"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-extrabold text-[#102A56] truncate">
                              {rest.name}
                            </span>
                            <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#16A34A] shrink-0">
                              <Star className="h-3 w-3 fill-[#16A34A]" />
                              {rest.rating.toFixed(1)}
                            </span>
                          </div>
                          <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-600 truncate">
                            <MapPin className="h-3 w-3 text-[#155EEF] shrink-0" />
                            {rest.city} •{" "}
                            <Clock className="h-3 w-3 text-slate-400 shrink-0" />
                            {rest.deliveryTimeMins}m
                          </p>
                          <p className="mt-0.5 text-[10px] text-slate-500 truncate">
                            {rest.cuisines.join(", ")}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Grounded Single-Restaurant Combo Checkout Card */}
                {turn.combo && turn.combo.items.length > 0 && (
                  <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-[#16A34A]">
                          CURATED SINGLE-KITCHEN COMBO
                        </span>
                        <h3 className="mt-1 text-sm font-extrabold text-[#102A56]">
                          {turn.combo.restaurantName}
                        </h3>
                        <p className="text-[11px] text-slate-600">
                          {turn.combo.reason}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-extrabold text-[#102A56]">
                          {formatPaise(turn.combo.totalSellingPaise)}
                        </p>
                        {turn.combo.qualifiesFreeDelivery && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#16A34A]">
                            <Truck className="h-3 w-3" />
                            FREE Delivery
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5 border-t border-emerald-200/70 pt-2">
                      {turn.combo.items.map((comboItem) => {
                        const qty =
                          turn.combo?.itemQuantities?.[comboItem.id] ?? 1;
                        return (
                          <div
                            key={comboItem.id}
                            className="flex items-center justify-between text-xs"
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <DietaryBadge type={comboItem.dietaryType} />
                              <span className="truncate font-semibold text-[#172554]">
                                {qty > 1 ? `${qty} × ` : ""}
                                {comboItem.name}
                              </span>
                            </div>
                            <span className="font-bold text-[#102A56] shrink-0">
                              {formatPaise(comboItem.sellingPricePaise * qty)}
                            </span>
                          </div>
                        );
                      })}
                      {turn.combo.couponCode &&
                        (turn.combo.couponSavingsPaise ?? 0) > 0 && (
                          <div className="flex items-center justify-between text-xs font-bold text-[#16A34A] pt-1 border-t border-emerald-200/50">
                            <span className="inline-flex items-center gap-1">
                              <TicketPercent className="h-3.5 w-3.5" />
                              Auto-Coupon {turn.combo.couponCode}
                            </span>
                            <span>
                              -{formatPaise(turn.combo.couponSavingsPaise ?? 0)}
                            </span>
                          </div>
                        )}
                    </div>

                    {confirmComboTurnId === turn.id ? (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white border border-emerald-300 px-3 py-2">
                        <span className="text-xs font-bold text-emerald-900">
                          Confirm adding combo &amp; proceed to checkout?
                        </span>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => setConfirmComboTurnId(null)}
                            className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const selectedCombo = turn.combo;
                              if (!selectedCombo) return;
                              replaceCartWithEntries(
                                selectedCombo.items.map((foodItem) => ({
                                  foodItem,
                                  quantity:
                                    selectedCombo.itemQuantities?.[
                                      foodItem.id
                                    ] ?? 1,
                                }))
                              );
                              if (selectedCombo.couponCode) {
                                applyAiCoupon(selectedCombo.couponCode);
                              }
                              setConfirmComboTurnId(null);
                              router.push(
                                selectedCombo.couponCode
                                  ? `/checkout?coupon=${encodeURIComponent(
                                      selectedCombo.couponCode
                                    )}`
                                  : "/checkout"
                              );
                            }}
                            className="inline-flex items-center gap-1 rounded-md bg-[#16A34A] px-3 py-1 text-xs font-bold text-white"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Confirm &amp; Checkout Combo
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmComboTurnId(turn.id)}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#16A34A] py-2 text-xs font-extrabold text-white hover:bg-emerald-700 transition"
                      >
                        Confirm &amp; Checkout Combo
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                )}

                {/* Grounded Food Item Cards */}
                {turn.items && turn.items.length > 0 && (
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {turn.items.map((item) => {
                      const reasons = turn.matchReasons?.[item.id] ?? [];
                      return (
                        <div
                          key={item.id}
                          className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 flex flex-col justify-between gap-2"
                        >
                          <div className="flex gap-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              className="h-14 w-14 rounded-lg object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <DietaryBadge type={item.dietaryType} />
                                <Link
                                  href={`/food/${item.id}`}
                                  className="text-xs font-extrabold text-[#102A56] hover:text-[#155EEF] truncate"
                                >
                                  {item.name}
                                </Link>
                              </div>
                              <p className="text-[11px] text-slate-500 truncate">
                                {item.restaurantName}
                              </p>
                              <div className="mt-1 flex items-center gap-2 text-xs">
                                <span className="font-extrabold text-[#102A56]">
                                  {formatPaise(item.sellingPricePaise)}
                                </span>
                                {item.originalPricePaise >
                                  item.sellingPricePaise && (
                                  <span className="line-through text-slate-400 text-[11px]">
                                    {formatPaise(item.originalPricePaise)}
                                  </span>
                                )}
                                <span className="text-[#16A34A] font-bold text-[11px]">
                                  ★ {item.rating.toFixed(1)}
                                </span>
                              </div>
                            </div>
                          </div>

                          {reasons.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {reasons.map((r) => (
                                <span
                                  key={r}
                                  className="rounded-full bg-white border border-blue-100 px-2 py-0.5 text-[10px] font-bold text-[#155EEF]"
                                >
                                  {r}
                                </span>
                              ))}
                            </div>
                          )}

                          {confirmItemId === item.id ? (
                            <div className="flex items-center justify-between gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1.5">
                              <span className="text-[11px] font-bold text-emerald-800">
                                Confirm adding to cart?
                              </span>
                              <div className="flex gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setConfirmItemId(null)}
                                  className="rounded-md bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 border border-slate-200"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    addToCart(item, 1);
                                    setConfirmItemId(null);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-md bg-[#16A34A] px-2.5 py-1 text-[11px] font-bold text-white"
                                >
                                  <CheckCircle2 className="h-3 w-3" />
                                  Confirm &amp; Add
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmItemId(item.id)}
                              className="w-full rounded-lg bg-[#EFF6FF] py-1.5 text-xs font-bold text-[#155EEF] hover:bg-blue-100"
                            >
                              Add to Cart (Confirm Required)
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Conversational Follow-up Suggestions */}
                {turn.followUpQuestions &&
                  turn.followUpQuestions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                      {turn.followUpQuestions.map((fq) => (
                        <button
                          key={fq}
                          type="button"
                          onClick={() => void sendMessage(fq)}
                          className="rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-semibold text-[#155EEF] hover:bg-blue-100 text-left"
                        >
                          {fq}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="text-xs font-semibold text-slate-500">
              CraveAI is noting your requirements and matching live hotels &amp;
              dishes...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="flex items-center gap-2 border-t border-slate-200 bg-white p-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tell CraveAI what to order, add to cart, or optimize (e.g. 'add 2 masala dosa' or 'unlock free delivery')..."
            className="flex-1 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-sm text-[#172554] outline-none focus:border-[#155EEF]"
          />
          <button
            type="button"
            onClick={toggleVoiceInput}
            title={listening ? "Stop voice input" : "Speak requirements"}
            className={`rounded-xl border p-3 transition ${
              listening
                ? "border-red-300 bg-red-50 text-red-600"
                : "border-slate-200 bg-[#F8FAFC] text-[#102A56] hover:bg-blue-50"
            }`}
          >
            {listening ? (
              <MicOff className="h-4 w-4" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </button>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#155EEF] px-5 py-3 text-sm font-bold text-white hover:bg-[#102A56] disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            Ask
          </button>
        </form>
      </div>
    </div>
  );
}

function RequirementPill({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] border border-blue-200 px-3 py-1 text-xs font-bold text-[#155EEF] capitalize">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label}`}
        className="rounded-full p-0.5 hover:bg-blue-200/70"
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}
