export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "picked_up"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "failed";

export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded"
  | "partially_refunded";

export type PaymentMethod =
  | "razorpay"
  | "cod"
  | "upi"
  | "card"
  | "netbanking";

export type OrderItemCustomization = Record<string, unknown>;

export type OrderItem = {
  _id?: string;
  foodId: string;
  quantity: number;
  price?: number;
  name?: string;
  image?: string;
  customizations?: OrderItemCustomization;
};

export type OrderRestaurant = {
  _id?: string;
  name?: string;
  image?: string;
  logo?: string;
  address?: string;
};

export type OrderAddress = {
  _id?: string;
  fullName?: string;
  phone?: string;
  addressLine1?: string;
  addressLine2?: string;
  landmark?: string;
  city?: string;
  state?: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;
};

export type Order = {
  _id: string;
  orderNumber?: string;
  user?: string;
  restaurant?: OrderRestaurant | string;
  items: OrderItem[];
  address?: OrderAddress | string;
  subtotal?: number;
  discount?: number;
  deliveryFee?: number;
  platformFee?: number;
  total?: number;
  status?: OrderStatus | string;
  paymentStatus?: PaymentStatus | string;
  paymentMethod?: PaymentMethod | string;
  couponCode?: string;
  instructions?: string;
  estimatedDeliveryTime?: string;
  deliveredAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type CreateOrderPayload = {
  restaurantId: string;
  items: OrderItem[];
  addressId: string;
  paymentMethod: PaymentMethod | string;
  couponCode?: string;
  instructions?: string;
};

export type CancelOrderPayload = {
  reason?: string;
};

export type ReorderPayload = {
  orderId: string;
};

export type TrackOrderResponse = {
  success: boolean;
  message?: string;
  order?: Order;
  status?: OrderStatus | string;
  data?: unknown;
};

export type OrderResponse = {
  success: boolean;
  message?: string;
  order?: Order;
  data?: unknown;
};

export type OrdersResponse = {
  success: boolean;
  message?: string;
  orders?: Order[];
  total?: number;
  page?: number;
  limit?: number;
  data?: unknown;
};

export type OrderState = {
  orders: Order[];
  selectedOrder: Order | null;
  error: string | null;
};