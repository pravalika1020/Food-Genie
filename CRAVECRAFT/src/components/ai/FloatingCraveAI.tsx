"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Star,
  Store,
  Truck,
  X,
} from "lucide-react";
import type { FoodItem, Restaurant } from "@/types/domain";
import type {
  CustomerRequirements,
  SuggestedMealCombo,
  SuggestedOrderAction,
} from "@/lib/ai/crave-ai";
import { useApp } from "@/context/AppContext";
import { formatPaise } from "@/lib/pricing/calculator";
import { DietaryBadge } from "@/components/common/Badges";

interface DrawerTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  items?: FoodItem[];
  restaurants?: Restaurant[];
  combo?: SuggestedMealCombo | null;
  action?: SuggestedOrderAction | null;
}

const QUICK_PROMPTS = [
  "Hyderabad veg dinner under ₹200",
  "Kadapa spicy chicken biryani",
  "Best breakfast under ₹100",
  "Dinner for 2 people",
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

export function FloatingCraveAI() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    addToCart,
    replaceCartWithEntries,
    applyAiCoupon,
    cartCount,
    cartContextPayload,
    tasteProfile,
  } = useApp();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [requirements, setRequirements] = useState<CustomerRequirements>({});
  const [turns, setTurns] = useState<DrawerTurn[]>([]);
  const [pendingConfirmItem, setPendingConfirmItem] =
    useState<FoodItem | null>(null);
  const [confirmComboTurnId, setConfirmComboTurnId] = useState<string | null>(
    null
  );
  const recognitionRef = useRef<InstanceType<SpeechRecognitionCtor> | null>(
    null
  );

  if (
    pathname === "/ai" ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/restaurant-dashboard") ||
    pathname.startsWith("/delivery-dashboard")
  ) {
    return null;
  }

  const sendPrompt = async (text: string) => {
    const q = text.trim();
    if (!q || loading) return;
    setTurns((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", content: q },
    ]);
    setInput("");
    setLoading(true);
    setPendingConfirmItem(null);
    setConfirmComboTurnId(null);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: q,
          conversationId,
          requirements,
          tasteProfile,
          cartContext: cartContextPayload,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTurns((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: "assistant",
            content:
              data.error ||
              "Could not process that request. Try at least 2 characters.",
          },
        ]);
        return;
      }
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
            data.reply || "Here are matching hotels and live menu items.",
          items: data.recommendedItems ?? [],
          restaurants: data.recommendedRestaurants ?? [],
          combo: data.suggestedCombo ?? null,
          action: data.suggestedAction ?? null,
        },
      ]);
    } catch {
      setTurns((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content: "Unable to reach CraveAI right now. Please try again.",
        },
      ]);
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
    if (!Ctor) return;
    const recognition = new Ctor();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (ev) => {
      const transcript = ev.results[0]?.[0]?.transcript;
      if (transcript) {
        setInput(transcript);
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const resetChat = () => {
    setTurns([]);
    setRequirements({});
    setConversationId(null);
    setPendingConfirmItem(null);
    setConfirmComboTurnId(null);
  };

  const requirementChips = [
    requirements.city ? `${requirements.city}` : null,
    requirements.dietary ? requirements.dietary.replace("_", "-") : null,
    requirements.maxBudgetRupees ? `≤₹${requirements.maxBudgetRupees}` : null,
    requirements.spiceLevel ? `${requirements.spiceLevel} spice` : null,
    requirements.guestCount ? `${requirements.guestCount} guests` : null,
  ].filter((x): x is string => Boolean(x));

  return (
    <div
      className={`fixed right-4 z-40 md:right-6 ${
        cartCount > 0 ? "bottom-36 md:bottom-24" : "bottom-20 md:bottom-6"
      }`}
    >
      {open ? (
        <div className="w-[340px] sm:w-[400px] rounded-2xl border border-blue-200 bg-white shadow-2xl overflow-hidden">
          <div className="cc-gradient-hero flex items-center justify-between px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-emerald-300" />
              <div>
                <p className="text-sm font-bold leading-tight">
                  CraveAI Ordering Copilot
                </p>
                <p className="text-[11px] text-blue-100">
                  Cart-aware • Builds &amp; optimizes orders
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {turns.length > 0 && (
                <button
                  type="button"
                  title="Start fresh"
                  onClick={resetChat}
                  className="rounded-lg bg-white/15 p-1.5 hover:bg-white/25"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
              <Link
                href="/ai"
                title="Open full CraveAI page"
                className="rounded-lg bg-white/15 p-1.5 hover:bg-white/25"
              >
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                aria-label="Close CraveAI drawer"
                onClick={() => setOpen(false)}
                className="rounded-lg bg-white/15 p-1.5 hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {requirementChips.length > 0 && (
            <div className="flex flex-wrap gap-1 border-b border-blue-100 bg-blue-50/70 px-3 py-2">
              <span className="text-[10px] font-extrabold text-[#102A56] mr-1">
                Noted:
              </span>
              {requirementChips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full bg-white border border-blue-200 px-2 py-0.5 text-[10px] font-bold text-[#155EEF] capitalize"
                >
                  {chip}
                </span>
              ))}
            </div>
          )}

          <div className="max-h-96 overflow-y-auto p-3.5 space-y-3 bg-[#F8FAFC]">
            {turns.length === 0 && (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-slate-600">
                  Tell me your food requirements or tap a quick AI command:
                </p>
                {cartCount > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      void sendPrompt(
                        "Optimize my cart for FREE delivery and best coupon"
                      )
                    }
                    className="w-full rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-left text-xs font-extrabold text-[#16A34A] hover:bg-emerald-100"
                  >
                    ✨ Optimize My Active Cart ({cartCount} item
                    {cartCount > 1 ? "s" : ""})
                  </button>
                )}
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendPrompt(q)}
                      className="rounded-xl border border-blue-200 bg-white px-2.5 py-1.5 text-left text-xs font-medium text-[#155EEF] hover:bg-[#EFF6FF]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {turns.map((turn) => (
              <div key={turn.id} className="space-y-2">
                <div
                  className={`rounded-xl p-3 text-xs whitespace-pre-line leading-relaxed ${
                    turn.role === "user"
                      ? "ml-6 bg-[#155EEF] text-white font-medium"
                      : "mr-2 bg-white text-[#172554] border border-slate-200"
                  }`}
                >
                  {turn.content}
                </div>

                {turn.action &&
                  (turn.action.type === "optimize_free_delivery" ||
                    turn.action.type === "apply_coupon" ||
                    turn.action.type === "add_items" ||
                    turn.action.type === "checkout_ready") && (
                    <div className="rounded-xl border border-blue-200 bg-[#EFF6FF] p-2.5 space-y-1.5">
                      <p className="text-[11px] font-extrabold text-[#102A56]">
                        {turn.action.title}
                      </p>
                      <p className="text-[10px] text-slate-600">
                        {turn.action.description}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          const act = turn.action;
                          if (!act) return;
                          if (
                            act.type === "add_items" ||
                            act.type === "optimize_free_delivery"
                          ) {
                            for (const entry of act.items) {
                              addToCart(entry.item, entry.quantity);
                            }
                          } else if (
                            act.type === "checkout_ready" &&
                            act.items.length > 0
                          ) {
                            replaceCartWithEntries(
                              act.items.map((e) => ({
                                foodItem: e.item,
                                quantity: e.quantity,
                              }))
                            );
                          }
                          if (act.couponCode) {
                            applyAiCoupon(act.couponCode);
                          }
                          if (act.autoProceedToCheckout) {
                            setOpen(false);
                            router.push(
                              act.couponCode
                                ? `/checkout?coupon=${encodeURIComponent(act.couponCode)}`
                                : "/checkout"
                            );
                          }
                        }}
                        className="inline-flex w-full items-center justify-center gap-1 rounded-lg bg-[#155EEF] py-1.5 text-[11px] font-bold text-white hover:bg-[#102A56]"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        Confirm AI Action
                      </button>
                    </div>
                  )}

                {turn.combo && turn.combo.items.length > 0 && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-2.5 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-extrabold text-[#102A56] truncate">
                        {turn.combo.restaurantName}
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-[#16A34A] shrink-0">
                        <Truck className="h-3 w-3" />
                        {formatPaise(turn.combo.totalSellingPaise)}
                      </span>
                    </div>
                    {confirmComboTurnId === turn.id ? (
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const selected = turn.combo;
                            if (!selected) return;
                            replaceCartWithEntries(
                              selected.items.map((foodItem) => ({
                                foodItem,
                                quantity:
                                  selected.itemQuantities?.[foodItem.id] ?? 1,
                              }))
                            );
                            if (selected.couponCode) {
                              applyAiCoupon(selected.couponCode);
                            }
                            setConfirmComboTurnId(null);
                            setOpen(false);
                            router.push("/checkout");
                          }}
                          className="flex-1 rounded-lg bg-[#16A34A] py-1.5 text-[11px] font-bold text-white"
                        >
                          Confirm &amp; Checkout
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmComboTurnId(null)}
                          className="rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 border border-slate-200"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmComboTurnId(turn.id)}
                        className="flex w-full items-center justify-center gap-1 rounded-lg bg-[#16A34A] py-1.5 text-[11px] font-extrabold text-white hover:bg-emerald-700"
                      >
                        Order Combo ({turn.combo.items.length} items)
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                )}

                {turn.restaurants && turn.restaurants.length > 0 && (
                  <div className="space-y-1">
                    <p className="flex items-center gap-1 text-[10px] font-extrabold uppercase text-[#102A56]">
                      <Store className="h-3 w-3 text-[#155EEF]" />
                      Suggested Hotels
                    </p>
                    <div className="grid grid-cols-1 gap-1.5">
                      {turn.restaurants.slice(0, 2).map((rest) => (
                        <Link
                          key={rest.id}
                          href={`/restaurants/${rest.id}`}
                          className="flex items-center justify-between rounded-lg border border-blue-100 bg-white px-2.5 py-1.5 hover:border-[#155EEF]"
                        >
                          <div className="min-w-0">
                            <p className="text-[11px] font-extrabold text-[#102A56] truncate">
                              {rest.name}
                            </p>
                            <p className="text-[10px] text-slate-500 truncate">
                              {rest.city} • {rest.deliveryTimeMins}m
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#16A34A] shrink-0">
                            <Star className="h-2.5 w-2.5 fill-[#16A34A]" />
                            {rest.rating.toFixed(1)}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {turn.items &&
                  turn.items.slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2.5"
                    >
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
                          <span className="font-bold text-[#155EEF]">
                            {formatPaise(item.sellingPricePaise)}
                          </span>
                        </p>
                      </div>
                      {pendingConfirmItem?.id === item.id ? (
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(item, 1);
                            setPendingConfirmItem(null);
                          }}
                          className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-[#16A34A] px-2.5 py-1.5 text-[11px] font-bold text-white"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          Confirm
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPendingConfirmItem(item)}
                          className="shrink-0 rounded-lg bg-[#EFF6FF] px-2.5 py-1.5 text-[11px] font-bold text-[#155EEF] hover:bg-blue-100"
                        >
                          Add?
                        </button>
                      )}
                    </div>
                  ))}
              </div>
            ))}

            {loading && (
              <div className="rounded-xl bg-white p-3 text-xs text-slate-500 border border-slate-200">
                Noting requirements &amp; matching live hotels and menus...
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendPrompt(input);
            }}
            className="flex items-center gap-1.5 border-t border-slate-200 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. Veg biryani in Hyderabad under ₹200"
              className="flex-1 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs text-[#172554] outline-none focus:border-[#155EEF]"
            />
            <button
              type="button"
              onClick={toggleVoice}
              aria-label={listening ? "Stop voice" : "Voice input"}
              className={`rounded-xl border p-2 transition ${
                listening
                  ? "border-red-300 bg-red-50 text-red-600"
                  : "border-slate-200 bg-[#F8FAFC] text-[#102A56] hover:bg-blue-50"
              }`}
            >
              {listening ? (
                <MicOff className="h-3.5 w-3.5" />
              ) : (
                <Mic className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="submit"
              disabled={loading}
              aria-label="Send message to CraveAI"
              className="rounded-xl bg-[#155EEF] p-2 text-white hover:bg-[#102A56] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-[#155EEF] px-4 py-3 text-sm font-bold text-white shadow-xl hover:bg-[#102A56] transition"
        >
          <Bot className="h-5 w-5" />
          <span>CraveAI Copilot</span>
        </button>
      )}
    </div>
  );
}
