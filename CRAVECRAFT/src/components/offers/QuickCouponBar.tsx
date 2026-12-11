"use client";

import React from "react";
import { Sparkles, TicketPercent } from "lucide-react";

export const SAVED_COUPON_STORAGE_KEY = "cc_saved_coupon";

export interface CouponPreset {
  code: string;
  label: string;
  minPaise: number;
  estimateDiscountPaise: (subtotalPaise: number) => number;
}

export const QUICK_COUPON_PRESETS: CouponPreset[] = [
  {
    code: "FIRST25",
    label: "₹25 OFF ₹99+",
    minPaise: 9900,
    estimateDiscountPaise: (s) => (s >= 9900 ? 2500 : 0),
  },
  {
    code: "FREEDEL99",
    label: "₹15 OFF ₹99+",
    minPaise: 9900,
    estimateDiscountPaise: (s) => (s >= 9900 ? 1500 : 0),
  },
  {
    code: "CRAVE20",
    label: "20% OFF ₹149+",
    minPaise: 14900,
    estimateDiscountPaise: (s) =>
      s >= 14900 ? Math.min(6000, Math.round(s * 0.2)) : 0,
  },
  {
    code: "BIRYANI40",
    label: "₹40 OFF ₹169+",
    minPaise: 16900,
    estimateDiscountPaise: (s) => (s >= 16900 ? 4000 : 0),
  },
  {
    code: "HOTEL30",
    label: "30% OFF ₹179+",
    minPaise: 17900,
    estimateDiscountPaise: (s) =>
      s >= 17900 ? Math.min(7500, Math.round(s * 0.3)) : 0,
  },
  {
    code: "SMART50",
    label: "₹50 OFF ₹249+",
    minPaise: 24900,
    estimateDiscountPaise: (s) => (s >= 24900 ? 5000 : 0),
  },
];

export function pickBestCouponCode(subtotalPaise: number): CouponPreset | null {
  let best: CouponPreset | null = null;
  let bestSavings = 0;
  for (const preset of QUICK_COUPON_PRESETS) {
    const savings = preset.estimateDiscountPaise(subtotalPaise);
    if (savings > bestSavings) {
      bestSavings = savings;
      best = preset;
    }
  }
  return best;
}

export function QuickCouponBar({
  subtotalPaise,
  activeCode,
  onSelectCode,
}: {
  subtotalPaise: number;
  activeCode: string | null;
  onSelectCode: (code: string) => void;
}) {
  const best = pickBestCouponCode(subtotalPaise);

  const handleSelect = (code: string) => {
    try {
      localStorage.setItem(SAVED_COUPON_STORAGE_KEY, code);
    } catch {
      // ignore storage errors
    }
    onSelectCode(code);
  };

  return (
    <div className="space-y-2 rounded-xl border border-blue-100 bg-[#F8FAFC] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#102A56]">
          <TicketPercent className="h-3.5 w-3.5 text-[#155EEF]" />
          1-Tap Hotel Deals &amp; Coupons
        </span>
        {best && activeCode !== best.code && (
          <button
            type="button"
            onClick={() => handleSelect(best.code)}
            className="inline-flex items-center gap-1 rounded-full bg-[#16A34A] px-2.5 py-0.5 text-[10px] font-extrabold text-white hover:bg-emerald-700 transition"
          >
            <Sparkles className="h-3 w-3" />
            Auto-Apply Best ({best.code})
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {QUICK_COUPON_PRESETS.map((c) => {
          const unlocked = subtotalPaise >= c.minPaise;
          const isSelected = activeCode === c.code;
          return (
            <button
              key={c.code}
              type="button"
              onClick={() => handleSelect(c.code)}
              className={`rounded-lg border px-2 py-1 text-left transition ${
                isSelected
                  ? "border-[#16A34A] bg-emerald-50 text-[#16A34A]"
                  : unlocked
                    ? "border-blue-200 bg-white text-[#155EEF] hover:bg-[#EFF6FF]"
                    : "border-slate-200 bg-white/70 text-slate-500 hover:border-blue-200"
              }`}
            >
              <span className="block text-[11px] font-extrabold">{c.code}</span>
              <span className="block text-[9px] font-semibold opacity-85">
                {c.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
