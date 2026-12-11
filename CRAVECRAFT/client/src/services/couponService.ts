import api from "./api";

export type Coupon = {
  _id: string;
  code: string;
  description?: string;
  discountType?: "percentage" | "fixed";
  discountValue?: number;
  minimumOrderValue?: number;
  maximumDiscount?: number;
  expiresAt?: string;
  isActive?: boolean;
};

export type CouponResponse = {
  success: boolean;
  message?: string;
  coupon?: Coupon;
  coupons?: Coupon[];
  data?: unknown;
};

export type ValidateCouponPayload = {
  code: string;
  cartTotal: number;
  restaurantId?: string;
};

export const getCoupons = async (): Promise<CouponResponse> => {
  const response = await api.get<CouponResponse>("/coupons");

  return response.data;
};

export const getCouponById = async (
  couponId: string
): Promise<CouponResponse> => {
  const response = await api.get<CouponResponse>(
    `/coupons/${couponId}`
  );

  return response.data;
};

export const validateCoupon = async (
  payload: ValidateCouponPayload
): Promise<CouponResponse> => {
  const response = await api.post<CouponResponse>(
    "/coupons/validate",
    payload
  );

  return response.data;
};

export const applyCoupon = async (
  code: string,
  cartTotal: number
): Promise<CouponResponse> => {
  const response = await api.post<CouponResponse>(
    "/coupons/apply",
    {
      code,
      cartTotal,
    }
  );

  return response.data;
};

export const removeCoupon = async (): Promise<CouponResponse> => {
  const response = await api.delete<CouponResponse>(
    "/coupons/remove"
  );

  return response.data;
};

export default {
  getCoupons,
  getCouponById,
  validateCoupon,
  applyCoupon,
  removeCoupon,
};