export type UserRole = "customer" | "restaurant" | "delivery" | "admin";

export type OrderStatus =
  | "pending_payment"
  | "confirmed"
  | "accepted_by_restaurant"
  | "preparing"
  | "ready_for_pickup"
  | "picked_up"
  | "delivered"
  | "rejected"
  | "cancelled"
  | "payment_failed"
  | "refunded";

export type PaymentMethod = "razorpay" | "upi" | "card" | "netbanking" | "cod";

export type PaymentStatus =
  | "pending"
  | "authorized"
  | "captured"
  | "failed"
  | "refunded";

export type DietaryType = "veg" | "non_veg" | "egg";

export interface Profile {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
  avatarUrl?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  id: string;
  userId: string;
  label: string;
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string | null;
  landmark?: string | null;
  city: string;
  state: string;
  pincode: string;
  latitude?: number | null;
  longitude?: number | null;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Restaurant {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  description: string;
  cuisines: string[];
  address: string;
  city: string;
  area: string;
  phone: string;
  imageUrl: string;
  bannerUrl?: string | null;
  rating: number;
  reviewCount: number;
  deliveryTimeMins: number;
  isVegOnly: boolean;
  isApproved: boolean;
  isOpen: boolean;
  isDemo: boolean;
  latitude?: number | null;
  longitude?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface FoodCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
}

export interface FoodItem {
  id: string;
  restaurantId: string;
  restaurantName?: string;
  categoryId: string;
  categoryName?: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  dietaryType: DietaryType;
  originalPricePaise: number;
  sellingPricePaise: number;
  discountPercent: number;
  taxRateBps: number; // 500 = 5% GST
  ingredients: string[];
  spiceLevel: "mild" | "medium" | "spicy";
  calories?: number | null;
  servings: number;
  rating: number;
  reviewCount: number;
  orderCount: number;
  isAvailable: boolean;
  isTrending: boolean;
  isRecommended: boolean;
  isDemo: boolean;
  catalogCode?: string;
  isCatalogVariant?: boolean;
  famousCities?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  id: string;
  cartId: string;
  foodItemId: string;
  quantity: number;
  foodItem?: FoodItem;
}

export interface Cart {
  id: string;
  userId: string;
  restaurantId: string | null;
  items: CartItem[];
  updatedAt: string;
}

export interface PricingSettings {
  freeDeliveryThresholdPaise: number; // 9900 (₹99)
  deliveryFeePaise: number; // default 2900 (₹29)
  platformFeePaise: number; // 200 (₹2 per order)
  defaultTaxRateBps: number; // 500 (5%)
}

export interface PricingLineItem {
  foodItemId: string;
  name: string;
  quantity: number;
  originalPricePaise: number;
  sellingPricePaise: number;
  taxRateBps: number;
}

export interface PricingBreakdown {
  originalSubtotalPaise: number;
  foodSubtotalPaise: number;
  itemDiscountSavingsPaise: number;
  additionalDiscountPaise: number;
  deliveryFeePaise: number;
  isFreeDelivery: boolean;
  amountNeededForFreeDeliveryPaise: number;
  platformFeePaise: number;
  taxPaise: number;
  finalPayablePaise: number;
  totalSavingsPaise: number;
  appliedCouponCode?: string | null;
}

export interface Offer {
  id: string;
  restaurantId?: string | null;
  restaurantName?: string | null;
  title: string;
  description: string;
  discountType: "percent" | "flat";
  discountValue: number; // percent (e.g. 20) or paise (e.g. 5000)
  minOrderPaise: number;
  maxDiscountPaise: number;
  badgeText: string;
  isActive: boolean;
  validUntil: string;
}

export interface Coupon {
  id: string;
  code: string;
  title: string;
  description: string;
  discountType: "percent" | "flat";
  discountValue: number; // percent or paise
  minOrderPaise: number;
  maxDiscountPaise: number;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
  validUntil: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  foodItemId: string;
  foodName: string;
  foodImageUrl: string;
  dietaryType: DietaryType;
  quantity: number;
  originalPricePaise: number;
  unitPricePaise: number;
  taxRateBps: number;
  lineTotalPaise: number;
}

export interface OrderStatusEvent {
  status: OrderStatus;
  label: string;
  note?: string;
  timestamp: string;
  actorRole?: UserRole | "system";
}

export interface Order {
  id: string;
  orderNumber: string;
  idempotencyKey: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  restaurantId: string;
  restaurantName: string;
  restaurantAddress: string;
  deliveryPartnerId?: string | null;
  deliveryPartnerName?: string | null;
  deliveryPartnerPhone?: string | null;
  addressSnapshot: {
    label: string;
    recipientName: string;
    phone: string;
    line1: string;
    line2?: string | null;
    landmark?: string | null;
    city: string;
    state: string;
    pincode: string;
    latitude?: number | null;
    longitude?: number | null;
  };
  status: OrderStatus;
  statusTimeline: OrderStatusEvent[];
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  couponCode?: string | null;
  pricing: PricingBreakdown;
  specialInstructions?: string | null;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface DeliveryPartner {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  vehicleType: "bike" | "scooter" | "ev" | "bicycle";
  vehicleNumber: string;
  isVerified: boolean;
  isAvailable: boolean;
  currentLatitude?: number | null;
  currentLongitude?: number | null;
  totalDeliveries: number;
  totalEarningsPaise: number;
  rating: number;
  createdAt: string;
  updatedAt: string;
}

export interface DeliveryAssignment {
  id: string;
  orderId: string;
  deliveryPartnerId: string;
  status: "assigned" | "picked_up" | "delivered" | "reassigned";
  deliveryEarningPaise: number;
  assignedAt: string;
  pickedUpAt?: string | null;
  deliveredAt?: string | null;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  restaurantId: string;
  foodItemId?: string | null;
  orderId?: string | null;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Favorite {
  id: string;
  userId: string;
  restaurantId?: string | null;
  foodItemId?: string | null;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "order" | "offer" | "system";
  isRead: boolean;
  link?: string | null;
  createdAt: string;
}

export interface Complaint {
  id: string;
  orderId: string;
  orderNumber: string;
  userId: string;
  userName: string;
  subject: string;
  description: string;
  status: "open" | "in_review" | "resolved" | "refunded";
  adminNote?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AIConversation {
  id: string;
  userId: string | null;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface AIMessage {
  id: string;
  conversationId: string;
  role: "user" | "assistant";
  content: string;
  recommendedItemIds: string[];
  recommendedRestaurantIds: string[];
  createdAt: string;
}
