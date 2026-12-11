"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  TicketPercent,
  Trash2,
  Truck,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { formatPaise } from "@/lib/pricing/calculator";
import { DietaryBadge } from "@/components/common/Badges";
import { AiCartOptimizer } from "@/components/ai/AiCartOptimizer";
import {
  QuickCouponBar,
  SAVED_COUPON_STORAGE_KEY,
} from "@/components/offers/QuickCouponBar";
import type { PricingBreakdown } from "@/types/domain";

export default function CartPage() {
  const {
    cartItems,
    cartRestaurantId,
    cartRestaurantName,
    cartPricing,
    pricingSettings,
    updateCartQty,
    removeFromCart,
    clearCart,
    notify,
  } = useApp();

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [serverPricing, setServerPricing] = useState<PricingBreakdown | null>(
    null
  );
  const [couponMessage, setCouponMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SAVED_COUPON_STORAGE_KEY);
      if (saved) {
        setCouponCode(saved);
        setAppliedCoupon(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (cartItems.length === 0) {
      setServerPricing(null);
      return;
    }
    const controller = new AbortController();
    fetch("/api/pricing/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        items: cartItems.map((i) => ({
          foodItemId: i.foodItem.id,
          quantity: i.quantity,
        })),
        couponCode: appliedCoupon,
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.pricing) setServerPricing(data.pricing);
        setCouponMessage(data.couponMessage ?? null);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [appliedCoupon, cartItems]);

  const breakdown = serverPricing ?? cartPricing;
  const freeThreshold = pricingSettings.freeDeliveryThresholdPaise;
  const progressPct = Math.min(
    100,
    Math.round((breakdown.foodSubtotalPaise / freeThreshold) * 100)
  );

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase();
    if (!code) return;
    setAppliedCoupon(code);
    notify(`Checking coupon ${code}...`, "info");
  };

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="cc-card p-10">
          <ShoppingBag className="mx-auto h-12 w-12 text-[#155EEF]" />
          <h1 className="mt-4 text-2xl font-extrabold text-[#102A56]">
            Your CraveCraft Cart is Empty
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Add meals worth ₹99 or more to unlock ₹0 delivery across our
            Pan-India kitchens!
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/restaurants"
              className="rounded-xl bg-[#155EEF] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#102A56]"
            >
              Browse Restaurants
            </Link>
            <Link
              href="/search?maxPrice=99"
              className="rounded-xl border border-[#155EEF] px-5 py-2.5 text-sm font-bold text-[#155EEF] hover:bg-[#EFF6FF]"
            >
              Meals Under ₹99
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-[#102A56]">
            Shopping Cart
          </h1>
          {cartRestaurantName && (
            <Link
              href={`/restaurants/${cartRestaurantId}`}
              className="text-sm font-semibold text-[#155EEF] hover:underline"
            >
              Ordering from {cartRestaurantName} →
            </Link>
          )}
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3.5 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Cart Items */}
        <div className="lg:col-span-7 space-y-4">
          {/* Free Delivery Progress */}
          <div className="cc-card p-4 bg-[#EFF6FF] border-blue-200">
            <div className="flex items-center gap-2 text-sm font-bold text-[#102A56]">
              <Truck className="h-4 w-4 text-[#155EEF]" />
              {breakdown.isFreeDelivery ? (
                <span className="text-[#16A34A]">
                  Yay! You unlocked FREE delivery (₹99+ subtotal achieved).
                </span>
              ) : (
                <span>
                  Add{" "}
                  <strong className="text-[#155EEF]">
                    {formatPaise(breakdown.amountNeededForFreeDeliveryPaise)}
                  </strong>{" "}
                  more to unlock FREE delivery!
                </span>
              )}
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white">
              <div
                className={`h-full transition-all duration-300 ${
                  breakdown.isFreeDelivery ? "bg-[#16A34A]" : "bg-[#155EEF]"
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {cartItems.map(({ foodItem, quantity }) => (
            <div
              key={foodItem.id}
              className="cc-card flex items-center justify-between gap-4 p-4"
            >
              <div className="flex items-center gap-3 min-w-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={foodItem.imageUrl}
                  alt={foodItem.name}
                  className="h-16 w-16 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <DietaryBadge type={foodItem.dietaryType} />
                    <Link
                      href={`/food/${foodItem.id}`}
                      className="text-sm font-bold text-[#102A56] hover:text-[#155EEF] truncate"
                    >
                      {foodItem.name}
                    </Link>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatPaise(foodItem.sellingPricePaise)} each{" "}
                    {foodItem.originalPricePaise > foodItem.sellingPricePaise && (
                      <span className="line-through text-slate-400 ml-1">
                        {formatPaise(foodItem.originalPricePaise)}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="inline-flex items-center rounded-xl border border-slate-200 bg-[#F8FAFC]">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => updateCartQty(foodItem.id, quantity - 1)}
                    className="px-2.5 py-1.5 text-[#155EEF] hover:bg-blue-50 rounded-l-xl"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="px-2.5 text-xs font-bold text-[#102A56]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => updateCartQty(foodItem.id, quantity + 1)}
                    className="px-2.5 py-1.5 text-[#155EEF] hover:bg-blue-50 rounded-r-xl"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <span className="w-16 text-right text-sm font-extrabold text-[#102A56]">
                  {formatPaise(foodItem.sellingPricePaise * quantity)}
                </span>

                <button
                  type="button"
                  aria-label="Remove item"
                  onClick={() => removeFromCart(foodItem.id)}
                  className="text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}

          <AiCartOptimizer
            activeCouponCode={appliedCoupon}
            onApplyCoupon={(code) => {
              setCouponCode(code);
              setAppliedCoupon(code);
              try {
                localStorage.setItem(SAVED_COUPON_STORAGE_KEY, code);
              } catch {
                // ignore storage errors
              }
              notify(`Applied best AI coupon ${code}!`);
            }}
          />
        </div>

        {/* Right: Pricing Summary */}
        <div className="lg:col-span-5">
          <div className="cc-card p-6 sticky top-24 space-y-5">
            <h2 className="text-lg font-extrabold text-[#102A56]">
              Bill Summary
            </h2>

            {/* Coupon Box */}
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2">
                <TicketPercent className="h-4 w-4 text-[#155EEF]" />
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Coupon (e.g. CRAVE20, HOTEL30)"
                  className="w-full bg-transparent text-xs font-semibold uppercase text-[#172554] outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#102A56] px-4 py-2 text-xs font-bold text-white hover:bg-[#155EEF]"
              >
                Apply
              </button>
            </form>
            <QuickCouponBar
              subtotalPaise={breakdown.foodSubtotalPaise}
              activeCode={appliedCoupon}
              onSelectCode={(code) => {
                setCouponCode(code);
                setAppliedCoupon(code);
                notify(`Applied coupon ${code}!`);
              }}
            />
            {couponMessage && (
              <p className="text-xs font-medium text-amber-700">
                {couponMessage}
              </p>
            )}

            <div className="space-y-2.5 text-sm border-t border-slate-100 pt-4">
              <div className="flex justify-between text-slate-600">
                <span>Food Subtotal (discounted)</span>
                <span className="font-bold text-[#172554]">
                  {formatPaise(breakdown.foodSubtotalPaise)}
                </span>
              </div>

              {breakdown.itemDiscountSavingsPaise > 0 && (
                <div className="flex justify-between text-[#16A34A]">
                  <span>Item Discount Savings</span>
                  <span className="font-bold">
                    -{formatPaise(breakdown.itemDiscountSavingsPaise)}
                  </span>
                </div>
              )}

              {breakdown.additionalDiscountPaise > 0 && (
                <div className="flex justify-between text-[#16A34A]">
                  <span>Coupon ({breakdown.appliedCouponCode})</span>
                  <span className="font-bold">
                    -{formatPaise(breakdown.additionalDiscountPaise)}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-slate-600">
                <span>Delivery Fee (Free at ₹99+)</span>
                {breakdown.isFreeDelivery ? (
                  <span className="font-bold text-[#16A34A]">FREE (₹0)</span>
                ) : (
                  <span className="font-bold text-[#172554]">
                    {formatPaise(breakdown.deliveryFeePaise)}
                  </span>
                )}
              </div>

              <div className="flex justify-between text-slate-600">
                <span>Taxes &amp; Charges</span>
                <span className="font-bold text-[#172554]">
                  {formatPaise(breakdown.taxPaise + breakdown.platformFeePaise)}
                </span>
              </div>

              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-[#102A56]">
                <span>To Pay</span>
                <span>{formatPaise(breakdown.finalPayablePaise)}</span>
              </div>
            </div>

            {breakdown.totalSavingsPaise > 0 && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-[#16A34A] text-center">
                You are saving {formatPaise(breakdown.totalSavingsPaise)} on this
                order!
              </div>
            )}

            <Link
              href={
                appliedCoupon
                  ? `/checkout?coupon=${encodeURIComponent(appliedCoupon)}`
                  : "/checkout"
              }
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#155EEF] py-3 text-sm font-bold text-white hover:bg-[#102A56] transition"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
