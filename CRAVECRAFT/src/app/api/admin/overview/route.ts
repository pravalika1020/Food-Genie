import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import {
  getPricingSettings,
  listCategories,
  listCoupons,
  listOffers,
  listRestaurants,
  updatePricingSettings,
  updateRestaurant,
} from "@/lib/data/catalog-repo";
import {
  listComplaints,
  listDeliveryPartners,
  listOrders,
  listProfiles,
  toggleDeliveryPartnerStatus,
  updateOrderStatus,
  updateProfile,
} from "@/lib/data/order-repo";

export async function GET() {
  const { error } = await requireUser(["admin"]);
  if (error) return error;

  const [
    profiles,
    restaurants,
    orders,
    deliveryPartners,
    categories,
    coupons,
    offers,
    complaints,
    pricingSettings,
  ] = await Promise.all([
    listProfiles(),
    listRestaurants({ includeUnapproved: true }),
    listOrders(),
    listDeliveryPartners(),
    listCategories(true),
    listCoupons(true),
    listOffers({ includeInactive: true }),
    listComplaints(),
    getPricingSettings(),
  ]);

  const customers = profiles.filter((p) => p.role === "customer");
  const validRevenueOrders = orders.filter(
    (o) => !["cancelled", "rejected", "payment_failed", "refunded"].includes(o.status)
  );
  const totalRevenuePaise = validRevenueOrders.reduce(
    (sum, o) => sum + o.pricing.finalPayablePaise,
    0
  );
  const platformFeeRevenuePaise = validRevenueOrders.reduce(
    (sum, o) => sum + o.pricing.platformFeePaise,
    0
  );

  return NextResponse.json({
    metrics: {
      totalCustomers: customers.length,
      totalRestaurants: restaurants.length,
      pendingApprovals: restaurants.filter((r) => !r.isApproved).length,
      totalOrders: orders.length,
      totalRevenuePaise,
      platformFeeRevenuePaise,
      openComplaints: complaints.filter((c) => c.status === "open").length,
    },
    profiles,
    restaurants,
    orders,
    deliveryPartners,
    categories,
    coupons,
    offers,
    complaints,
    pricingSettings,
  });
}

const adminActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("approve_restaurant"),
    restaurantId: z.string(),
    isApproved: z.boolean(),
  }),
  z.object({
    action: z.literal("update_pricing"),
    freeDeliveryThresholdPaise: z.number().int().min(0),
    deliveryFeePaise: z.number().int().min(0),
    platformFeePaise: z.number().int().min(0),
    defaultTaxRateBps: z.number().int().min(0).max(2800),
  }),
  z.object({
    action: z.literal("toggle_user_active"),
    userId: z.string(),
    isActive: z.boolean(),
  }),
  z.object({
    action: z.literal("verify_delivery_partner"),
    partnerId: z.string(),
    isVerified: z.boolean(),
  }),
  z.object({
    action: z.literal("assign_delivery_partner"),
    orderId: z.string(),
    deliveryPartnerId: z.string(),
  }),
]);

export async function PATCH(request: Request) {
  const { error } = await requireUser(["admin"]);
  if (error) return error;

  const body = await request.json();
  const parsed = adminActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid admin action payload." },
      { status: 400 }
    );
  }

  switch (parsed.data.action) {
    case "approve_restaurant": {
      const restaurant = await updateRestaurant(parsed.data.restaurantId, {
        isApproved: parsed.data.isApproved,
      });
      return NextResponse.json({ restaurant });
    }
    case "update_pricing": {
      const pricingSettings = await updatePricingSettings({
        freeDeliveryThresholdPaise: parsed.data.freeDeliveryThresholdPaise,
        deliveryFeePaise: parsed.data.deliveryFeePaise,
        platformFeePaise: parsed.data.platformFeePaise,
        defaultTaxRateBps: parsed.data.defaultTaxRateBps,
      });
      return NextResponse.json({ pricingSettings });
    }
    case "toggle_user_active": {
      const profile = await updateProfile(parsed.data.userId, {
        isActive: parsed.data.isActive,
      });
      return NextResponse.json({ profile });
    }
    case "verify_delivery_partner": {
      const partner = await toggleDeliveryPartnerStatus(parsed.data.partnerId, {
        isVerified: parsed.data.isVerified,
      });
      return NextResponse.json({ partner });
    }
    case "assign_delivery_partner": {
      const order = await updateOrderStatus(
        parsed.data.orderId,
        "ready_for_pickup",
        {
          note: "Delivery partner assigned by admin.",
          actorRole: "admin",
          deliveryPartnerId: parsed.data.deliveryPartnerId,
        }
      );
      return NextResponse.json({ order });
    }
  }
}
