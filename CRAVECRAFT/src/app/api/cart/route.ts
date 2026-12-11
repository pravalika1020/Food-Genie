import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, requireUser } from "@/lib/auth/session";
import {
  getCartForUser,
  syncCartForUser,
} from "@/lib/data/order-repo";
import {
  getCouponByCode,
  getFoodItemById,
  getPricingSettings,
} from "@/lib/data/catalog-repo";
import { calculateOrderPricing } from "@/lib/pricing/calculator";
import type { PricingLineItem } from "@/types/domain";

const syncCartSchema = z.object({
  restaurantId: z.string().nullable(),
  items: z.array(
    z.object({
      foodItemId: z.string().min(1),
      quantity: z.number().int().min(1).max(50),
    })
  ),
  couponCode: z.string().optional().nullable(),
});

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({
      cart: { id: "", userId: "", restaurantId: null, items: [], updatedAt: "" },
      pricing: null,
    });
  }

  const { searchParams } = new URL(request.url);
  const couponCode = searchParams.get("couponCode");

  const [cart, settings, coupon] = await Promise.all([
    getCartForUser(user.id),
    getPricingSettings(),
    couponCode ? getCouponByCode(couponCode) : Promise.resolve(null),
  ]);

  const lineItems: PricingLineItem[] = cart.items
    .filter((i) => i.foodItem)
    .map((i) => ({
      foodItemId: i.foodItemId,
      name: i.foodItem!.name,
      quantity: i.quantity,
      originalPricePaise: i.foodItem!.originalPricePaise,
      sellingPricePaise: i.foodItem!.sellingPricePaise,
      taxRateBps: i.foodItem!.taxRateBps,
    }));

  const pricing = calculateOrderPricing(lineItems, settings, coupon);
  return NextResponse.json({ cart, pricing });
}

export async function PUT(request: Request) {
  const { user, error } = await requireUser();
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = syncCartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid cart items." },
        { status: 400 }
      );
    }

    // Validate all items exist & belong to one restaurant
    let resolvedRestId: string | null = null;
    for (const item of parsed.data.items) {
      const food = await getFoodItemById(item.foodItemId);
      if (!food) {
        return NextResponse.json(
          { error: "One or more food items do not exist." },
          { status: 400 }
        );
      }
      if (resolvedRestId && resolvedRestId !== food.restaurantId) {
        return NextResponse.json(
          { error: "Cart can only contain items from one restaurant at a time." },
          { status: 409 }
        );
      }
      resolvedRestId = food.restaurantId;
    }

    const cart = await syncCartForUser(
      user.id,
      parsed.data.items.length > 0 ? resolvedRestId : null,
      parsed.data.items
    );

    const [settings, coupon] = await Promise.all([
      getPricingSettings(),
      parsed.data.couponCode
        ? getCouponByCode(parsed.data.couponCode)
        : Promise.resolve(null),
    ]);

    const lineItems: PricingLineItem[] = cart.items
      .filter((i) => i.foodItem)
      .map((i) => ({
        foodItemId: i.foodItemId,
        name: i.foodItem!.name,
        quantity: i.quantity,
        originalPricePaise: i.foodItem!.originalPricePaise,
        sellingPricePaise: i.foodItem!.sellingPricePaise,
        taxRateBps: i.foodItem!.taxRateBps,
      }));

    const pricing = calculateOrderPricing(lineItems, settings, coupon);
    return NextResponse.json({ cart, pricing });
  } catch {
    return NextResponse.json(
      { error: "Failed to sync cart." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const { user, error } = await requireUser();
  if (error) return error;
  const cart = await syncCartForUser(user.id, null, []);
  return NextResponse.json({ cart });
}
