"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bot, RotateCcw, Sparkles } from "lucide-react";
import type { Order } from "@/types/domain";
import { useApp } from "@/context/AppContext";
import { formatPaise } from "@/lib/pricing/calculator";

const STAGE_INSIGHTS: Record<string, string> = {
  pending_payment:
    "Payment verification is pending. Complete payment or try Cash on Delivery if needed.",
  confirmed:
    "Your order is confirmed and queued with the kitchen. You can still cancel if needed.",
  accepted_by_restaurant:
    "The kitchen has accepted your order and is prepping ingredients fresh.",
  preparing:
    "Chefs are actively cooking your dishes! Packaging and quality check come next.",
  ready_for_pickup:
    "Packed & sealed! A delivery partner is picking up your order shortly.",
  picked_up:
    "Out for delivery! Keep your phone reachable for smooth doorstep handoff.",
  delivered:
    "Delivered! Enjoy your meal — tap below to 1-click reorder or customize with CraveAI.",
  cancelled: "This order was cancelled. Ask CraveAI to build a fresh alternative.",
  rejected:
    "The kitchen could not fulfill this order. Ask CraveAI for top-rated alternatives nearby.",
};

export function AiOrderAssistant({ order }: { order: Order }) {
  const router = useRouter();
  const { notify } = useApp();

  const handleAiReorder = async () => {
    try {
      const res = await fetch(
        `/api/food-items?restaurantId=${encodeURIComponent(order.restaurantId)}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      const liveItems = (data.items ?? []) as Array<{
        id: string;
        isAvailable: boolean;
      }>;
      const liveMap = new Map(liveItems.map((i) => [i.id, i]));
      const available = order.items.filter((oi) => {
        const match = liveMap.get(oi.foodItemId);
        return match && match.isAvailable;
      });
      if (available.length === 0) {
        notify(
          "Items from this order are currently unavailable. Opening CraveAI to find similar dishes!",
          "info"
        );
        router.push("/ai");
        return;
      }
      router.push(`/restaurants/${order.restaurantId}`);
      notify(`Opening ${order.restaurantName} for quick reorder!`, "info");
    } catch {
      router.push(`/restaurants/${order.restaurantId}`);
    }
  };

  return (
    <div className="cc-card border-blue-200 bg-gradient-to-br from-[#EFF6FF] to-white p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#155EEF] text-white">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-extrabold text-[#102A56]">
              CraveAI Order Concierge
            </p>
            <p className="text-[11px] text-slate-500">
              Live status &amp; savings summary
            </p>
          </div>
        </div>
        {order.pricing.totalSavingsPaise > 0 && (
          <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-extrabold text-[#16A34A]">
            Saved {formatPaise(order.pricing.totalSavingsPaise)}
          </span>
        )}
      </div>

      <p className="text-xs text-[#172554] leading-relaxed">
        {STAGE_INSIGHTS[order.status] ??
          "CraveAI is monitoring your live order milestones."}
      </p>

      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          onClick={() => void handleAiReorder()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#155EEF] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#102A56]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reorder from {order.restaurantName}
        </button>
        <Link
          href="/ai"
          className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-xs font-bold text-[#155EEF] hover:bg-blue-50"
        >
          <Bot className="h-3.5 w-3.5" />
          Ask CraveAI for Similar Meals
        </Link>
      </div>
    </div>
  );
}
