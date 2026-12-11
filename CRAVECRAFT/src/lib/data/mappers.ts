import type {
  Address,
  Complaint,
  Coupon,
  DeliveryPartner,
  Favorite,
  FoodCategory,
  FoodItem,
  NotificationItem,
  Offer,
  Order,
  OrderItem,
  OrderStatusEvent,
  PricingBreakdown,
  PricingSettings,
  Profile,
  Restaurant,
  Review,
} from "@/types/domain";
import { calculateDiscountPercent } from "@/lib/pricing/calculator";

/* eslint-disable @typescript-eslint/no-explicit-any */

export function mapProfileRow(row: any): Profile {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name ?? "",
    phone: row.phone ?? "",
    role: row.role,
    avatarUrl: row.avatar_url ?? null,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapAddressRow(row: any): Address {
  return {
    id: row.id,
    userId: row.user_id,
    label: row.label,
    recipientName: row.recipient_name,
    phone: row.phone,
    line1: row.line1,
    line2: row.line2 ?? null,
    landmark: row.landmark ?? null,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
    latitude: row.latitude ?? null,
    longitude: row.longitude ?? null,
    isDefault: Boolean(row.is_default),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapCategoryRow(row: any): FoodCategory {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description ?? "",
    imageUrl: row.image_url ?? "",
    sortOrder: Number(row.sort_order ?? 0),
    isActive: Boolean(row.is_active),
  };
}

export function mapRestaurantRow(row: any): Restaurant {
  return {
    id: row.id,
    ownerId: row.owner_id ?? "",
    name: row.name,
    slug: row.slug,
    description: row.description ?? "",
    cuisines: Array.isArray(row.cuisines) ? row.cuisines : [],
    address: row.address,
    city: row.city,
    area: row.area,
    phone: row.phone,
    imageUrl: row.image_url,
    bannerUrl: row.banner_url ?? null,
    rating: Number(row.rating ?? 4.2),
    reviewCount: Number(row.review_count ?? 0),
    deliveryTimeMins: Number(row.delivery_time_mins ?? 30),
    isVegOnly: Boolean(row.is_veg_only),
    isApproved: Boolean(row.is_approved),
    isOpen: Boolean(row.is_open),
    isDemo: Boolean(row.is_demo),
    latitude: row.latitude ?? null,
    longitude: row.longitude ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapFoodItemRow(row: any): FoodItem {
  const original = Number(row.original_price_paise);
  const selling = Number(row.selling_price_paise);
  return {
    id: row.id,
    restaurantId: row.restaurant_id,
    restaurantName: row.restaurants?.name ?? row.restaurant_name,
    categoryId: row.category_id,
    categoryName: row.food_categories?.name ?? row.category_name,
    name: row.name,
    slug: row.slug,
    description: row.description ?? "",
    imageUrl: row.image_url,
    dietaryType: row.dietary_type,
    originalPricePaise: original,
    sellingPricePaise: selling,
    discountPercent:
      typeof row.discount_percent === "number"
        ? row.discount_percent
        : calculateDiscountPercent(original, selling),
    taxRateBps: Number(row.tax_rate_bps ?? 500),
    ingredients: Array.isArray(row.ingredients) ? row.ingredients : [],
    spiceLevel: row.spice_level ?? "medium",
    calories: row.calories ?? null,
    servings: Number(row.servings ?? 1),
    rating: Number(row.rating ?? 4.3),
    reviewCount: Number(row.review_count ?? 0),
    orderCount: Number(row.order_count ?? 0),
    isAvailable: Boolean(row.is_available),
    isTrending: Boolean(row.is_trending),
    isRecommended: Boolean(row.is_recommended),
    isDemo: Boolean(row.is_demo),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapPricingSettingsRow(row: any): PricingSettings {
  return {
    freeDeliveryThresholdPaise: Number(row.free_delivery_threshold_paise ?? 9900),
    deliveryFeePaise: Number(row.delivery_fee_paise ?? 2900),
    platformFeePaise: Number(row.platform_fee_paise ?? 500),
    defaultTaxRateBps: Number(row.default_tax_rate_bps ?? 500),
  };
}

export function mapCouponRow(row: any): Coupon {
  return {
    id: row.id,
    code: row.code,
    title: row.title,
    description: row.description ?? "",
    discountType: row.discount_type,
    discountValue: Number(row.discount_value),
    minOrderPaise: Number(row.min_order_paise ?? 0),
    maxDiscountPaise: Number(row.max_discount_paise ?? 0),
    usageLimit: Number(row.usage_limit ?? 0),
    usedCount: Number(row.used_count ?? 0),
    isActive: Boolean(row.is_active),
    validUntil: row.valid_until,
  };
}

export function mapOfferRow(row: any): Offer {
  return {
    id: row.id,
    restaurantId: row.restaurant_id ?? null,
    restaurantName: row.restaurants?.name ?? null,
    title: row.title,
    description: row.description ?? "",
    discountType: row.discount_type,
    discountValue: Number(row.discount_value),
    minOrderPaise: Number(row.min_order_paise ?? 0),
    maxDiscountPaise: Number(row.max_discount_paise ?? 0),
    badgeText: row.badge_text ?? "OFFER",
    isActive: Boolean(row.is_active),
    validUntil: row.valid_until,
  };
}

export function mapOrderItemRow(row: any): OrderItem {
  return {
    id: row.id,
    orderId: row.order_id,
    foodItemId: row.food_item_id,
    foodName: row.food_name,
    foodImageUrl: row.food_image_url,
    dietaryType: row.dietary_type,
    quantity: Number(row.quantity),
    originalPricePaise: Number(row.original_price_paise),
    unitPricePaise: Number(row.unit_price_paise),
    taxRateBps: Number(row.tax_rate_bps ?? 500),
    lineTotalPaise: Number(row.line_total_paise),
  };
}

export function mapOrderRow(row: any): Order {
  const foodSubtotalPaise = Number(row.food_subtotal_paise);
  const deliveryFeePaise = Number(row.delivery_fee_paise);
  const isFreeDelivery = deliveryFeePaise === 0 && foodSubtotalPaise > 0;
  const pricing: PricingBreakdown = {
    originalSubtotalPaise: Number(row.original_subtotal_paise),
    foodSubtotalPaise,
    itemDiscountSavingsPaise: Number(row.item_discount_savings_paise ?? 0),
    additionalDiscountPaise: Number(row.additional_discount_paise ?? 0),
    deliveryFeePaise,
    isFreeDelivery,
    amountNeededForFreeDeliveryPaise: isFreeDelivery ? 0 : Math.max(0, 9900 - foodSubtotalPaise),
    platformFeePaise: Number(row.platform_fee_paise),
    taxPaise: Number(row.tax_paise),
    finalPayablePaise: Number(row.final_payable_paise),
    totalSavingsPaise:
      Number(row.item_discount_savings_paise ?? 0) +
      Number(row.additional_discount_paise ?? 0) +
      (isFreeDelivery ? 2900 : 0),
    appliedCouponCode: row.coupon_code ?? null,
  };

  return {
    id: row.id,
    orderNumber: row.order_number,
    idempotencyKey: row.idempotency_key,
    customerId: row.customer_id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    restaurantId: row.restaurant_id,
    restaurantName: row.restaurant_name,
    restaurantAddress: row.restaurant_address,
    deliveryPartnerId: row.delivery_partner_id ?? null,
    deliveryPartnerName: row.delivery_partners?.full_name ?? null,
    deliveryPartnerPhone: row.delivery_partners?.phone ?? null,
    addressSnapshot: row.address_snapshot,
    status: row.status,
    statusTimeline: (row.status_timeline ?? []) as OrderStatusEvent[],
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    razorpayOrderId: row.payments?.razorpay_order_id ?? null,
    razorpayPaymentId: row.payments?.razorpay_payment_id ?? null,
    couponCode: row.coupon_code ?? null,
    pricing,
    specialInstructions: row.special_instructions ?? null,
    items: Array.isArray(row.order_items)
      ? row.order_items.map(mapOrderItemRow)
      : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapDeliveryPartnerRow(row: any): DeliveryPartner {
  return {
    id: row.id,
    userId: row.user_id,
    fullName: row.full_name,
    phone: row.phone,
    vehicleType: row.vehicle_type,
    vehicleNumber: row.vehicle_number ?? "",
    isVerified: Boolean(row.is_verified),
    isAvailable: Boolean(row.is_available),
    currentLatitude: row.current_latitude ?? null,
    currentLongitude: row.current_longitude ?? null,
    totalDeliveries: Number(row.total_deliveries ?? 0),
    totalEarningsPaise: Number(row.total_earnings_paise ?? 0),
    rating: Number(row.rating ?? 4.8),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapReviewRow(row: any): Review {
  return {
    id: row.id,
    userId: row.user_id,
    userName: row.user_name,
    restaurantId: row.restaurant_id,
    foodItemId: row.food_item_id ?? null,
    orderId: row.order_id ?? null,
    rating: Number(row.rating),
    comment: row.comment ?? "",
    createdAt: row.created_at,
  };
}

export function mapFavoriteRow(row: any): Favorite {
  return {
    id: row.id,
    userId: row.user_id,
    restaurantId: row.restaurant_id ?? null,
    foodItemId: row.food_item_id ?? null,
    createdAt: row.created_at,
  };
}

export function mapNotificationRow(row: any): NotificationItem {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    message: row.message,
    type: row.type,
    isRead: Boolean(row.is_read),
    link: row.link ?? null,
    createdAt: row.created_at,
  };
}

export function mapComplaintRow(row: any): Complaint {
  return {
    id: row.id,
    orderId: row.order_id,
    orderNumber: row.order_number,
    userId: row.user_id,
    userName: row.user_name,
    subject: row.subject,
    description: row.description,
    status: row.status,
    adminNote: row.admin_note ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
