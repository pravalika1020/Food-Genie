import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import { listRestaurants } from "@/lib/data/catalog-repo";
import {
  createOrderFromServerItems,
  findOrderByIdempotencyKey,
  getDeliveryPartnerByUserId,
  listOrders,
} from "@/lib/data/order-repo";
import { createGatewayOrder } from "@/lib/payments/razorpay";
import { validateIndianAddressInput } from "@/lib/locations/address-validation";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { sanitizeText } from "@/lib/security/sanitize";

const createOrderSchema = z.object({
  idempotencyKey: z.string().min(8).max(120).optional(),
  items: z
    .array(
      z.object({
        foodItemId: z.string().min(1),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1),
  addressSnapshot: z.object({
    label: z.string().min(1).max(40),
    recipientName: z.string().min(2).max(100),
    phone: z.string().min(8).max(20),
    line1: z.string().min(6).max(200),
    line2: z.string().max(150).optional().nullable(),
    landmark: z.string().max(150).optional().nullable(),
    city: z.string().min(2).max(80),
    state: z.string().min(2).max(80),
    pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit Indian pincode"),
    latitude: z.number().optional().nullable(),
    longitude: z.number().optional().nullable(),
  }),
  paymentMethod: z.enum(["razorpay", "upi", "card", "netbanking", "cod"]),
  couponCode: z.string().max(30).optional().nullable(),
  specialInstructions: z.string().max(300).optional().nullable(),
});

export async function GET(request: Request) {
  const { user, error } = await requireUser();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope");

  if (user.role === "admin" && scope === "all") {
    const orders = await listOrders();
    return NextResponse.json({ orders });
  }

  if (
    (user.role === "restaurant" || user.role === "admin") &&
    scope === "restaurant"
  ) {
    const rests = await listRestaurants({
      ownerId: user.role === "admin" ? undefined : user.id,
      includeUnapproved: true,
    });
    const restaurantIds = rests.map((r) => r.id);
    if (restaurantIds.length === 0) {
      return NextResponse.json({ orders: [] });
    }
    const orders = await listOrders({ restaurantIds });
    return NextResponse.json({ orders });
  }

  if (
    (user.role === "delivery" || user.role === "admin") &&
    scope === "delivery"
  ) {
    const partner = await getDeliveryPartnerByUserId(user.id);
    if (!partner && user.role !== "admin") {
      return NextResponse.json({ orders: [] });
    }
    const orders = await listOrders({
      deliveryPartnerId: partner?.id,
      availableForPickup: true,
    });
    return NextResponse.json({ orders });
  }

  const orders = await listOrders({ customerId: user.id });
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const { user, error } = await requireUser();
  if (error) return error;

  const ip = getClientIp(request);
  const rl = checkRateLimit(`order:${user.id}:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many checkout requests. Please wait a moment." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout request." },
        { status: 400 }
      );
    }

    const addressCheck = validateIndianAddressInput(parsed.data.addressSnapshot);
    if (!addressCheck.valid) {
      return NextResponse.json(
        { error: addressCheck.error },
        { status: 400 }
      );
    }

    const idempotencyKey =
      parsed.data.idempotencyKey || crypto.randomUUID();

    // Return existing order if idempotencyKey already processed
    const existing = await findOrderByIdempotencyKey(idempotencyKey);
    if (existing) {
      return NextResponse.json({
        order: existing,
        duplicate: true,
        paymentGateway:
          existing.paymentMethod === "cod"
            ? null
            : {
                mode: existing.razorpayOrderId?.startsWith("order_demo_")
                  ? "demo"
                  : "razorpay",
                gatewayOrderId: existing.razorpayOrderId,
                keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || null,
                amountPaise: existing.pricing.finalPayablePaise,
                currency: "INR",
              },
      });
    }

    // Create order first using server-calculated pricing and validated Indian address
    const { order } = await createOrderFromServerItems({
      user,
      idempotencyKey,
      items: parsed.data.items,
      addressSnapshot: addressCheck.data,
      paymentMethod: parsed.data.paymentMethod,
      couponCode: parsed.data.couponCode ?? null,
      specialInstructions: parsed.data.specialInstructions
        ? sanitizeText(parsed.data.specialInstructions, 300)
        : null,
    });

    let paymentGateway = null;
    if (parsed.data.paymentMethod !== "cod") {
      paymentGateway = await createGatewayOrder({
        amountPaise: order.pricing.finalPayablePaise,
        receipt: order.orderNumber,
      });
      order.razorpayOrderId = paymentGateway.gatewayOrderId;
    }

    return NextResponse.json(
      { order, duplicate: false, paymentGateway },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create order.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
