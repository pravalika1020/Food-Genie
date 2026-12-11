import api from "./api";

export type OrderItem = {
  foodId: string;
  quantity: number;
  price?: number;
  customizations?: Record<string, unknown>;
};

export type CreateOrderPayload = {
  restaurantId: string;
  items: OrderItem[];
  addressId: string;
  paymentMethod: string;
  couponCode?: string;
  instructions?: string;
};

export type Order = {
  _id: string;
  orderNumber?: string;
  restaurant?: unknown;
  items: OrderItem[];
  subtotal?: number;
  discount?: number;
  deliveryFee?: number;
  platformFee?: number;
  total?: number;
  status?: string;
  paymentStatus?: string;
  createdAt?: string;
};

export type OrderResponse = {
  success: boolean;
  message?: string;
  order?: Order;
  orders?: Order[];
  data?: unknown;
};

export const createOrder = async (
  payload: CreateOrderPayload
): Promise<OrderResponse> => {
  const response = await api.post<OrderResponse>(
    "/orders",
    payload
  );

  return response.data;
};

export const getOrders = async (): Promise<OrderResponse> => {
  const response = await api.get<OrderResponse>(
    "/orders"
  );

  return response.data;
};

export const getOrderById = async (
  orderId: string
): Promise<OrderResponse> => {
  const response = await api.get<OrderResponse>(
    `/orders/${orderId}`
  );

  return response.data;
};

export const cancelOrder = async (
  orderId: string,
  reason?: string
): Promise<OrderResponse> => {
  const response = await api.patch<OrderResponse>(
    `/orders/${orderId}/cancel`,
    {
      reason,
    }
  );

  return response.data;
};

export const trackOrder = async (
  orderId: string
): Promise<OrderResponse> => {
  const response = await api.get<OrderResponse>(
    `/orders/${orderId}/track`
  );

  return response.data;
};

export const reorder = async (
  orderId: string
): Promise<OrderResponse> => {
  const response = await api.post<OrderResponse>(
    `/orders/${orderId}/reorder`
  );

  return response.data;
};

export default {
  createOrder,
  getOrders,
  getOrderById,
  cancelOrder,
  trackOrder,
  reorder,
};