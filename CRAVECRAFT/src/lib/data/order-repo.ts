import crypto from "crypto";
import type {
  AIConversation,
  AIMessage,
  Address,
  Cart,
  Complaint,
  DeliveryPartner,
  Favorite,
  NotificationItem,
  Order,
  OrderStatus,
  OrderStatusEvent,
  PaymentMethod,
  PaymentStatus,
  PricingLineItem,
  Profile,
  UserRole,
} from "@/types/domain";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getDemoDb, persistDemoDb } from "@/lib/data/demo-store";
import { calculateOrderPricing } from "@/lib/pricing/calculator";
import {
  getCouponByCode,
  getFoodItemById,
  getPricingSettings,
  getRestaurantById,
} from "./catalog-repo";
import {
  mapAddressRow,
  mapComplaintRow,
  mapDeliveryPartnerRow,
  mapFavoriteRow,
  mapFoodItemRow,
  mapNotificationRow,
  mapOrderRow,
  mapProfileRow,
} from "./mappers";

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: "Pending Payment",
  confirmed: "Order Confirmed",
  accepted_by_restaurant: "Accepted by Restaurant",
  preparing: "Preparing Your Food",
  ready_for_pickup: "Ready for Pickup",
  picked_up: "Out for Delivery",
  delivered: "Delivered",
  rejected: "Rejected by Restaurant",
  cancelled: "Cancelled",
  payment_failed: "Payment Failed",
  refunded: "Refunded",
};

// ---------------- ADDRESSES ----------------

export async function listAddresses(userId: string): Promise<Address[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from("addresses")
        .select("*")
        .eq("user_id", userId)
        .order("is_default", { ascending: false })
        .order("created_at", { ascending: false });
      return (data ?? []).map(mapAddressRow);
    }
  }
  return getDemoDb()
    .addresses.filter((a) => a.userId === userId)
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
}

export async function createAddress(
  userId: string,
  input: Omit<Address, "id" | "userId" | "createdAt" | "updatedAt">
): Promise<Address> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error("Supabase admin client unavailable.");
    if (input.isDefault) {
      await admin
        .from("addresses")
        .update({ is_default: false })
        .eq("user_id", userId);
    }
    const { data, error } = await admin
      .from("addresses")
      .insert({
        user_id: userId,
        label: input.label,
        recipient_name: input.recipientName,
        phone: input.phone,
        line1: input.line1,
        line2: input.line2 ?? null,
        landmark: input.landmark ?? null,
        city: input.city,
        state: input.state,
        pincode: input.pincode,
        latitude: input.latitude ?? null,
        longitude: input.longitude ?? null,
        is_default: input.isDefault,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapAddressRow(data);
  }

  const db = getDemoDb();
  if (input.isDefault) {
    db.addresses.forEach((a) => {
      if (a.userId === userId) a.isDefault = false;
    });
  }
  const now = new Date().toISOString();
  const created: Address = {
    ...input,
    id: crypto.randomUUID(),
    userId,
    createdAt: now,
    updatedAt: now,
  };
  db.addresses.unshift(created);
  persistDemoDb(db);
  return created;
}

export async function deleteAddress(
  userId: string,
  addressId: string
): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return false;
    const { error } = await admin
      .from("addresses")
      .delete()
      .eq("id", addressId)
      .eq("user_id", userId);
    return !error;
  }
  const db = getDemoDb();
  const before = db.addresses.length;
  db.addresses = db.addresses.filter(
    (a) => !(a.id === addressId && a.userId === userId)
  );
  persistDemoDb(db);
  return db.addresses.length < before;
}

// ---------------- CARTS ----------------

export async function getCartForUser(userId: string): Promise<Cart> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (admin) {
      const { data: cart } = await admin
        .from("carts")
        .select("*")
        .eq("user_id", userId)
        .single();
      if (!cart) {
        return {
          id: "",
          userId,
          restaurantId: null,
          items: [],
          updatedAt: new Date().toISOString(),
        };
      }
      const { data: items } = await admin
        .from("cart_items")
        .select("*, food_items(*, restaurants(name), food_categories(name))")
        .eq("cart_id", cart.id);

      return {
        id: cart.id,
        userId: cart.user_id,
        restaurantId: cart.restaurant_id ?? null,
        items: (items ?? []).map((row) => ({
          id: row.id,
          cartId: row.cart_id,
          foodItemId: row.food_item_id,
          quantity: Number(row.quantity),
          foodItem: row.food_items ? mapFoodItemRow(row.food_items) : undefined,
        })),
        updatedAt: cart.updated_at,
      };
    }
  }

  const db = getDemoDb();
  let cart = db.carts.find((c) => c.userId === userId);
  if (!cart) {
    cart = {
      id: crypto.randomUUID(),
      userId,
      restaurantId: null,
      items: [],
      updatedAt: new Date().toISOString(),
    };
    db.carts.push(cart);
    persistDemoDb(db);
  }
  const hydratedItems = [];
  for (const item of cart.items) {
    const food = await getFoodItemById(item.foodItemId);
    hydratedItems.push({ ...item, foodItem: food ?? undefined });
  }
  return { ...cart, items: hydratedItems };
}

export async function syncCartForUser(
  userId: string,
  restaurantId: string | null,
  items: Array<{ foodItemId: string; quantity: number }>
): Promise<Cart> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error("Supabase admin client unavailable.");
    let { data: cart } = await admin
      .from("carts")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (!cart) {
      const { data: created, error } = await admin
        .from("carts")
        .insert({ user_id: userId, restaurant_id: restaurantId })
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      cart = created;
    } else {
      await admin
        .from("carts")
        .update({ restaurant_id: items.length > 0 ? restaurantId : null })
        .eq("id", cart.id);
    }

    await admin.from("cart_items").delete().eq("cart_id", cart.id);
    if (items.length > 0) {
      await admin.from("cart_items").insert(
        items.map((it) => ({
          cart_id: cart.id,
          food_item_id: it.foodItemId,
          quantity: Math.max(1, Math.min(50, Math.floor(it.quantity))),
        }))
      );
    }
    return getCartForUser(userId);
  }

  const db = getDemoDb();
  let cart = db.carts.find((c) => c.userId === userId);
  if (!cart) {
    cart = {
      id: crypto.randomUUID(),
      userId,
      restaurantId: null,
      items: [],
      updatedAt: new Date().toISOString(),
    };
    db.carts.push(cart);
  }
  cart.restaurantId = items.length > 0 ? restaurantId : null;
  cart.items = items.map((it) => ({
    id: crypto.randomUUID(),
    cartId: cart!.id,
    foodItemId: it.foodItemId,
    quantity: Math.max(1, Math.min(50, Math.floor(it.quantity))),
  }));
  cart.updatedAt = new Date().toISOString();
  persistDemoDb(db);
  return getCartForUser(userId);
}

// ---------------- ORDERS & PAYMENTS ----------------

export async function findOrderByIdempotencyKey(
  key: string
): Promise<Order | null> {
  if (!key) return null;
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return null;
    const { data } = await admin
      .from("orders")
      .select("*, order_items(*), payments(*), delivery_partners(full_name, phone)")
      .eq("idempotency_key", key)
      .single();
    return data ? mapOrderRow(data) : null;
  }
  return getDemoDb().orders.find((o) => o.idempotencyKey === key) ?? null;
}

const AUTO_LIFECYCLE_MILESTONES: Array<{
  afterSeconds: number;
  status: OrderStatus;
  label: string;
  note: string;
  actorRole: UserRole | "system";
}> = [
  {
    afterSeconds: 8,
    status: "accepted_by_restaurant",
    label: "Accepted by Restaurant",
    note: "Partner kitchen accepted your order",
    actorRole: "restaurant",
  },
  {
    afterSeconds: 20,
    status: "preparing",
    label: "Preparing",
    note: "Chefs are freshly preparing your food",
    actorRole: "restaurant",
  },
  {
    afterSeconds: 40,
    status: "ready_for_pickup",
    label: "Ready for Pickup",
    note: "Order packed & courier partner assigned",
    actorRole: "restaurant",
  },
  {
    afterSeconds: 60,
    status: "picked_up",
    label: "Picked Up",
    note: "Delivery partner picked up your order and is on the way",
    actorRole: "delivery",
  },
  {
    afterSeconds: 90,
    status: "delivered",
    label: "Delivered",
    note: "Order delivered — enjoy your meal!",
    actorRole: "delivery",
  },
];

const LIFECYCLE_RANK: Record<OrderStatus, number> = {
  pending_payment: 0,
  confirmed: 1,
  accepted_by_restaurant: 2,
  preparing: 3,
  ready_for_pickup: 4,
  picked_up: 5,
  delivered: 6,
  cancelled: 99,
  rejected: 99,
  payment_failed: 99,
  refunded: 99,
};

function syncElapsedOrderLifecycle(db: ReturnType<typeof getDemoDb>, orders: Order[]): boolean {
  const nowMs = Date.now();
  let mutated = false;

  for (const order of orders) {
    if (
      order.status === "pending_payment" ||
      order.status === "cancelled" ||
      order.status === "rejected" ||
      order.status === "delivered" ||
      order.status === "payment_failed" ||
      order.status === "refunded"
    ) {
      continue;
    }

    const confirmedEvent = order.statusTimeline.find(
      (ev) => ev.status === "confirmed"
    );
    const anchorMs = new Date(
      confirmedEvent?.timestamp ?? order.createdAt
    ).getTime();
    if (Number.isNaN(anchorMs)) continue;

    const elapsedSeconds = (nowMs - anchorMs) / 1000;
    if (elapsedSeconds < 8) continue;

    let currentRank = LIFECYCLE_RANK[order.status] ?? 0;

    for (const step of AUTO_LIFECYCLE_MILESTONES) {
      const targetRank = LIFECYCLE_RANK[step.status];
      if (elapsedSeconds < step.afterSeconds || currentRank >= targetRank) {
        continue;
      }

      const stepIso = new Date(
        Math.min(nowMs, anchorMs + step.afterSeconds * 1000)
      ).toISOString();

      order.status = step.status;
      order.updatedAt = stepIso;
      order.statusTimeline.push({
        status: step.status,
        label: step.label,
        note: step.note,
        timestamp: stepIso,
        actorRole: step.actorRole,
      });

      if (
        step.status === "ready_for_pickup" &&
        !order.deliveryPartnerId &&
        db.deliveryPartners.length > 0
      ) {
        const dp =
          db.deliveryPartners.find((d) => d.isAvailable) ??
          db.deliveryPartners[0];
        order.deliveryPartnerId = dp.id;
        order.deliveryPartnerName = dp.fullName;
        order.deliveryPartnerPhone = dp.phone;
      }

      if (step.status === "delivered") {
        if (order.paymentMethod === "cod") {
          order.paymentStatus = "captured";
        }
        if (order.deliveryPartnerId) {
          const dp = db.deliveryPartners.find(
            (d) => d.id === order.deliveryPartnerId
          );
          if (dp) {
            dp.totalDeliveries += 1;
            dp.totalEarningsPaise += 3500;
          }
        }
      }

      db.notifications.unshift({
        id: crypto.randomUUID(),
        userId: order.customerId,
        title: `Order ${order.orderNumber}: ${step.label}`,
        message: step.note,
        type: "order",
        isRead: false,
        link: `/orders/${order.id}`,
        createdAt: stepIso,
      });

      currentRank = targetRank;
      mutated = true;
    }
  }

  return mutated;
}

export async function getOrderById(id: string): Promise<Order | null> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return null;
    const { data } = await admin
      .from("orders")
      .select("*, order_items(*), payments(*), delivery_partners(full_name, phone)")
      .eq("id", id)
      .single();
    return data ? mapOrderRow(data) : null;
  }
  const db = getDemoDb();
  const order = db.orders.find((o) => o.id === id) ?? null;
  if (order && syncElapsedOrderLifecycle(db, [order])) {
    persistDemoDb(db);
  }
  return order;
}

export async function listOrders(filter?: {
  customerId?: string;
  restaurantId?: string;
  restaurantIds?: string[];
  deliveryPartnerId?: string;
  availableForPickup?: boolean;
}): Promise<Order[]> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return [];
    let query = admin
      .from("orders")
      .select("*, order_items(*), payments(*), delivery_partners(full_name, phone)")
      .order("created_at", { ascending: false });

    if (filter?.customerId) query = query.eq("customer_id", filter.customerId);
    if (filter?.restaurantId)
      query = query.eq("restaurant_id", filter.restaurantId);
    if (filter?.restaurantIds && filter.restaurantIds.length > 0)
      query = query.in("restaurant_id", filter.restaurantIds);
    if (filter?.deliveryPartnerId)
      query = query.eq("delivery_partner_id", filter.deliveryPartnerId);

    const { data } = await query;
    let rows = (data ?? []).map(mapOrderRow);
    if (filter?.availableForPickup) {
      rows = rows.filter(
        (o) => o.status === "ready_for_pickup" && !o.deliveryPartnerId
      );
    }
    return rows;
  }

  const db = getDemoDb();
  if (syncElapsedOrderLifecycle(db, db.orders)) {
    persistDemoDb(db);
  }

  return db.orders
    .filter((o) => {
      if (filter?.customerId && o.customerId !== filter.customerId) return false;
      if (filter?.restaurantId && o.restaurantId !== filter.restaurantId)
        return false;
      if (
        filter?.restaurantIds &&
        !filter.restaurantIds.includes(o.restaurantId)
      )
        return false;
      if (filter?.availableForPickup) {
        return (
          o.deliveryPartnerId === filter.deliveryPartnerId ||
          (o.status === "ready_for_pickup" && !o.deliveryPartnerId)
        );
      }
      if (
        filter?.deliveryPartnerId &&
        o.deliveryPartnerId !== filter.deliveryPartnerId
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createOrderFromServerItems(input: {
  user: Profile;
  idempotencyKey: string;
  items: Array<{ foodItemId: string; quantity: number }>;
  addressSnapshot: Order["addressSnapshot"];
  paymentMethod: PaymentMethod;
  couponCode?: string | null;
  specialInstructions?: string | null;
  razorpayOrderId?: string | null;
}): Promise<{ order: Order; duplicate: boolean }> {
  // 1. Idempotency check to prevent duplicate orders
  const existing = await findOrderByIdempotencyKey(input.idempotencyKey);
  if (existing) {
    return { order: existing, duplicate: true };
  }

  if (input.items.length === 0) {
    throw new Error("Cannot place an order with an empty cart.");
  }

  // 2. Fetch authoritative food items & restaurant from DB
  const resolvedItems = [];
  let restaurantId: string | null = null;

  for (const reqItem of input.items) {
    const qty = Math.floor(reqItem.quantity);
    if (qty <= 0 || qty > 50) {
      throw new Error("Invalid item quantity.");
    }
    const food = await getFoodItemById(reqItem.foodItemId);
    if (!food) {
      throw new Error("One or more food items were not found.");
    }
    if (!food.isAvailable) {
      throw new Error(`"${food.name}" is currently unavailable.`);
    }
    if (restaurantId && restaurantId !== food.restaurantId) {
      throw new Error(
        "All items in a single order must belong to the same restaurant."
      );
    }
    restaurantId = food.restaurantId;
    resolvedItems.push({ food, quantity: qty });
  }

  const restaurant = await getRestaurantById(restaurantId!);
  if (!restaurant || !restaurant.isApproved) {
    throw new Error("Restaurant is not currently accepting orders.");
  }
  if (!restaurant.isOpen) {
    throw new Error(`${restaurant.name} is currently closed.`);
  }

  // 3. Server-side pricing calculation (never trust browser totals!)
  const settings = await getPricingSettings();
  const coupon = input.couponCode
    ? await getCouponByCode(input.couponCode)
    : null;

  const lineItems: PricingLineItem[] = resolvedItems.map(
    ({ food, quantity }) => ({
      foodItemId: food.id,
      name: food.name,
      quantity,
      originalPricePaise: food.originalPricePaise,
      sellingPricePaise: food.sellingPricePaise,
      taxRateBps: food.taxRateBps,
    })
  );

  const pricing = calculateOrderPricing(lineItems, settings, coupon);

  const isCod = input.paymentMethod === "cod";
  const initialStatus: OrderStatus = isCod ? "confirmed" : "pending_payment";
  const initialPaymentStatus: PaymentStatus = "pending";
  const now = new Date().toISOString();
  const orderNumber = `CC-${new Date().getFullYear()}-${Math.floor(
    100000 + Math.random() * 900000
  )}`;

  const timeline: OrderStatusEvent[] = [
    {
      status: "pending_payment",
      label: isCod ? "Order Placed (Cash on Delivery)" : "Pending Payment",
      timestamp: now,
      actorRole: "customer",
    },
  ];
  if (isCod) {
    timeline.push({
      status: "confirmed",
      label: "Order Confirmed",
      note: "Cash on delivery confirmed",
      timestamp: now,
      actorRole: "system",
    });
  }

  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error("Supabase admin client unavailable.");

    const { data: orderRow, error: orderErr } = await admin
      .from("orders")
      .insert({
        order_number: orderNumber,
        idempotency_key: input.idempotencyKey,
        customer_id: input.user.id,
        customer_name: input.user.fullName || input.addressSnapshot.recipientName,
        customer_phone: input.user.phone || input.addressSnapshot.phone,
        restaurant_id: restaurant.id,
        restaurant_name: restaurant.name,
        restaurant_address: `${restaurant.address}, ${restaurant.city}`,
        address_snapshot: input.addressSnapshot,
        status: initialStatus,
        status_timeline: timeline,
        payment_method: input.paymentMethod,
        payment_status: initialPaymentStatus,
        coupon_code: pricing.appliedCouponCode ?? null,
        original_subtotal_paise: pricing.originalSubtotalPaise,
        food_subtotal_paise: pricing.foodSubtotalPaise,
        item_discount_savings_paise: pricing.itemDiscountSavingsPaise,
        additional_discount_paise: pricing.additionalDiscountPaise,
        delivery_fee_paise: pricing.deliveryFeePaise,
        platform_fee_paise: pricing.platformFeePaise,
        tax_paise: pricing.taxPaise,
        final_payable_paise: pricing.finalPayablePaise,
        special_instructions: input.specialInstructions ?? null,
      })
      .select("*")
      .single();

    if (orderErr) {
      // Check race-condition duplicate idempotency_key
      const dup = await findOrderByIdempotencyKey(input.idempotencyKey);
      if (dup) return { order: dup, duplicate: true };
      throw new Error(orderErr.message);
    }

    await admin.from("order_items").insert(
      resolvedItems.map(({ food, quantity }) => ({
        order_id: orderRow.id,
        food_item_id: food.id,
        food_name: food.name,
        food_image_url: food.imageUrl,
        dietary_type: food.dietaryType,
        quantity,
        original_price_paise: food.originalPricePaise,
        unit_price_paise: food.sellingPricePaise,
        tax_rate_bps: food.taxRateBps,
        line_total_paise: food.sellingPricePaise * quantity,
      }))
    );

    await admin.from("payments").insert({
      order_id: orderRow.id,
      user_id: input.user.id,
      provider: isCod ? "cod" : input.razorpayOrderId ? "razorpay" : "demo",
      razorpay_order_id: input.razorpayOrderId ?? null,
      amount_paise: pricing.finalPayablePaise,
      currency: "INR",
      method: input.paymentMethod,
      status: initialPaymentStatus,
    });

    if (isCod) {
      await syncCartForUser(input.user.id, null, []);
      await createNotification({
        userId: input.user.id,
        title: `Order ${orderNumber} confirmed`,
        message: `${restaurant.name} has received your order.`,
        type: "order",
        link: `/orders/${orderRow.id}`,
      });
    }

    const fullOrder = await getOrderById(orderRow.id);
    return { order: fullOrder!, duplicate: false };
  }

  // Demo mode persistence
  const db = getDemoDb();
  const orderId = crypto.randomUUID();
  const order: Order = {
    id: orderId,
    orderNumber,
    idempotencyKey: input.idempotencyKey,
    customerId: input.user.id,
    customerName: input.user.fullName || input.addressSnapshot.recipientName,
    customerPhone: input.user.phone || input.addressSnapshot.phone,
    restaurantId: restaurant.id,
    restaurantName: restaurant.name,
    restaurantAddress: `${restaurant.address}, ${restaurant.city}`,
    deliveryPartnerId: null,
    deliveryPartnerName: null,
    deliveryPartnerPhone: null,
    addressSnapshot: input.addressSnapshot,
    status: initialStatus,
    statusTimeline: timeline,
    paymentMethod: input.paymentMethod,
    paymentStatus: initialPaymentStatus,
    razorpayOrderId: input.razorpayOrderId ?? null,
    razorpayPaymentId: null,
    couponCode: pricing.appliedCouponCode ?? null,
    pricing,
    specialInstructions: input.specialInstructions ?? null,
    items: resolvedItems.map(({ food, quantity }) => ({
      id: crypto.randomUUID(),
      orderId,
      foodItemId: food.id,
      foodName: food.name,
      foodImageUrl: food.imageUrl,
      dietaryType: food.dietaryType,
      quantity,
      originalPricePaise: food.originalPricePaise,
      unitPricePaise: food.sellingPricePaise,
      taxRateBps: food.taxRateBps,
      lineTotalPaise: food.sellingPricePaise * quantity,
    })),
    createdAt: now,
    updatedAt: now,
  };

  db.orders.unshift(order);
  if (isCod) {
    if (pricing.appliedCouponCode) {
      const c = db.coupons.find((cp) => cp.code === pricing.appliedCouponCode);
      if (c) c.usedCount += 1;
    }
    db.carts = db.carts.filter((c) => c.userId !== input.user.id);
    db.notifications.unshift({
      id: crypto.randomUUID(),
      userId: input.user.id,
      title: `Order ${orderNumber} confirmed`,
      message: `${restaurant.name} has received your order.`,
      type: "order",
      isRead: false,
      link: `/orders/${order.id}`,
      createdAt: now,
    });
  }
  persistDemoDb(db);
  return { order, duplicate: false };
}

export async function updateOrderStatus(
  orderId: string,
  newStatus: OrderStatus,
  options?: {
    note?: string;
    actorRole?: UserRole | "system";
    paymentStatus?: PaymentStatus;
    razorpayPaymentId?: string;
    razorpayOrderId?: string;
    deliveryPartnerId?: string;
  }
): Promise<Order | null> {
  const now = new Date().toISOString();
  const event: OrderStatusEvent = {
    status: newStatus,
    label: ORDER_STATUS_LABELS[newStatus] ?? newStatus,
    note: options?.note,
    timestamp: now,
    actorRole: options?.actorRole ?? "system",
  };

  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return null;
    const existing = await getOrderById(orderId);
    if (!existing) return null;

    const timeline = [...existing.statusTimeline, event];
    const updates: Record<string, unknown> = {
      status: newStatus,
      status_timeline: timeline,
      updated_at: now,
    };
    if (options?.paymentStatus) updates.payment_status = options.paymentStatus;
    if (options?.deliveryPartnerId)
      updates.delivery_partner_id = options.deliveryPartnerId;

    await admin.from("orders").update(updates).eq("id", orderId);

    if (options?.paymentStatus || options?.razorpayPaymentId) {
      await admin
        .from("payments")
        .update({
          ...(options.paymentStatus ? { status: options.paymentStatus } : {}),
          ...(options.razorpayPaymentId
            ? { razorpay_payment_id: options.razorpayPaymentId }
            : {}),
          updated_at: now,
        })
        .eq("order_id", orderId);
    }

    if (newStatus === "confirmed") {
      await syncCartForUser(existing.customerId, null, []);
    }

    await createNotification({
      userId: existing.customerId,
      title: `Order ${existing.orderNumber}: ${event.label}`,
      message: options?.note || `Your order from ${existing.restaurantName} is now ${event.label.toLowerCase()}.`,
      type: "order",
      link: `/orders/${orderId}`,
    });

    return getOrderById(orderId);
  }

  const db = getDemoDb();
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) return null;

  order.status = newStatus;
  order.statusTimeline.push(event);
  order.updatedAt = now;
  if (options?.paymentStatus) order.paymentStatus = options.paymentStatus;
  if (options?.razorpayPaymentId)
    order.razorpayPaymentId = options.razorpayPaymentId;
  if (options?.deliveryPartnerId) {
    const dp = db.deliveryPartners.find(
      (d) => d.id === options.deliveryPartnerId
    );
    order.deliveryPartnerId = options.deliveryPartnerId;
    order.deliveryPartnerName = dp?.fullName ?? null;
    order.deliveryPartnerPhone = dp?.phone ?? null;
  }

  if (newStatus === "confirmed") {
    db.carts = db.carts.filter((c) => c.userId !== order.customerId);
    order.items.forEach((oi) => {
      const food = db.foodItems.find((f) => f.id === oi.foodItemId);
      if (food) food.orderCount += oi.quantity;
    });
  }

  if (newStatus === "delivered" && order.deliveryPartnerId) {
    const dp = db.deliveryPartners.find(
      (d) => d.id === order.deliveryPartnerId
    );
    if (dp) {
      dp.totalDeliveries += 1;
      dp.totalEarningsPaise += 3500;
    }
  }

  db.notifications.unshift({
    id: crypto.randomUUID(),
    userId: order.customerId,
    title: `Order ${order.orderNumber}: ${event.label}`,
    message:
      options?.note ||
      `Your order from ${order.restaurantName} is now ${event.label.toLowerCase()}.`,
    type: "order",
    isRead: false,
    link: `/orders/${order.id}`,
    createdAt: now,
  });

  persistDemoDb(db);
  return order;
}

// ---------------- DELIVERY PARTNERS ----------------

export async function getDeliveryPartnerByUserId(
  userId: string
): Promise<DeliveryPartner | null> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return null;
    const { data } = await admin
      .from("delivery_partners")
      .select("*")
      .eq("user_id", userId)
      .single();
    return data ? mapDeliveryPartnerRow(data) : null;
  }
  return getDemoDb().deliveryPartners.find((d) => d.userId === userId) ?? null;
}

export async function listDeliveryPartners(): Promise<DeliveryPartner[]> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return [];
    const { data } = await admin
      .from("delivery_partners")
      .select("*")
      .order("created_at", { ascending: false });
    return (data ?? []).map(mapDeliveryPartnerRow);
  }
  return getDemoDb().deliveryPartners;
}

export async function upsertDeliveryPartner(
  userId: string,
  input: {
    fullName: string;
    phone: string;
    vehicleType: DeliveryPartner["vehicleType"];
    vehicleNumber: string;
    isAvailable?: boolean;
    isVerified?: boolean;
    currentLatitude?: number | null;
    currentLongitude?: number | null;
  }
): Promise<DeliveryPartner> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error("Supabase admin client unavailable.");
    const existing = await getDeliveryPartnerByUserId(userId);
    if (existing) {
      const { data, error } = await admin
        .from("delivery_partners")
        .update({
          full_name: input.fullName,
          phone: input.phone,
          vehicle_type: input.vehicleType,
          vehicle_number: input.vehicleNumber,
          ...(input.isAvailable !== undefined
            ? { is_available: input.isAvailable }
            : {}),
          ...(input.isVerified !== undefined
            ? { is_verified: input.isVerified }
            : {}),
          ...(input.currentLatitude !== undefined
            ? { current_latitude: input.currentLatitude }
            : {}),
          ...(input.currentLongitude !== undefined
            ? { current_longitude: input.currentLongitude }
            : {}),
        })
        .eq("id", existing.id)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      return mapDeliveryPartnerRow(data);
    }

    const { data, error } = await admin
      .from("delivery_partners")
      .insert({
        user_id: userId,
        full_name: input.fullName,
        phone: input.phone,
        vehicle_type: input.vehicleType,
        vehicle_number: input.vehicleNumber,
        is_available: input.isAvailable ?? true,
        is_verified: input.isVerified ?? false,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapDeliveryPartnerRow(data);
  }

  const db = getDemoDb();
  const existing = db.deliveryPartners.find((d) => d.userId === userId);
  const now = new Date().toISOString();
  if (existing) {
    Object.assign(existing, {
      ...input,
      updatedAt: now,
    });
    persistDemoDb(db);
    return existing;
  }

  const created: DeliveryPartner = {
    id: crypto.randomUUID(),
    userId,
    fullName: input.fullName,
    phone: input.phone,
    vehicleType: input.vehicleType,
    vehicleNumber: input.vehicleNumber,
    isVerified: input.isVerified ?? true,
    isAvailable: input.isAvailable ?? true,
    currentLatitude: input.currentLatitude ?? null,
    currentLongitude: input.currentLongitude ?? null,
    totalDeliveries: 0,
    totalEarningsPaise: 0,
    rating: 4.9,
    createdAt: now,
    updatedAt: now,
  };
  db.deliveryPartners.push(created);
  persistDemoDb(db);
  return created;
}

export async function toggleDeliveryPartnerStatus(
  partnerId: string,
  updates: Partial<Pick<DeliveryPartner, "isAvailable" | "isVerified" | "currentLatitude" | "currentLongitude">>
): Promise<DeliveryPartner | null> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return null;
    const { data } = await admin
      .from("delivery_partners")
      .update({
        ...(updates.isAvailable !== undefined ? { is_available: updates.isAvailable } : {}),
        ...(updates.isVerified !== undefined ? { is_verified: updates.isVerified } : {}),
        ...(updates.currentLatitude !== undefined ? { current_latitude: updates.currentLatitude } : {}),
        ...(updates.currentLongitude !== undefined ? { current_longitude: updates.currentLongitude } : {}),
      })
      .eq("id", partnerId)
      .select("*")
      .single();
    return data ? mapDeliveryPartnerRow(data) : null;
  }
  const db = getDemoDb();
  const dp = db.deliveryPartners.find((d) => d.id === partnerId);
  if (!dp) return null;
  Object.assign(dp, updates, { updatedAt: new Date().toISOString() });
  persistDemoDb(db);
  return dp;
}

// ---------------- FAVORITES ----------------

export async function listFavorites(userId: string): Promise<Favorite[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from("favorites")
        .select("*")
        .eq("user_id", userId);
      return (data ?? []).map(mapFavoriteRow);
    }
  }
  return getDemoDb().favorites.filter((f) => f.userId === userId);
}

export async function toggleFavorite(
  userId: string,
  target: { restaurantId?: string; foodItemId?: string }
): Promise<{ favorited: boolean }> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error("Supabase admin client unavailable.");
    const query = admin.from("favorites").select("*").eq("user_id", userId);
    const { data: existing } = target.restaurantId
      ? await query.eq("restaurant_id", target.restaurantId).maybeSingle()
      : await query.eq("food_item_id", target.foodItemId!).maybeSingle();

    if (existing) {
      await admin.from("favorites").delete().eq("id", existing.id);
      return { favorited: false };
    }
    await admin.from("favorites").insert({
      user_id: userId,
      restaurant_id: target.restaurantId ?? null,
      food_item_id: target.foodItemId ?? null,
    });
    return { favorited: true };
  }

  const db = getDemoDb();
  const idx = db.favorites.findIndex(
    (f) =>
      f.userId === userId &&
      ((target.restaurantId && f.restaurantId === target.restaurantId) ||
        (target.foodItemId && f.foodItemId === target.foodItemId))
  );
  if (idx >= 0) {
    db.favorites.splice(idx, 1);
    persistDemoDb(db);
    return { favorited: false };
  }
  db.favorites.push({
    id: crypto.randomUUID(),
    userId,
    restaurantId: target.restaurantId ?? null,
    foodItemId: target.foodItemId ?? null,
    createdAt: new Date().toISOString(),
  });
  persistDemoDb(db);
  return { favorited: true };
}

// ---------------- NOTIFICATIONS ----------------

export async function listNotifications(
  userId: string
): Promise<NotificationItem[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(30);
      return (data ?? []).map(mapNotificationRow);
    }
  }
  return getDemoDb()
    .notifications.filter((n) => n.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createNotification(input: {
  userId: string;
  title: string;
  message: string;
  type: "order" | "offer" | "system";
  link?: string;
}): Promise<void> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (admin) {
      await admin.from("notifications").insert({
        user_id: input.userId,
        title: input.title,
        message: input.message,
        type: input.type,
        link: input.link ?? null,
      });
    }
    return;
  }
  const db = getDemoDb();
  db.notifications.unshift({
    id: crypto.randomUUID(),
    userId: input.userId,
    title: input.title,
    message: input.message,
    type: input.type,
    isRead: false,
    link: input.link ?? null,
    createdAt: new Date().toISOString(),
  });
  persistDemoDb(db);
}

export async function markNotificationsRead(userId: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (admin) {
      await admin
        .from("notifications")
        .update({ is_read: true })
        .eq("user_id", userId);
    }
    return;
  }
  const db = getDemoDb();
  db.notifications.forEach((n) => {
    if (n.userId === userId) n.isRead = true;
  });
  persistDemoDb(db);
}

// ---------------- COMPLAINTS ----------------

export async function listComplaints(userId?: string): Promise<Complaint[]> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return [];
    let query = admin
      .from("complaints")
      .select("*")
      .order("created_at", { ascending: false });
    if (userId) query = query.eq("user_id", userId);
    const { data } = await query;
    return (data ?? []).map(mapComplaintRow);
  }
  return getDemoDb()
    .complaints.filter((c) => !userId || c.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createComplaint(input: {
  orderId: string;
  orderNumber: string;
  userId: string;
  userName: string;
  subject: string;
  description: string;
}): Promise<Complaint> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error("Supabase admin client unavailable.");
    const { data, error } = await admin
      .from("complaints")
      .insert({
        order_id: input.orderId,
        order_number: input.orderNumber,
        user_id: input.userId,
        user_name: input.userName,
        subject: input.subject,
        description: input.description,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapComplaintRow(data);
  }
  const db = getDemoDb();
  const now = new Date().toISOString();
  const created: Complaint = {
    id: crypto.randomUUID(),
    orderId: input.orderId,
    orderNumber: input.orderNumber,
    userId: input.userId,
    userName: input.userName,
    subject: input.subject,
    description: input.description,
    status: "open",
    adminNote: null,
    createdAt: now,
    updatedAt: now,
  };
  db.complaints.unshift(created);
  persistDemoDb(db);
  return created;
}

export async function updateComplaint(
  id: string,
  updates: { status: Complaint["status"]; adminNote?: string | null }
): Promise<Complaint | null> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return null;
    const { data } = await admin
      .from("complaints")
      .update({
        status: updates.status,
        ...(updates.adminNote !== undefined
          ? { admin_note: updates.adminNote }
          : {}),
      })
      .eq("id", id)
      .select("*")
      .single();
    return data ? mapComplaintRow(data) : null;
  }
  const db = getDemoDb();
  const comp = db.complaints.find((c) => c.id === id);
  if (!comp) return null;
  comp.status = updates.status;
  if (updates.adminNote !== undefined) comp.adminNote = updates.adminNote;
  comp.updatedAt = new Date().toISOString();
  persistDemoDb(db);
  return comp;
}

// ---------------- PROFILES & ADMIN ----------------

export async function listProfiles(): Promise<Profile[]> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return [];
    const { data } = await admin
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });
    return (data ?? []).map(mapProfileRow);
  }
  return getDemoDb().users.map(({ passwordHash: _ignored, ...rest }) => {
    void _ignored;
    return rest;
  });
}

export async function updateProfile(
  userId: string,
  updates: Partial<Pick<Profile, "fullName" | "phone" | "isActive" | "role">>
): Promise<Profile | null> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return null;
    const payload: Record<string, unknown> = {};
    if (updates.fullName !== undefined) payload.full_name = updates.fullName;
    if (updates.phone !== undefined) payload.phone = updates.phone;
    if (updates.isActive !== undefined) payload.is_active = updates.isActive;
    if (updates.role !== undefined) payload.role = updates.role;
    const { data } = await admin
      .from("profiles")
      .update(payload)
      .eq("id", userId)
      .select("*")
      .single();
    return data ? mapProfileRow(data) : null;
  }
  const db = getDemoDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) return null;
  Object.assign(user, updates, { updatedAt: new Date().toISOString() });
  persistDemoDb(db);
  const { passwordHash: _ignored, ...safe } = user;
  void _ignored;
  return safe;
}

// ---------------- AI CONVERSATIONS ----------------

export async function saveAiTurn(input: {
  conversationId?: string | null;
  userId: string | null;
  userMessage: string;
  assistantMessage: string;
  recommendedItemIds: string[];
  recommendedRestaurantIds: string[];
}): Promise<{ conversation: AIConversation; messages: AIMessage[] }> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured() && input.userId) {
    const admin = createSupabaseAdminClient();
    if (admin) {
      let convId = input.conversationId || null;
      if (!convId) {
        const { data: conv } = await admin
          .from("ai_conversations")
          .insert({
            user_id: input.userId,
            title: input.userMessage.slice(0, 60),
          })
          .select("*")
          .single();
        convId = conv?.id ?? null;
      }
      if (convId) {
        await admin.from("ai_messages").insert([
          {
            conversation_id: convId,
            role: "user",
            content: input.userMessage,
            recommended_item_ids: [],
            recommended_restaurant_ids: [],
          },
          {
            conversation_id: convId,
            role: "assistant",
            content: input.assistantMessage,
            recommended_item_ids: input.recommendedItemIds,
            recommended_restaurant_ids: input.recommendedRestaurantIds,
          },
        ]);
        const { data: msgs } = await admin
          .from("ai_messages")
          .select("*")
          .eq("conversation_id", convId)
          .order("created_at", { ascending: true });

        return {
          conversation: {
            id: convId,
            userId: input.userId,
            title: input.userMessage.slice(0, 60),
            createdAt: now,
            updatedAt: now,
          },
          messages: (msgs ?? []).map((m) => ({
            id: m.id,
            conversationId: m.conversation_id,
            role: m.role,
            content: m.content,
            recommendedItemIds: m.recommended_item_ids ?? [],
            recommendedRestaurantIds: m.recommended_restaurant_ids ?? [],
            createdAt: m.created_at,
          })),
        };
      }
    }
  }

  const db = getDemoDb();
  let conv = input.conversationId
    ? db.aiConversations.find((c) => c.id === input.conversationId)
    : undefined;
  if (!conv) {
    conv = {
      id: crypto.randomUUID(),
      userId: input.userId,
      title: input.userMessage.slice(0, 60),
      createdAt: now,
      updatedAt: now,
    };
    db.aiConversations.unshift(conv);
  } else {
    conv.updatedAt = now;
  }

  db.aiMessages.push(
    {
      id: crypto.randomUUID(),
      conversationId: conv.id,
      role: "user",
      content: input.userMessage,
      recommendedItemIds: [],
      recommendedRestaurantIds: [],
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      conversationId: conv.id,
      role: "assistant",
      content: input.assistantMessage,
      recommendedItemIds: input.recommendedItemIds,
      recommendedRestaurantIds: input.recommendedRestaurantIds,
      createdAt: now,
    }
  );
  persistDemoDb(db);
  return {
    conversation: conv,
    messages: db.aiMessages.filter((m) => m.conversationId === conv!.id),
  };
}
