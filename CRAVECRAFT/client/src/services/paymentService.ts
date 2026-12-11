import api from "./api";

export type PaymentMethod =
  | "razorpay"
  | "cod"
  | "upi"
  | "card"
  | "netbanking";

export type CreatePaymentPayload = {
  orderId: string;
  amount: number;
  paymentMethod: PaymentMethod;
};

export type Payment = {
  _id: string;
  orderId?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  amount?: number;
  currency?: string;
  method?: string;
  status?: string;
  createdAt?: string;
};

export type PaymentResponse = {
  success: boolean;
  message?: string;
  payment?: Payment;
  data?: unknown;
};

export const createPayment = async (
  payload: CreatePaymentPayload
): Promise<PaymentResponse> => {
  const response = await api.post<PaymentResponse>(
    "/payments/create",
    payload
  );

  return response.data;
};

export const verifyPayment = async (
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
): Promise<PaymentResponse> => {
  const response = await api.post<PaymentResponse>(
    "/payments/verify",
    {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    }
  );

  return response.data;
};

export const getPaymentByOrderId = async (
  orderId: string
): Promise<PaymentResponse> => {
  const response = await api.get<PaymentResponse>(
    `/payments/order/${orderId}`
  );

  return response.data;
};

export const getPaymentStatus = async (
  paymentId: string
): Promise<PaymentResponse> => {
  const response = await api.get<PaymentResponse>(
    `/payments/${paymentId}/status`
  );

  return response.data;
};

export const createRazorpayOrder = async (
  orderId: string
): Promise<PaymentResponse> => {
  const response = await api.post<PaymentResponse>(
    "/payments/razorpay/order",
    {
      orderId,
    }
  );

  return response.data;
};

export const refundPayment = async (
  paymentId: string,
  amount?: number,
  reason?: string
): Promise<PaymentResponse> => {
  const response = await api.post<PaymentResponse>(
    `/payments/${paymentId}/refund`,
    {
      amount,
      reason,
    }
  );

  return response.data;
};

export default {
  createPayment,
  verifyPayment,
  getPaymentByOrderId,
  getPaymentStatus,
  createRazorpayOrder,
  refundPayment,
};