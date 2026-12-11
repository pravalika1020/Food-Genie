export type PaymentMethod =
  | "razorpay"
  | "cod"
  | "upi"
  | "card"
  | "netbanking";

export type PaymentStatus =
  | "pending"
  | "processing"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded"
  | "partially_refunded";

export type Payment = {
  _id: string;
  orderId?: string;
  userId?: string;

  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;

  amount?: number;
  currency?: string;
  method?: PaymentMethod | string;
  status?: PaymentStatus | string;

  failureReason?: string;
  refundAmount?: number;
  refundedAt?: string;

  createdAt?: string;
  updatedAt?: string;
};

export type CreatePaymentPayload = {
  orderId: string;
  amount: number;
  paymentMethod: PaymentMethod;
};

export type CreateRazorpayOrderPayload = {
  orderId: string;
};

export type VerifyPaymentPayload = {
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
};

export type RefundPaymentPayload = {
  paymentId: string;
  amount?: number;
  reason?: string;
};

export type PaymentResponse = {
  success: boolean;
  message?: string;
  payment?: Payment;
  data?: unknown;
};

export type RazorpayOrderResponse = {
  success: boolean;
  message?: string;
  orderId?: string;
  razorpayOrderId?: string;
  amount?: number;
  currency?: string;
  data?: unknown;
};

export type PaymentStatusResponse = {
  success: boolean;
  message?: string;
  status?: PaymentStatus | string;
  payment?: Payment;
  data?: unknown;
};

export type PaymentState = {
  payments: Payment[];
  selectedPayment: Payment | null;
  error: string | null;
};