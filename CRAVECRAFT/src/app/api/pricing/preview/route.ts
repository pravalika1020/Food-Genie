import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getCouponByCode,
  getFoodItemById,
  getPricingSettings,
} from "@/lib/data/catalog-repo";
import { calculateOrderPricing } from "@/lib/pricing/calculator";
import type { PricingLineItem } from "@/types/domain";

const previewSchema = z.object({
  items: z.array(
    z.object({
      foodItemId: z.string().min(1),
      quantity: z.number().int().min(1).max(50),
    })
  ),
  couponCode: z.string().optional().nullable(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = previewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid pricing preview payload." },
        { status: 400 }
      );
    }

    const [settings, coupon] = await Promise.all([
      getPricingSettings(),
      parsed.data.couponCode
        ? getCouponByCode(parsed.data.couponCode)
        : Promise.resolve(null),
    ]);

    const lineItems: PricingLineItem[] = [];
    for (const item of parsed.data.items) {
      const food = await getFoodItemById(item.foodItemId);
      if (food) {
        lineItems.push({
          foodItemId: food.id,
          name: food.name,
          quantity: item.quantity,
          originalPricePaise: food.originalPricePaise,
          sellingPricePaise: food.sellingPricePaise,
          taxRateBps: food.taxRateBps,
        });
      }
    }

    const pricing = calculateOrderPricing(lineItems, settings, coupon);
    const couponMessage =
      parsed.data.couponCode && !coupon
        ? "Coupon code not found."
        : parsed.data.couponCode && coupon && pricing.additionalDiscountPaise === 0
        ? `Coupon requires minimum order of ₹${Math.round(
            coupon.minOrderPaise / 100
          )}.`
        : null;

    return NextResponse.json({ pricing, settings, couponMessage });
  } catch {
    return NextResponse.json(
      { error: "Failed to calculate pricing." },
      { status: 500 }
    );
  }
}
