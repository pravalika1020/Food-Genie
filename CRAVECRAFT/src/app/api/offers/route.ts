import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, requireUser } from "@/lib/auth/session";
import {
  createCoupon,
  createOffer,
  getRestaurantById,
  listCoupons,
  listOffers,
  toggleCoupon,
  toggleOffer,
} from "@/lib/data/catalog-repo";

const createCouponSchema = z.object({
  kind: z.literal("coupon"),
  code: z.string().min(3).max(20),
  title: z.string().min(3).max(120),
  description: z.string().max(300).default(""),
  discountType: z.enum(["percent", "flat"]),
  discountValue: z.number().int().positive(),
  minOrderPaise: z.number().int().min(0).default(0),
  maxDiscountPaise: z.number().int().min(0).default(0),
  usageLimit: z.number().int().min(1).default(1000),
});

const createOfferSchema = z.object({
  kind: z.literal("offer"),
  restaurantId: z.string().nullable().optional(),
  title: z.string().min(3).max(120),
  description: z.string().max(300).default(""),
  discountType: z.enum(["percent", "flat"]),
  discountValue: z.number().int().positive(),
  minOrderPaise: z.number().int().min(0).default(0),
  maxDiscountPaise: z.number().int().min(0).default(0),
  badgeText: z.string().min(2).max(30).default("OFFER"),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const includeInactive = searchParams.get("includeInactive") === "true";
  const user = includeInactive ? await getCurrentUser() : null;
  const allowAll = includeInactive && user?.role === "admin";
  const restaurantId = searchParams.get("restaurantId") ?? undefined;

  const [offers, coupons] = await Promise.all([
    listOffers({ restaurantId, includeInactive: allowAll }),
    listCoupons(allowAll),
  ]);

  return NextResponse.json({ offers, coupons });
}

export async function POST(request: Request) {
  const { user, error } = await requireUser(["restaurant", "admin"]);
  if (error) return error;

  const body = await request.json();
  if (body?.kind === "coupon") {
    if (user.role !== "admin") {
      return NextResponse.json(
        { error: "Only admins can create platform coupons." },
        { status: 403 }
      );
    }
    const parsed = createCouponSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid coupon details." },
        { status: 400 }
      );
    }
    const coupon = await createCoupon({
      ...parsed.data,
      isActive: true,
      validUntil: new Date(Date.now() + 180 * 86400 * 1000).toISOString(),
    });
    return NextResponse.json({ coupon }, { status: 201 });
  }

  const parsed = createOfferSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid offer details." },
      { status: 400 }
    );
  }
  if (parsed.data.restaurantId) {
    const rest = await getRestaurantById(parsed.data.restaurantId);
    if (!rest || (user.role !== "admin" && rest.ownerId !== user.id)) {
      return NextResponse.json(
        { error: "Unauthorized for this restaurant." },
        { status: 403 }
      );
    }
  } else if (user.role !== "admin") {
    return NextResponse.json(
      { error: "Restaurant ID required for partner offers." },
      { status: 400 }
    );
  }

  const offer = await createOffer({
    restaurantId: parsed.data.restaurantId ?? null,
    title: parsed.data.title,
    description: parsed.data.description,
    discountType: parsed.data.discountType,
    discountValue: parsed.data.discountValue,
    minOrderPaise: parsed.data.minOrderPaise,
    maxDiscountPaise: parsed.data.maxDiscountPaise,
    badgeText: parsed.data.badgeText,
    isActive: true,
    validUntil: new Date(Date.now() + 180 * 86400 * 1000).toISOString(),
  });
  return NextResponse.json({ offer }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { user, error } = await requireUser(["restaurant", "admin"]);
  if (error) return error;

  const body = await request.json();
  if (body?.kind === "coupon") {
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Admin only." }, { status: 403 });
    }
    const updated = await toggleCoupon(body.id, Boolean(body.isActive));
    return NextResponse.json({ coupon: updated });
  }
  const updated = await toggleOffer(body.id, Boolean(body.isActive));
  return NextResponse.json({ offer: updated });
}
