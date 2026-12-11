import api from "./api";

export type CartItem = {
  foodId: string;
  quantity: number;
  customizations?: Record<string, unknown>;
};

export type Cart = {
  _id: string;
  restaurant?: unknown;
  items: CartItem[];
  subtotal?: number;
  discount?: number;
  deliveryFee?: number;
  platformFee?: number;
  total?: number;
};

export type CartResponse = {
  success: boolean;
  message?: string;
  cart?: Cart;
  data?: unknown;
};

export const getCart = async (): Promise<CartResponse> => {
  const response = await api.get<CartResponse>("/cart");

  return response.data;
};

export const addToCart = async (
  item: CartItem
): Promise<CartResponse> => {
  const response = await api.post<CartResponse>(
    "/cart/items",
    item
  );

  return response.data;
};

export const updateCartItem = async (
  foodId: string,
  quantity: number,
  customizations?: Record<string, unknown>
): Promise<CartResponse> => {
  const response = await api.patch<CartResponse>(
    `/cart/items/${foodId}`,
    {
      quantity,
      customizations,
    }
  );

  return response.data;
};

export const removeCartItem = async (
  foodId: string
): Promise<CartResponse> => {
  const response = await api.delete<CartResponse>(
    `/cart/items/${foodId}`
  );

  return response.data;
};

export const clearCart = async (): Promise<CartResponse> => {
  const response = await api.delete<CartResponse>(
    "/cart/clear"
  );

  return response.data;
};

export const applyCoupon = async (
  couponCode: string
): Promise<CartResponse> => {
  const response = await api.post<CartResponse>(
    "/cart/coupon",
    {
      couponCode,
    }
  );

  return response.data;
};

export const removeCoupon = async (): Promise<CartResponse> => {
  const response = await api.delete<CartResponse>(
    "/cart/coupon"
  );

  return response.data;
};

export default {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  applyCoupon,
  removeCoupon,
};