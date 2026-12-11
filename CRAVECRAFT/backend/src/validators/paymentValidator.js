const { z } = require("zod");

const objectIdSchema = z
  .string()
  .trim()
  .regex(
    /^[a-f\d]{24}$/i,
    "Invalid MongoDB ObjectId."
  );

const positiveAmountSchema = z
  .number()
  .finite()
  .positive("Amount must be greater than zero.")
  .max(
    10000000,
    "Payment amount exceeds the allowed limit."
  );

const nonNegativeAmountSchema = z
  .number()
  .finite()
  .min(0, "Amount cannot be negative.")
  .max(
    10000000,
    "Amount exceeds the allowed limit."
  );

const paymentProviderSchema = z.enum([
  "razorpay",
  "cashfree",
  "stripe",
  "manual",
]);

const paymentMethodSchema = z.enum([
  "razorpay",
  "upi",
  "card",
  "netbanking",
  "wallet",
  "cash_on_delivery",
]);

const paymentStatusSchema = z.enum([
  "created",
  "pending",
  "authorized",
  "captured",
  "failed",
  "refunded",
  "partially_refunded",
  "cancelled",
]);

const currencySchema = z
  .string()
  .trim()
  .toUpperCase()
  .length(3)
  .default("INR");

const createPaymentSchema = z
  .object({
    orderId: objectIdSchema,

    amount: positiveAmountSchema.optional(),

    currency: currencySchema.optional(),

    provider: paymentProviderSchema
      .optional()
      .default("razorpay"),

    method: paymentMethodSchema,

    notes: z
      .record(z.string(), z.string())
      .optional(),
  })
  .strict();

const createRazorpayOrderSchema = z
  .object({
    orderId: objectIdSchema,

    amount: positiveAmountSchema.optional(),

    currency: currencySchema.optional(),

    receipt: z
      .string()
      .trim()
      .min(1)
      .max(100)
      .optional(),

    notes: z
      .record(z.string(), z.string())
      .optional(),
  })
  .strict();

const verifyRazorpayPaymentSchema = z
  .object({
    orderId: objectIdSchema,

    razorpayOrderId: z
      .string()
      .trim()
      .min(5)
      .max(100),

    razorpayPaymentId: z
      .string()
      .trim()
      .min(5)
      .max(100),

    razorpaySignature: z
      .string()
      .trim()
      .min(10)
      .max(500),
  })
  .strict();

const paymentIdSchema = z.object({
  paymentId: objectIdSchema,
});

const orderPaymentSchema = z.object({
  orderId: objectIdSchema,
});

const refundPaymentSchema = z
  .object({
    paymentId: objectIdSchema,

    amount: nonNegativeAmountSchema.optional(),

    reason: z
      .string()
      .trim()
      .min(2)
      .max(500),

    notes: z
      .record(z.string(), z.string())
      .optional(),
  })
  .strict();

const capturePaymentSchema = z
  .object({
    paymentId: objectIdSchema,

    amount: positiveAmountSchema.optional(),
  })
  .strict();

const cancelPaymentSchema = z
  .object({
    paymentId: objectIdSchema,

    reason: z
      .string()
      .trim()
      .min(2)
      .max(500)
      .optional(),
  })
  .strict();

const paymentListSchema = z
  .object({
    userId: objectIdSchema.optional(),

    orderId: objectIdSchema.optional(),

    provider: paymentProviderSchema.optional(),

    method: paymentMethodSchema.optional(),

    status: paymentStatusSchema.optional(),

    from: z
      .string()
      .datetime()
      .optional(),

    to: z
      .string()
      .datetime()
      .optional(),

    page: z.coerce
      .number()
      .int()
      .min(1)
      .default(1),

    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(100)
      .default(20),

    sort: z
      .enum([
        "newest",
        "oldest",
        "amountHigh",
        "amountLow",
      ])
      .default("newest"),
  })
  .strict()
  .superRefine((data, context) => {
    if (
      data.from &&
      data.to &&
      new Date(data.from) >
        new Date(data.to)
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["from"],
        message:
          "Start date cannot be after end date.",
      });
    }
  });

const razorpayWebhookSchema = z
  .object({
    event: z
      .string()
      .trim()
      .min(1)
      .max(100),

    payload: z.record(
      z.string(),
      z.any()
    ),

    account_id: z
      .string()
      .trim()
      .optional(),

    created_at: z
      .number()
      .int()
      .optional(),

    contains: z
      .array(z.string())
      .optional(),
  })
  .passthrough();

const webhookSignatureSchema = z
  .string()
  .trim()
  .min(10)
  .max(500);

const paymentFailureSchema = z
  .object({
    paymentId: objectIdSchema.optional(),

    orderId: objectIdSchema.optional(),

    code: z
      .string()
      .trim()
      .max(200)
      .optional(),

    description: z
      .string()
      .trim()
      .max(1000)
      .optional(),

    source: z
      .string()
      .trim()
      .max(200)
      .optional(),

    reason: z
      .string()
      .trim()
      .max(500)
      .optional(),
  })
  .strict()
  .refine(
    (data) =>
      Boolean(
        data.paymentId ||
          data.orderId
      ),
    {
      message:
        "Either paymentId or orderId is required.",
      path: ["paymentId"],
    }
  );

const normalizePaymentPayload = (
  payload = {}
) => {
  const data = {
    ...payload,
  };

  if (
    typeof data.currency ===
    "string"
  ) {
    data.currency =
      data.currency
        .trim()
        .toUpperCase();
  }

  if (
    typeof data.provider ===
    "string"
  ) {
    data.provider =
      data.provider
        .trim()
        .toLowerCase();
  }

  if (
    typeof data.method === "string"
  ) {
    data.method =
      data.method
        .trim()
        .toLowerCase();
  }

  if (
    typeof data.status === "string"
  ) {
    data.status =
      data.status
        .trim()
        .toLowerCase();
  }

  return data;
};

const validateWithSchema = (
  schema,
  payload,
  options = {}
) => {
  const normalizedPayload =
    normalizePaymentPayload(payload);

  const result = schema.safeParse(
    normalizedPayload
  );

  if (result.success) {
    return {
      success: true,
      valid: true,
      data: result.data,
      errors: [],
    };
  }

  const errors = result.error.issues.map(
    (issue) => ({
      field: issue.path.join("."),
      message: issue.message,
      code: issue.code,
    })
  );

  if (options.throwOnError) {
    const error = new Error(
      "Payment validation failed."
    );

    error.statusCode = 400;
    error.validationErrors = errors;

    throw error;
  }

  return {
    success: false,
    valid: false,
    data: null,
    errors,
  };
};

const validateCreatePayment = (
  payload,
  options = {}
) =>
  validateWithSchema(
    createPaymentSchema,
    payload,
    options
  );

const validateCreateRazorpayOrder = (
  payload,
  options = {}
) =>
  validateWithSchema(
    createRazorpayOrderSchema,
    payload,
    options
  );

const validateVerifyRazorpayPayment = (
  payload,
  options = {}
) =>
  validateWithSchema(
    verifyRazorpayPaymentSchema,
    payload,
    options
  );

const validatePaymentId = (
  payload,
  options = {}
) =>
  validateWithSchema(
    paymentIdSchema,
    payload,
    options
  );

const validateOrderPayment = (
  payload,
  options = {}
) =>
  validateWithSchema(
    orderPaymentSchema,
    payload,
    options
  );

const validateRefundPayment = (
  payload,
  options = {}
) =>
  validateWithSchema(
    refundPaymentSchema,
    payload,
    options
  );

const validateCapturePayment = (
  payload,
  options = {}
) =>
  validateWithSchema(
    capturePaymentSchema,
    payload,
    options
  );

const validateCancelPayment = (
  payload,
  options = {}
) =>
  validateWithSchema(
    cancelPaymentSchema,
    payload,
    options
  );

const validatePaymentList = (
  payload,
  options = {}
) =>
  validateWithSchema(
    paymentListSchema,
    payload,
    options
  );

const validateRazorpayWebhook = (
  payload,
  options = {}
) =>
  validateWithSchema(
    razorpayWebhookSchema,
    payload,
    options
  );

const validateWebhookSignature = (
  payload,
  options = {}
) =>
  validateWithSchema(
    z.object({
      signature: webhookSignatureSchema,
    }),
    payload,
    options
  );

const validatePaymentFailure = (
  payload,
  options = {}
) =>
  validateWithSchema(
    paymentFailureSchema,
    payload,
    options
  );

module.exports = {
  objectIdSchema,
  positiveAmountSchema,
  nonNegativeAmountSchema,

  paymentProviderSchema,
  paymentMethodSchema,
  paymentStatusSchema,
  currencySchema,

  createPaymentSchema,
  createRazorpayOrderSchema,
  verifyRazorpayPaymentSchema,
  paymentIdSchema,
  orderPaymentSchema,
  refundPaymentSchema,
  capturePaymentSchema,
  cancelPaymentSchema,
  paymentListSchema,
  razorpayWebhookSchema,
  webhookSignatureSchema,
  paymentFailureSchema,

  normalizePaymentPayload,
  validateWithSchema,

  validateCreatePayment,
  validateCreateRazorpayOrder,
  validateVerifyRazorpayPayment,
  validatePaymentId,
  validateOrderPayment,
  validateRefundPayment,
  validateCapturePayment,
  validateCancelPayment,
  validatePaymentList,
  validateRazorpayWebhook,
  validateWebhookSignature,
  validatePaymentFailure,
};