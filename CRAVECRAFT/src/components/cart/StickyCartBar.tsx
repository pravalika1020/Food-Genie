"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ShoppingBag, Truck } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { formatPaise } from "@/lib/pricing/calculator";

export function StickyCartBar() {
  const pathname = usePathname();
  const { cartCount, cartRestaurantName, cartPricing } = useApp();

  if (
    cartCount === 0 ||
    pathname === "/cart" ||
    pathname === "/checkout" ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/restaurant-dashboard") ||
    pathname.startsWith("/delivery-dashboard")
  ) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Quick checkout bar"
      className="fixed bottom-16 left-3 right-3 z-40 md:bottom-5 md:left-1/2 md:right-auto md:w-full md:max-w-2xl md:-translate-x-1/2"
    >
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#102A56] px-4 py-3 text-white shadow-2xl border border-blue-800">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold">
            <ShoppingBag className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>
              {cartCount} {cartCount === 1 ? "item" : "items"} •{" "}
              {formatPaise(cartPricing.foodSubtotalPaise)}
            </span>
            {cartRestaurantName && (
              <span className="hidden sm:inline truncate text-xs font-medium text-blue-200">
                • {cartRestaurantName}
              </span>
            )}
          </div>
          <p className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-emerald-300 truncate">
            <Truck className="h-3 w-3 shrink-0" />
            {cartPricing.isFreeDelivery
              ? "FREE Delivery unlocked!"
              : `Add ${formatPaise(
                  cartPricing.amountNeededForFreeDeliveryPaise
                )} more for FREE delivery`}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/cart"
            className="hidden sm:inline-flex rounded-xl border border-white/25 px-3 py-2 text-xs font-bold text-blue-100 hover:bg-white/10 transition"
          >
            View Cart
          </Link>
          <Link
            href="/checkout"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#16A34A] px-4 py-2 text-xs sm:text-sm font-extrabold text-white shadow-md hover:bg-emerald-700 transition"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
