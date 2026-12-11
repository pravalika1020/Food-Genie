export type CartCustomization = Record<string, unknown>;

export type CartItem = {
  _id?: string;
  foodId: string;
  quantity: number;
  price?: number;
  name?: string;
  image?: string;
  customizations?: CartCustomization;
};

export type CartRestaurant = {
  _id?: string;
  name?: string;
  image?: string;
  logo?: string;
  deliveryTime?: number;
  deliveryFee?: number;
};

export type Cart = {
  _id: string;
  user?: string;
  restaurant?: CartRestaurant | string;
  items: CartItem[];
  subtotal?: number;
  discount?: number;
  deliveryFee?: number;
  platformFee?: number;
  total?: number;
  couponCode?: string;
  coupon?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type AddToCartPayload = {
  foodId: string;
  quantity: number;
  customizations?: CartCustomization;
};

export type UpdateCartItemPayload = {
  foodId: string;
  quantity: number;
  customizations?: CartCustomization;
};

export type ApplyCouponPayload = {
  couponCode: string;
};

export type CartResponse = {
  success: boolean;
  message?: string;
  cart?: Cart;
  data?: Cart | unknown;
};

export type CartState = {
  cart: Cart | null;
  error: string | null;
};