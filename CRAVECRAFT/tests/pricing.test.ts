import { describe, expect, it } from "vitest";
import {
  calculateDiscountPercent,
  calculateOrderPricing,
  DEFAULT_PRICING_SETTINGS,
} from "@/lib/pricing/calculator";
import { SEED_COUPONS, SEED_OFFERS } from "@/lib/data/seed-data";
import { pickBestCouponCode } from "@/components/offers/QuickCouponBar";

describe("CraveCraft Central Pricing Engine", () => {
  it("Test 1: Food subtotal ₹98 (9800 paise) -> delivery fee applies + ₹2 platform fee", () => {
    const result = calculateOrderPricing(
      [
        {
          foodItemId: "item-98",
          name: "Budget Meal",
          quantity: 1,
          originalPricePaise: 12000,
          sellingPricePaise: 9800,
          taxRateBps: 500,
        },
      ],
      DEFAULT_PRICING_SETTINGS
    );

    expect(result.foodSubtotalPaise).toBe(9800);
    expect(result.isFreeDelivery).toBe(false);
    expect(result.deliveryFeePaise).toBe(2900);
    expect(result.amountNeededForFreeDeliveryPaise).toBe(100);
    expect(result.platformFeePaise).toBe(200);
    expect(result.taxPaise).toBe(490);
    expect(result.finalPayablePaise).toBe(9800 + 2900 + 200 + 490);
  });

  it("Test 2: Food subtotal ₹99 (9900 paise) -> FREE delivery and ₹2 platform fee", () => {
    const result = calculateOrderPricing(
      [
        {
          foodItemId: "item-99",
          name: "Value Bowl",
          quantity: 1,
          originalPricePaise: 12900,
          sellingPricePaise: 9900,
          taxRateBps: 500,
        },
      ],
      DEFAULT_PRICING_SETTINGS
    );

    expect(result.foodSubtotalPaise).toBe(9900);
    expect(result.isFreeDelivery).toBe(true);
    expect(result.deliveryFeePaise).toBe(0);
    expect(result.platformFeePaise).toBe(200);
    expect(result.taxPaise).toBe(495);
    expect(result.finalPayablePaise).toBe(9900 + 0 + 200 + 495);
  });

  it("Test 3: Food subtotal ₹249 (24900 paise) -> FREE delivery and ₹2 platform fee", () => {
    const result = calculateOrderPricing(
      [
        {
          foodItemId: "item-249",
          name: "Noodles Combo",
          quantity: 1,
          originalPricePaise: 34900,
          sellingPricePaise: 24900,
          taxRateBps: 500,
        },
      ],
      DEFAULT_PRICING_SETTINGS
    );

    expect(result.foodSubtotalPaise).toBe(24900);
    expect(result.isFreeDelivery).toBe(true);
    expect(result.deliveryFeePaise).toBe(0);
    expect(result.platformFeePaise).toBe(200);
    expect(result.taxPaise).toBe(1245);
    expect(result.finalPayablePaise).toBe(24900 + 200 + 1245);
  });

  it("Test 4: Food subtotal ₹500 (50000 paise) -> FREE delivery and ₹2 platform fee", () => {
    const result = calculateOrderPricing(
      [
        {
          foodItemId: "item-250",
          name: "Feast Box",
          quantity: 2,
          originalPricePaise: 30000,
          sellingPricePaise: 25000,
          taxRateBps: 500,
        },
      ],
      DEFAULT_PRICING_SETTINGS
    );

    expect(result.foodSubtotalPaise).toBe(50000);
    expect(result.isFreeDelivery).toBe(true);
    expect(result.deliveryFeePaise).toBe(0);
    expect(result.platformFeePaise).toBe(200);
    expect(result.taxPaise).toBe(2500);
    expect(result.finalPayablePaise).toBe(50000 + 200 + 2500);
  });

  it("charges ₹2 platform fee ONCE per order regardless of total item quantity", () => {
    const result = calculateOrderPricing(
      [
        {
          foodItemId: "a",
          name: "Dish A",
          quantity: 5,
          originalPricePaise: 8000,
          sellingPricePaise: 6000,
          taxRateBps: 500,
        },
        {
          foodItemId: "b",
          name: "Dish B",
          quantity: 5,
          originalPricePaise: 5000,
          sellingPricePaise: 4000,
          taxRateBps: 500,
        },
      ],
      DEFAULT_PRICING_SETTINGS
    );

    expect(result.foodSubtotalPaise).toBe(50000);
    expect(result.platformFeePaise).toBe(200); // Still ₹2 flat, NOT 10 * ₹2!
  });

  it("calculates discount percentages and coupon savings accurately", () => {
    expect(calculateDiscountPercent(16900, 11900)).toBe(30);
    expect(calculateDiscountPercent(10000, 10000)).toBe(0);

    const coupon = SEED_COUPONS.find((c) => c.code === "CRAVE20")!;
    const result = calculateOrderPricing(
      [
        {
          foodItemId: "a",
          name: "Biryani",
          quantity: 2,
          originalPricePaise: 15000,
          sellingPricePaise: 10000,
          taxRateBps: 500,
        },
      ],
      DEFAULT_PRICING_SETTINGS,
      coupon
    );

    expect(result.itemDiscountSavingsPaise).toBe(10000);
    expect(result.additionalDiscountPaise).toBe(4000); // 20% of ₹200 = ₹40
    expect(result.appliedCouponCode).toBe("CRAVE20");
    expect(result.deliveryFeePaise).toBe(0);
    expect(result.platformFeePaise).toBe(200);
  });

  it("exposes hotel partner deals, 6 promo coupons, and best-savings auto-selection", () => {
    expect(SEED_OFFERS.length).toBeGreaterThanOrEqual(15);
    expect(SEED_COUPONS.map((c) => c.code)).toEqual(
      expect.arrayContaining([
        "CRAVE20",
        "FIRST25",
        "SMART50",
        "HOTEL30",
        "BIRYANI40",
        "FREEDEL99",
      ])
    );

    expect(pickBestCouponCode(11000)?.code).toBe("FIRST25");
    expect(pickBestCouponCode(20000)?.code).toBe("HOTEL30");
  });
});
