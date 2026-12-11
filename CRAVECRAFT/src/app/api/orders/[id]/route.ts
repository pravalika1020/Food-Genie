import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import { getRestaurantById } from "@/lib/data/catalog-repo";
import {
  getDeliveryPartnerByUserId,
  getOrderById,
  updateOrderStatus,
} from "@/lib/data/order-repo";
import type { OrderStatus } from "@/types/domain";

const patchOrderSchema = z.object({
  status: z.enum([
    "accepted_by_restaurant",
    "preparing",
    "ready_for_pickup",
    "picked_up",
    "delivered",
    "rejected",
    "cancelled",
    "refunded",
  ]),
  note: z.string().max(250).optional(),
  claimDelivery: z.boolean().optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requireUser();
  if (error) return error;

  const { id } = await context.params;
  const order = await getOrderById(id);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const restaurant = await getRestaurantById(order.restaurantId);
  const partner =
    user.role === "delivery"
      ? await getDeliveryPartnerByUserId(user.id)
      : null;

  const allowed =
    user.role === "admin" ||
    order.customerId === user.id ||
    restaurant?.ownerId === user.id ||
    (partner &&
      (order.deliveryPartnerId === partner.id ||
        (order.status === "ready_for_pickup" && !order.deliveryPartnerId)));

  if (!allowed) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
  }

  return NextResponse.json({ order });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requireUser();
  if (error) return error;

  const { id } = await context.params;
  const order = await getOrderById(id);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const body = await request.json();
  const parsed = patchOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid order status update." },
      { status: 400 }
    );
  }

  const targetStatus: OrderStatus = parsed.data.status;
  const restaurant = await getRestaurantById(order.restaurantId);
  const isOwner = restaurant?.ownerId === user.id;

  // Enforce strict role-based state transitions
  if (user.role === "customer") {
    if (order.customerId !== user.id || targetStatus !== "cancelled") {
      return NextResponse.json(
        { error: "Customers can only cancel their own eligible orders." },
        { status: 403 }
      );
    }
    if (
      !["pending_payment", "confirmed", "accepted_by_restaurant"].includes(
        order.status
      )
    ) {
      return NextResponse.json(
        { error: "Order is already being prepared and cannot be cancelled." },
        { status: 400 }
      );
    }
  } else if (user.role === "restaurant") {
    if (!isOwner) {
      return NextResponse.json(
        { error: "You can only update orders for your own restaurant." },
        { status: 403 }
      );
    }
    if (
      ![
        "accepted_by_restaurant",
        "preparing",
        "ready_for_pickup",
        "rejected",
      ].includes(targetStatus)
    ) {
      return NextResponse.json(
        { error: "Invalid restaurant status transition." },
        { status: 400 }
      );
    }
  } else if (user.role === "delivery") {
    const partner = await getDeliveryPartnerByUserId(user.id);
    if (!partner) {
      return NextResponse.json(
        { error: "Delivery partner profile required." },
        { status: 403 }
      );
    }
    if (!["picked_up", "delivered"].includes(targetStatus)) {
      return NextResponse.json(
        { error: "Delivery partners can only mark picked up or delivered." },
        { status: 400 }
      );
    }
    const updated = await updateOrderStatus(id, targetStatus, {
      note: parsed.data.note,
      actorRole: "delivery",
      deliveryPartnerId: partner.id,
      ...(targetStatus === "delivered" && order.paymentMethod === "cod"
        ? { paymentStatus: "captured" }
        : {}),
    });
    return NextResponse.json({ order: updated });
  } else if (user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
  }

  const updated = await updateOrderStatus(id, targetStatus, {
    note: parsed.data.note,
    actorRole: user.role,
    ...(targetStatus === "refunded" ? { paymentStatus: "refunded" } : {}),
  });

  return NextResponse.json({ order: updated });
}
