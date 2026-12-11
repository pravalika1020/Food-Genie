import type {
  Coupon,
  PricingBreakdown,
  PricingLineItem,
  PricingSettings,
} from "@/types/domain";

export const DEFAULT_PRICING_SETTINGS: PricingSettings = {
  freeDeliveryThresholdPaise: 9900, // ₹99.00
  deliveryFeePaise: 2900, // ₹29.00 when subtotal < ₹99
  platformFeePaise: 200, // ₹2.00 flat per order
  defaultTaxRateBps: 500, // 5% GST
};

export function formatPaise(paise: number): string {
  const rupees = paise / 100;
  if (Number.isInteger(rupees)) {
    return `₹${rupees}`;
  }
  return `₹${rupees.toFixed(2)}`;
}

export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

export function calculateDiscountPercent(
  originalPricePaise: number,
  sellingPricePaise: number
): number {
  if (originalPricePaise <= 0 || sellingPricePaise >= originalPricePaise) {
    return 0;
  }
  return Math.round(
    ((originalPricePaise - sellingPricePaise) / originalPricePaise) * 100
  );
}

export function calculateCouponDiscountPaise(
  foodSubtotalPaise: number,
  coupon?: Coupon | null
): number {
  if (!coupon || !coupon.isActive) return 0;
  if (foodSubtotalPaise < coupon.minOrderPaise) return 0;
  if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) return 0;
  if (coupon.validUntil && new Date(coupon.validUntil).getTime() < Date.now()) {
    return 0;
  }

  let discount = 0;
  if (coupon.discountType === "percent") {
    discount = Math.round((foodSubtotalPaise * coupon.discountValue) / 100);
    if (coupon.maxDiscountPaise > 0) {
      discount = Math.min(discount, coupon.maxDiscountPaise);
    }
  } else {
    discount = coupon.discountValue;
  }

  return Math.max(0, Math.min(discount, foodSubtotalPaise));
}

/**
 * Central CraveCraft pricing calculation using integer paise.
 *
 * Rules:
 * - Food subtotal = sum(sellingPricePaise * quantity)
 * - Free delivery when foodSubtotalPaise >= freeDeliveryThresholdPaise (₹99)
 * - Platform fee = ₹2 (200 paise) flat per order, NEVER multiplied by item count
 * - Taxes = sum of per-item taxRateBps on net discounted food amount
 * - Final payable = foodSubtotalPaise + deliveryFeePaise + platformFeePaise + taxPaise - additionalDiscountPaise
 */
export function calculateOrderPricing(
  items: PricingLineItem[],
  settings: PricingSettings = DEFAULT_PRICING_SETTINGS,
  coupon?: Coupon | null
): PricingBreakdown {
  if (items.length === 0) {
    return {
      originalSubtotalPaise: 0,
      foodSubtotalPaise: 0,
      itemDiscountSavingsPaise: 0,
      additionalDiscountPaise: 0,
      deliveryFeePaise: 0,
      isFreeDelivery: false,
      amountNeededForFreeDeliveryPaise: settings.freeDeliveryThresholdPaise,
      platformFeePaise: 0,
      taxPaise: 0,
      finalPayablePaise: 0,
      totalSavingsPaise: 0,
      appliedCouponCode: null,
    };
  }

  let originalSubtotalPaise = 0;
  let foodSubtotalPaise = 0;

  for (const item of items) {
    const qty = Math.max(0, Math.floor(item.quantity));
    if (qty === 0) continue;
    const orig = Math.max(0, Math.round(item.originalPricePaise));
    const sell = Math.max(0, Math.min(orig, Math.round(item.sellingPricePaise)));
    originalSubtotalPaise += orig * qty;
    foodSubtotalPaise += sell * qty;
  }

  const itemDiscountSavingsPaise = Math.max(
    0,
    originalSubtotalPaise - foodSubtotalPaise
  );

  const additionalDiscountPaise = calculateCouponDiscountPaise(
    foodSubtotalPaise,
    coupon
  );

  const isFreeDelivery =
    foodSubtotalPaise >= settings.freeDeliveryThresholdPaise;
  const deliveryFeePaise = isFreeDelivery ? 0 : settings.deliveryFeePaise;
  const amountNeededForFreeDeliveryPaise = isFreeDelivery
    ? 0
    : Math.max(0, settings.freeDeliveryThresholdPaise - foodSubtotalPaise);

  // Platform fee is ALWAYS flat per order (₹2 = 200 paise by default)
  const platformFeePaise = settings.platformFeePaise;

  // Tax calculated on net discounted food subtotal (after additional coupon discount)
  let taxPaise = 0;
  if (foodSubtotalPaise > 0) {
    const netRatio =
      (foodSubtotalPaise - additionalDiscountPaise) / foodSubtotalPaise;
    for (const item of items) {
      const qty = Math.max(0, Math.floor(item.quantity));
      if (qty === 0) continue;
      const lineSell =
        Math.max(
          0,
          Math.min(
            Math.round(item.originalPricePaise),
            Math.round(item.sellingPricePaise)
          )
        ) * qty;
      const rateBps = item.taxRateBps ?? settings.defaultTaxRateBps;
      const taxableLine = lineSell * netRatio;
      taxPaise += Math.round((taxableLine * rateBps) / 10000);
    }
  }

  const finalPayablePaise = Math.max(
    0,
    foodSubtotalPaise +
      deliveryFeePaise +
      platformFeePaise +
      taxPaise -
      additionalDiscountPaise
  );

  const totalSavingsPaise =
    itemDiscountSavingsPaise +
    additionalDiscountPaise +
    (isFreeDelivery ? settings.deliveryFeePaise : 0);

  return {
    originalSubtotalPaise,
    foodSubtotalPaise,
    itemDiscountSavingsPaise,
    additionalDiscountPaise,
    deliveryFeePaise,
    isFreeDelivery,
    amountNeededForFreeDeliveryPaise,
    platformFeePaise,
    taxPaise,
    finalPayablePaise,
    totalSavingsPaise,
    appliedCouponCode:
      additionalDiscountPaise > 0 && coupon ? coupon.code : null,
  };
}
