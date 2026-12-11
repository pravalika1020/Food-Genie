const { z } = require("zod");

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ObjectId.");

const positiveMoneySchema = z
  .number()
  .finite()
  .min(0, "Amount cannot be negative.");

const quantitySchema = z
  .number()
  .int()
  .min(1, "Quantity must be at least 1.")
  .max(100, "Quantity cannot exceed 100.");

const orderTypeSchema = z.enum([
  "delivery",
  "pickup",
]);

const paymentMethodSchema = z.enum([
  "razorpay",
  "cash_on_delivery",
  "upi",
  "card",
  "wallet",
]);

const orderStatusSchema = z.enum([
  "pending",
  "confirmed",
  "preparing",
  "ready_for_pickup",
  "picked_up",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "failed",
]);

const cancellationReasonSchema = z
  .string()
  .trim()
  .min(2, "Cancellation reason is required.")
  .max(500, "Cancellation reason cannot exceed 500 characters.");

const customizationSchema = z
  .object({
    groupId: objectIdSchema.optional(),
    groupName: z
      .string()
      .trim()
      .max(100)
      .optional(),

    optionId: objectIdSchema.optional(),
    optionName: z
      .string()
      .trim()
      .max(100)
      .optional(),

    price: positiveMoneySchema
      .optional()
      .default(0),
  })
  .strict();

const orderItemSchema = z
  .object({
    food: objectIdSchema.optional(),
    foodId: objectIdSchema.optional(),

    quantity: quantitySchema,

    customizations: z
      .array(customizationSchema)
      .max(50)
      .optional()
      .default([]),

    specialInstructions: z
      .string()
      .trim()
      .max(500)
      .optional(),
  })
  .strict()
  .superRefine((item, context) => {
    if (!item.food && !item.foodId) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["food"],
        message: "Food ID is required.",
      });
    }
  });

const deliveryAddressSchema = z
  .object({
    addressId: objectIdSchema.optional(),

    addressLine1: z
      .string()
      .trim()
      .min(3)
      .max(200)
      .optional(),

    addressLine2: z
      .string()
      .trim()
      .max(200)
      .optional(),

    landmark: z
      .string()
      .trim()
      .max(150)
      .optional(),

    area: z
      .string()
      .trim()
      .max(120)
      .optional(),

    city: z
      .string()
      .trim()
      .min(2)
      .max(100)
      .optional(),

    state: z
      .string()
      .trim()
      .min(2)
      .max(100)
      .optional(),

    pincode: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Invalid pincode.")
      .optional(),

    country: z
      .string()
      .trim()
      .max(100)
      .optional(),

    recipientName: z
      .string()
      .trim()
      .min(2)
      .max(100)
      .optional(),

    recipientPhone: z
      .string()
      .trim()
      .regex(
        /^\+?[1-9]\d{7,14}$/,
        "Invalid recipient phone number."
      )
      .optional(),

    latitude: z
      .number()
      .min(-90)
      .max(90)
      .optional(),

    longitude: z
      .number()
      .min(-180)
      .max(180)
      .optional(),
  })
  .strict();

const createOrderSchema = z
  .object({
    restaurant: objectIdSchema.optional(),
    restaurantId: objectIdSchema.optional(),

    items: z
      .array(orderItemSchema)
      .min(1, "At least one food item is required.")
      .max(100, "An order cannot contain more than 100 items."),

    orderType: orderTypeSchema
      .optional()
      .default("delivery"),

    deliveryAddress: deliveryAddressSchema
      .optional(),

    addressId: objectIdSchema.optional(),

    paymentMethod: paymentMethodSchema,

    couponCode: z
      .string()
      .trim()
      .toUpperCase()
      .max(50)
      .optional(),

    offerId: objectIdSchema.optional(),

    tip: positiveMoneySchema
      .optional()
      .default(0),

    customerNote: z
      .string()
      .trim()
      .max(1000)
      .optional(),

    deliveryInstructions: z
      .string()
      .trim()
      .max(1000)
      .optional(),

    scheduledAt: z
      .string()
      .datetime()
      .optional(),

    metadata: z
      .record(z.string(), z.any())
      .optional(),
  })
  .strict()
  .superRefine((order, context) => {
    if (
      !order.restaurant &&
      !order.restaurantId
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["restaurant"],
        message: "Restaurant ID is required.",
      });
    }

    if (
      order.orderType === "delivery" &&
      !order.deliveryAddress &&
      !order.addressId
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["deliveryAddress"],
        message:
          "Delivery address is required for delivery orders.",
      });
    }

    if (
      order.orderType === "pickup" &&
      order.deliveryAddress
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["deliveryAddress"],
        message:
          "Delivery address should not be provided for pickup orders.",
      });
    }

    const foodIds = order.items
      .map((item) =>
        item.food || item.foodId
      )
      .filter(Boolean);

    if (new Set(foodIds).size !== foodIds.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["items"],
        message:
          "Duplicate food items are not allowed. Combine quantities instead.",
      });
    }

    if (order.scheduledAt) {
      const scheduledTime =
        new Date(order.scheduledAt).getTime();

      if (
        !Number.isNaN(scheduledTime) &&
        scheduledTime <= Date.now()
      ) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["scheduledAt"],
          message:
            "Scheduled order time must be in the future.",
        });
      }
    }
  });

const updateOrderStatusSchema = z
  .object({
    status: orderStatusSchema,

    note: z
      .string()
      .trim()
      .max(500)
      .optional(),

    cancellationReason:
      cancellationReasonSchema.optional(),
  })
  .strict()
  .superRefine((data, context) => {
    if (
      data.status === "cancelled" &&
      !data.cancellationReason
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cancellationReason"],
        message:
          "Cancellation reason is required when cancelling an order.",
      });
    }
  });

const cancelOrderSchema = z
  .object({
    reason: cancellationReasonSchema,
  })
  .strict();

const orderIdSchema = z.object({
  orderId: objectIdSchema,
});

const orderNumberSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .min(3)
    .max(50)
    .regex(
      /^[A-Za-z0-9_-]+$/,
      "Invalid order number."
    ),
});

const assignDeliveryPartnerSchema = z
  .object({
    deliveryPartnerId: objectIdSchema,
  })
  .strict();

const reorderSchema = z
  .object({
    orderId: objectIdSchema,

    paymentMethod:
      paymentMethodSchema.optional(),

    deliveryAddress: deliveryAddressSchema
      .optional(),

    addressId: objectIdSchema.optional(),

    tip: positiveMoneySchema
      .optional()
      .default(0),

    customerNote: z
      .string()
      .trim()
      .max(1000)
      .optional(),

    deliveryInstructions: z
      .string()
      .trim()
      .max(1000)
      .optional(),
  })
  .strict();

const orderListSchema = z
  .object({
    status: orderStatusSchema.optional(),

    restaurantId:
      objectIdSchema.optional(),

    userId: objectIdSchema.optional(),

    deliveryPartnerId:
      objectIdSchema.optional(),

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
      .optional()
      .default(1),

    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(100)
      .optional()
      .default(20),

    sort: z
      .enum([
        "newest",
        "oldest",
        "amountHigh",
        "amountLow",
      ])
      .optional()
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

const trackOrderSchema = z
  .object({
    orderId: objectIdSchema.optional(),
    orderNumber: z
      .string()
      .trim()
      .min(3)
      .max(50)
      .optional(),
  })
  .strict()
  .refine(
    (data) =>
      Boolean(
        data.orderId || data.orderNumber
      ),
    {
      message:
        "Either orderId or orderNumber is required.",
      path: ["orderId"],
    }
  );

const rateOrderSchema = z
  .object({
    rating: z
      .number()
      .int()
      .min(1)
      .max(5),

    comment: z
      .string()
      .trim()
      .max(2000)
      .optional(),

    foodRatings: z
      .array(
        z.object({
          foodId: objectIdSchema,
          rating: z
            .number()
            .int()
            .min(1)
            .max(5),
        })
      )
      .max(100)
      .optional(),
  })
  .strict();

const normalizeOrderPayload = (
  payload = {}
) => {
  const data = {
    ...payload,
  };

  if (
    data.restaurantId &&
    !data.restaurant
  ) {
    data.restaurant =
      data.restaurantId;
  }

  if (Array.isArray(data.items)) {
    data.items = data.items.map(
      (item) => {
        const normalized = {
          ...item,
        };

        if (
          normalized.foodId &&
          !normalized.food
        ) {
          normalized.food =
            normalized.foodId;
        }

        if (
          Array.isArray(
            normalized.customizations
          )
        ) {
          normalized.customizations =
            normalized.customizations.map(
              (customization) => ({
                ...customization,
                price:
                  customization.price ===
                  undefined
                    ? 0
                    : Number(
                        customization.price
                      ),
              })
            );
        }

        return normalized;
      }
    );
  }

  if (
    typeof data.couponCode ===
    "string"
  ) {
    data.couponCode =
      data.couponCode
        .trim()
        .toUpperCase();
  }

  return data;
};

const validateWithSchema = (
  schema,
  payload,
  options = {}
) => {
  const normalizedPayload =
    normalizeOrderPayload(payload);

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
      "Order validation failed."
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

const validateCreateOrder = (
  payload,
  options = {}
) =>
  validateWithSchema(
    createOrderSchema,
    payload,
    options
  );

const validateUpdateOrderStatus = (
  payload,
  options = {}
) =>
  validateWithSchema(
    updateOrderStatusSchema,
    payload,
    options
  );

const validateCancelOrder = (
  payload,
  options = {}
) =>
  validateWithSchema(
    cancelOrderSchema,
    payload,
    options
  );

const validateOrderId = (
  payload,
  options = {}
) =>
  validateWithSchema(
    orderIdSchema,
    payload,
    options
  );

const validateOrderNumber = (
  payload,
  options = {}
) =>
  validateWithSchema(
    orderNumberSchema,
    payload,
    options
  );

const validateAssignDeliveryPartner = (
  payload,
  options = {}
) =>
  validateWithSchema(
    assignDeliveryPartnerSchema,
    payload,
    options
  );

const validateReorder = (
  payload,
  options = {}
) =>
  validateWithSchema(
    reorderSchema,
    payload,
    options
  );

const validateOrderList = (
  payload,
  options = {}
) =>
  validateWithSchema(
    orderListSchema,
    payload,
    options
  );

const validateTrackOrder = (
  payload,
  options = {}
) =>
  validateWithSchema(
    trackOrderSchema,
    payload,
    options
  );

const validateRateOrder = (
  payload,
  options = {}
) =>
  validateWithSchema(
    rateOrderSchema,
    payload,
    options
  );

module.exports = {
  objectIdSchema,
  positiveMoneySchema,
  quantitySchema,
  orderTypeSchema,
  paymentMethodSchema,
  orderStatusSchema,
  cancellationReasonSchema,

  customizationSchema,
  orderItemSchema,
  deliveryAddressSchema,

  createOrderSchema,
  updateOrderStatusSchema,
  cancelOrderSchema,
  orderIdSchema,
  orderNumberSchema,
  assignDeliveryPartnerSchema,
  reorderSchema,
  orderListSchema,
  trackOrderSchema,
  rateOrderSchema,

  normalizeOrderPayload,
  validateWithSchema,

  validateCreateOrder,
  validateUpdateOrderStatus,
  validateCancelOrder,
  validateOrderId,
  validateOrderNumber,
  validateAssignDeliveryPartner,
  validateReorder,
  validateOrderList,
  validateTrackOrder,
  validateRateOrder,
};