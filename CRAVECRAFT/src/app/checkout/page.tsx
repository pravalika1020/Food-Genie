"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  CreditCard,
  Crosshair,
  Landmark,
  Loader2,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Smartphone,
  Wallet,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { formatPaise } from "@/lib/pricing/calculator";
import { INDIAN_STATES } from "@/lib/locations/india";
import { validateIndianAddressInput } from "@/lib/locations/address-validation";
import { emitOrderSyncEvent } from "@/hooks/useOrderRealtimeSync";
import { AiCartOptimizer } from "@/components/ai/AiCartOptimizer";
import {
  QuickCouponBar,
  SAVED_COUPON_STORAGE_KEY,
} from "@/components/offers/QuickCouponBar";
import type {
  Address,
  PaymentMethod,
  PricingBreakdown,
} from "@/types/domain";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: () => void) => void;
    };
  }
}

function CheckoutContent() {
  const router = useRouter();
  const sp = useSearchParams();
  const {
    user,
    authLoading,
    cartItems,
    cartRestaurantName,
    cartPricing,
    updateCartQty,
    clearCart,
    detectLiveLocation,
    detectingLocation,
    notify,
  } = useApp();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: "Home",
    recipientName: "",
    phone: "",
    line1: "",
    line2: "",
    landmark: "",
    city: "",
    state: "Maharashtra",
    pincode: "",
    latitude: null as number | null,
    longitude: null as number | null,
  });

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [couponCode, setCouponCode] = useState(sp.get("coupon") || "");
  const [specialInstructions, setSpecialInstructions] = useState("");

  useEffect(() => {
    if (sp.get("coupon")) return;
    try {
      const saved = localStorage.getItem(SAVED_COUPON_STORAGE_KEY);
      if (saved) setCouponCode(saved);
    } catch {
      // ignore storage errors
    }
  }, [sp]);
  const [serverPricing, setServerPricing] = useState<PricingBreakdown | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);
  const [checkoutAttempt, setCheckoutAttempt] = useState(0);
  const [demoGatewayModal, setDemoGatewayModal] = useState<{
    orderId: string;
    orderNumber: string;
    gatewayOrderId: string;
    amountPaise: number;
  } | null>(null);

  const idempotencyKey = useMemo(
    () =>
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `cc-${Date.now()}-${Math.random()}`,
    // New token per cart snapshot or cancelled payment attempt
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cartItems.length, checkoutAttempt]
  );

  useEffect(() => {
    if (!user) return;
    fetch("/api/addresses", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        const list: Address[] = data.addresses ?? [];
        setAddresses(list);
        if (list.length > 0) {
          setSelectedAddressId(list[0].id);
        } else {
          setShowNewAddress(true);
        }
      })
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    if (cartItems.length === 0) return;
    fetch("/api/pricing/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: cartItems.map((i) => ({
          foodItemId: i.foodItem.id,
          quantity: i.quantity,
        })),
        couponCode: couponCode.trim() || null,
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.pricing) setServerPricing(data.pricing);
      })
      .catch(() => {});
  }, [cartItems, couponCode]);

  const breakdown = serverPricing ?? cartPricing;

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const checked = validateIndianAddressInput(newAddr);
    if (!checked.valid) {
      notify(checked.error, "error");
      return;
    }
    const res = await fetch("/api/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...checked.data, isDefault: addresses.length === 0 }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Could not save address", "error");
      return;
    }
    setAddresses((prev) => [data.address, ...prev]);
    setSelectedAddressId(data.address.id);
    setShowNewAddress(false);
    notify("Address verified and saved");
  };

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      router.push("/auth/login?next=/checkout");
      return;
    }
    const address = addresses.find((a) => a.id === selectedAddressId);
    if (!address) {
      notify("Please select or save a delivery address.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey,
          items: cartItems.map((i) => ({
            foodItemId: i.foodItem.id,
            quantity: i.quantity,
          })),
          addressSnapshot: {
            label: address.label,
            recipientName: address.recipientName,
            phone: address.phone,
            line1: address.line1,
            line2: address.line2,
            landmark: address.landmark,
            city: address.city,
            state: address.state,
            pincode: address.pincode,
            latitude: address.latitude,
            longitude: address.longitude,
          },
          paymentMethod,
          couponCode: couponCode.trim() || null,
          specialInstructions: specialInstructions.trim() || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Checkout failed.", "error");
        return;
      }

      const order = data.order;
      const gateway = data.paymentGateway;

      if (paymentMethod === "cod" || !gateway) {
        clearCart();
        emitOrderSyncEvent(order.id);
        notify(`Order ${order.orderNumber} confirmed!`);
        router.push(`/orders/${order.id}`);
        return;
      }

      if (gateway.mode === "razorpay" && gateway.keyId) {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          notify("Unable to load Razorpay Checkout script.", "error");
          return;
        }
        const rp = new window.Razorpay({
          key: gateway.keyId,
          amount: gateway.amountPaise,
          currency: "INR",
          name: "CraveCraft",
          description: `Order ${order.orderNumber}`,
          order_id: gateway.gatewayOrderId,
          prefill: {
            name: user.fullName,
            email: user.email,
            contact: user.phone,
          },
          theme: { color: "#155EEF" },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            const verifyRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: order.id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });
            if (verifyRes.ok) {
              clearCart();
              emitOrderSyncEvent(order.id);
              notify("Payment verified and order confirmed!");
              router.push(`/orders/${order.id}`);
            } else {
              notify("Payment verification failed.", "error");
            }
          },
        });
        rp.open();
      } else {
        // Test/Demo gateway prompt when Razorpay keys are not configured
        setDemoGatewayModal({
          orderId: order.id,
          orderNumber: order.orderNumber,
          gatewayOrderId: gateway.gatewayOrderId,
          amountPaise: order.pricing.finalPayablePaise,
        });
      }
    } catch {
      notify("Unexpected error during checkout.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoPaymentAction = async (simulateFailure: boolean) => {
    if (!demoGatewayModal) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: demoGatewayModal.orderId,
          razorpayOrderId: demoGatewayModal.gatewayOrderId,
          simulateFailure,
        }),
      });
      if (res.ok) {
        clearCart();
        emitOrderSyncEvent(demoGatewayModal.orderId);
        notify(`Order ${demoGatewayModal.orderNumber} confirmed!`);
        router.push(`/orders/${demoGatewayModal.orderId}`);
      } else {
        notify("Test payment declined. Order marked as payment failed.", "error");
        router.push(`/orders/${demoGatewayModal.orderId}`);
      }
    } finally {
      setDemoGatewayModal(null);
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="cc-card p-8">
          <h1 className="text-2xl font-extrabold text-[#102A56]">
            Sign in to Complete Checkout
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Your cart items are safely saved. Sign in with Mobile OTP, Google,
            or Email to place your order.
          </p>
          <Link
            href="/auth/login?next=/checkout"
            className="mt-6 inline-block rounded-xl bg-[#155EEF] px-6 py-3 text-sm font-bold text-white"
          >
            Sign In / Register
          </Link>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="cc-card p-8">
          <h1 className="text-xl font-extrabold text-[#102A56]">
            No items in cart
          </h1>
          <Link
            href="/restaurants"
            className="mt-4 inline-block rounded-xl bg-[#155EEF] px-5 py-2.5 text-sm font-bold text-white"
          >
            Browse Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-[#102A56] mb-6">
        Secure Checkout
      </h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Address & Payment Method */}
        <div className="lg:col-span-7 space-y-6">
          {/* Delivery Address */}
          <div className="cc-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#102A56]">
                <MapPin className="h-5 w-5 text-[#155EEF]" />
                Delivery Address
              </h2>
              <button
                type="button"
                onClick={() => setShowNewAddress((v) => !v)}
                className="inline-flex items-center gap-1 rounded-xl border border-[#155EEF] px-3 py-1.5 text-xs font-bold text-[#155EEF] hover:bg-[#EFF6FF]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Address
              </button>
            </div>

            {showNewAddress && (
              <form
                onSubmit={handleSaveAddress}
                className="mb-5 grid grid-cols-1 gap-3 rounded-2xl border border-blue-200 bg-[#EFF6FF] p-4 sm:grid-cols-2"
              >
                <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#102A56]">
                    New Delivery Address
                  </span>
                  <button
                    type="button"
                    disabled={detectingLocation}
                    onClick={async () => {
                      const res = await detectLiveLocation();
                      if (res) {
                        const matchedState = INDIAN_STATES.find(
                          (s) =>
                            res.state &&
                            s.toLowerCase() === res.state.toLowerCase()
                        );
                        setNewAddr((prev) => ({
                          ...prev,
                          city: res.city || prev.city,
                          state: matchedState || prev.state,
                          pincode: res.pincode || prev.pincode,
                          line1:
                            prev.line1 ||
                            res.area ||
                            res.formattedAddress ||
                            prev.line1,
                          latitude: res.latitude,
                          longitude: res.longitude,
                        }));
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3 py-1.5 text-xs font-bold text-[#16A34A] hover:bg-emerald-50 disabled:opacity-50"
                  >
                    {detectingLocation ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Crosshair className="h-3.5 w-3.5" />
                    )}
                    {detectingLocation
                      ? "Detecting GPS..."
                      : "Detect Live Location & Auto-fill"}
                  </button>
                </div>
                <input
                  required
                  placeholder="Label (Home / Work)"
                  value={newAddr.label}
                  onChange={(e) =>
                    setNewAddr({ ...newAddr, label: e.target.value })
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  required
                  placeholder="Recipient Full Name"
                  value={newAddr.recipientName}
                  onChange={(e) =>
                    setNewAddr({ ...newAddr, recipientName: e.target.value })
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  required
                  type="tel"
                  placeholder="10-digit Mobile (e.g. 9876543210)"
                  value={newAddr.phone}
                  onChange={(e) =>
                    setNewAddr({ ...newAddr, phone: e.target.value })
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  required
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  pattern="[1-9][0-9]{5}"
                  title="Enter a valid 6-digit Indian pincode (e.g. 516001)"
                  placeholder="6-digit Pincode (e.g. 516001)"
                  value={newAddr.pincode}
                  onChange={(e) =>
                    setNewAddr({
                      ...newAddr,
                      pincode: e.target.value.replace(/\D/g, "").slice(0, 6),
                    })
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  required
                  minLength={6}
                  placeholder="House / Flat / Street Address (min 6 chars)"
                  value={newAddr.line1}
                  onChange={(e) =>
                    setNewAddr({ ...newAddr, line1: e.target.value })
                  }
                  className="sm:col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  placeholder="City (any Indian city)"
                  required
                  value={newAddr.city}
                  onChange={(e) =>
                    setNewAddr({ ...newAddr, city: e.target.value })
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <select
                  required
                  value={newAddr.state}
                  onChange={(e) =>
                    setNewAddr({ ...newAddr, state: e.target.value })
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="sm:col-span-2 rounded-xl bg-[#155EEF] py-2 text-xs font-bold text-white"
                >
                  Save & Select Address
                </button>
              </form>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {addresses.map((addr) => (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => setSelectedAddressId(addr.id)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    selectedAddressId === addr.id
                      ? "border-[#155EEF] bg-[#EFF6FF] ring-2 ring-[#155EEF]/20"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase text-[#155EEF]">
                      {addr.label}
                    </span>
                    {selectedAddressId === addr.id && (
                      <CheckCircle2 className="h-4 w-4 text-[#155EEF]" />
                    )}
                  </div>
                  <p className="mt-1 text-sm font-bold text-[#102A56]">
                    {addr.recipientName}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {addr.line1}
                    {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city} -{" "}
                    {addr.pincode}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-slate-500">
                    {addr.phone}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Payment Methods */}
          <div className="cc-card p-6 space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#102A56]">
              <ShieldCheck className="h-5 w-5 text-[#16A34A]" />
              Payment Method
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                {
                  id: "upi" as PaymentMethod,
                  label: "UPI (GPay / PhonePe / BHIM)",
                  icon: Smartphone,
                },
                {
                  id: "card" as PaymentMethod,
                  label: "Debit / Credit Card",
                  icon: CreditCard,
                },
                {
                  id: "netbanking" as PaymentMethod,
                  label: "Net Banking",
                  icon: Landmark,
                },
                {
                  id: "cod" as PaymentMethod,
                  label: "Cash on Delivery",
                  icon: Wallet,
                },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
                      paymentMethod === m.id
                        ? "border-[#155EEF] bg-[#EFF6FF]"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <Icon className="h-5 w-5 text-[#155EEF] shrink-0" />
                    <span className="text-xs font-bold text-[#102A56]">
                      {m.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Cooking / Delivery Instructions (optional)
              </label>
              <input
                type="text"
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="e.g. Less spicy, ring the bell twice"
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-xs text-[#172554] outline-none focus:border-[#155EEF]"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[
                  "Less spicy & light oil",
                  "No onion / no garlic",
                  "Leave at door / call on arrival",
                  "Include extra cutlery & tissues",
                ].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() =>
                      setSpecialInstructions((prev) =>
                        prev.trim()
                          ? prev.includes(chip)
                            ? prev
                            : `${prev.trim()}, ${chip}`
                          : chip
                      )
                    }
                    className="rounded-full border border-blue-200 bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-semibold text-[#155EEF] hover:bg-blue-100"
                  >
                    + {chip}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <AiCartOptimizer
            activeCouponCode={couponCode || null}
            onApplyCoupon={(code) => {
              setCouponCode(code);
              try {
                localStorage.setItem(SAVED_COUPON_STORAGE_KEY, code);
              } catch {
                // ignore storage errors
              }
              notify(`Applied best AI coupon ${code}!`);
            }}
          />
        </div>

        {/* Right: Server-Verified Order Summary */}
        <div className="lg:col-span-5">
          <div className="cc-card p-6 sticky top-24 space-y-4">
            <h2 className="text-lg font-extrabold text-[#102A56]">
              Order Summary • {cartRestaurantName}
            </h2>

            <div className="space-y-2.5 max-h-56 overflow-y-auto border-b border-slate-100 pb-3 text-xs">
              {cartItems.map(({ foodItem, quantity }) => (
                <div
                  key={foodItem.id}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="text-slate-700 truncate flex-1">
                    {foodItem.name}
                  </span>
                  <div className="inline-flex items-center rounded-lg border border-slate-200 bg-[#F8FAFC] shrink-0">
                    <button
                      type="button"
                      aria-label={`Decrease ${foodItem.name}`}
                      onClick={() =>
                        updateCartQty(foodItem.id, quantity - 1)
                      }
                      className="px-1.5 py-1 text-[#155EEF] hover:bg-blue-50"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="px-2 font-bold text-[#102A56]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase ${foodItem.name}`}
                      onClick={() =>
                        updateCartQty(foodItem.id, quantity + 1)
                      }
                      className="px-1.5 py-1 text-[#155EEF] hover:bg-blue-50"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <span className="font-bold text-[#102A56] w-14 text-right shrink-0">
                    {formatPaise(foodItem.sellingPricePaise * quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Coupon code (optional)"
                  className="flex-1 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs uppercase font-semibold"
                />
              </div>
              <QuickCouponBar
                subtotalPaise={breakdown.foodSubtotalPaise}
                activeCode={couponCode || null}
                onSelectCode={(code) => {
                  setCouponCode(code);
                  notify(`Coupon ${code} applied to checkout!`);
                }}
              />
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Food Subtotal</span>
                <span className="font-bold">
                  {formatPaise(breakdown.foodSubtotalPaise)}
                </span>
              </div>
              {breakdown.additionalDiscountPaise > 0 && (
                <div className="flex justify-between text-[#16A34A]">
                  <span>Coupon Discount</span>
                  <span className="font-bold">
                    -{formatPaise(breakdown.additionalDiscountPaise)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Delivery Fee (₹99+ Free)</span>
                <span
                  className={`font-bold ${
                    breakdown.isFreeDelivery ? "text-[#16A34A]" : ""
                  }`}
                >
                  {breakdown.isFreeDelivery
                    ? "FREE (₹0)"
                    : formatPaise(breakdown.deliveryFeePaise)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Taxes &amp; Charges</span>
                <span className="font-bold">
                  {formatPaise(breakdown.taxPaise + breakdown.platformFeePaise)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-[#102A56]">
                <span>Total Payable</span>
                <span>{formatPaise(breakdown.finalPayablePaise)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={() => void handlePlaceOrder()}
              className="w-full rounded-xl bg-[#155EEF] py-3.5 text-sm font-bold text-white hover:bg-[#102A56] disabled:opacity-50 transition"
            >
              {submitting
                ? "Processing..."
                : paymentMethod === "cod"
                ? `Place COD Order • ${formatPaise(breakdown.finalPayablePaise)}`
                : `Pay ${formatPaise(breakdown.finalPayablePaise)} & Place Order`}
            </button>

            <p className="text-[11px] text-slate-500 text-center">
              All amounts are recalculated on the server using current database
              prices before payment.
            </p>
          </div>
        </div>
      </div>

      {/* Test-Mode Razorpay Fallback Modal */}
      {demoGatewayModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-bold uppercase text-[#155EEF]">
                  CravePay Secure Gateway
                </p>
                <h3 className="text-lg font-extrabold text-[#102A56]">
                  Complete Payment ({paymentMethod.toUpperCase()})
                </h3>
              </div>
              <span className="text-lg font-extrabold text-[#102A56]">
                {formatPaise(demoGatewayModal.amountPaise)}
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Confirming payment for order{" "}
              <strong>{demoGatewayModal.orderNumber}</strong> (Ref:{" "}
              <code>{demoGatewayModal.gatewayOrderId}</code>).
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleDemoPaymentAction(false)}
                className="w-full rounded-xl bg-[#16A34A] py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
              >
                Authorize &amp; Pay {formatPaise(demoGatewayModal.amountPaise)}
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  setDemoGatewayModal(null);
                  setCheckoutAttempt((c) => c + 1);
                  notify("Payment cancelled. Choose UPI, Card, or Cash on Delivery.", "info");
                }}
                className="w-full rounded-xl border border-slate-200 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel &amp; Change Method
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-12">
          <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
