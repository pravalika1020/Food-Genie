"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { SAVED_COUPON_STORAGE_KEY } from "@/components/offers/QuickCouponBar";

export function CopyCouponButton({ code }: { code: string }) {
  const { notify } = useApp();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      localStorage.setItem(SAVED_COUPON_STORAGE_KEY, code);
    } catch {
      // ignore storage errors
    }
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // ignore clipboard errors
    }
    setCopied(true);
    notify(`Coupon ${code} saved! Auto-applies at Cart & Checkout.`);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={() => void copy()}
      className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-[#155EEF] bg-[#EFF6FF] px-3 py-1.5 text-xs font-extrabold text-[#155EEF] hover:bg-blue-100 transition"
    >
      <span>{copied ? `${code} Saved` : code}</span>
      {copied ? (
        <Check className="h-3.5 w-3.5 text-[#16A34A]" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
    </button>
  );
}
