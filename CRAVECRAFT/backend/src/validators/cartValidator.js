const { z } = require("zod");

/* =========================================================
   COMMON SCHEMAS
========================================================= */

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId");

const quantitySchema = z
  .number()
  .int()
  .positive()
  .max(50, "Quantity cannot exceed 50");

const optionalObjectIdSchema = objectIdSchema.optional();


/* =========================================================
   CUSTOMIZATION SCHEMAS
========================================================= */

const customizationOptionSchema = z.object({
  optionId: objectIdSchema.optional(),

  id: objectIdSchema.optional(),

  name: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .optional(),

  quantity: z
    .number()
    .int()
    .positive()
    .max(20)
    .default(1),

  price: z
    .number()
    .finite()
    .nonnegative()
    .optional(),
});


const customizationSchema = z.object({
  groupId: objectIdSchema.optional(),

  id: objectIdSchema.optional(),

  groupName: z
    .string()
    .trim()
    .max(100)
    .optional(),

  options: z
    .array(customizationOptionSchema)
    .max(20)
    .default([]),
});


/* =========================================================
   CART ITEM SCHEMA
========================================================= */

const cartItemSchema = z.object({
  food: objectIdSchema,

  quantity: quantitySchema,

  customizations: z
    .array(customizationSchema)
    .max(20)
    .default([]),

  specialInstructions: z
    .string()
    .trim()
    .max(500)
    .optional(),
});


/* =========================================================
   ADD ITEM TO CART
========================================================= */

const addToCartSchema = z.object({
  food: objectIdSchema,

  quantity: quantitySchema.default(1),

  customizations: z
    .array(customizationSchema)
    .max(20)
    .optional()
    .default([]),

  specialInstructions: z
    .string()
    .trim()
    .max(500)
    .optional(),
});


/* =========================================================
   UPDATE CART ITEM
========================================================= */

const updateCartItemSchema = z
  .object({
    food: objectIdSchema.optional(),

    quantity: quantitySchema.optional(),

    customizations: z
      .array(customizationSchema)
      .max(20)
      .optional(),

    specialInstructions: z
      .string()
      .trim()
      .max(500)
      .nullable()
      .optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field is required",
    }
  );


/* =========================================================
   CART ITEM IDENTIFIER
========================================================= */

const cartItemIdSchema = z.object({
  itemId: objectIdSchema,
});


/* =========================================================
   FOOD IDENTIFIER
========================================================= */

const foodIdSchema = z.object({
  foodId: objectIdSchema,
});


/* =========================================================
   RESTAURANT IDENTIFIER
========================================================= */

const restaurantIdSchema = z.object({
  restaurantId: objectIdSchema,
});


/* =========================================================
   CART IDENTIFIER
========================================================= */

const cartIdSchema = z.object({
  id: objectIdSchema,
});


/* =========================================================
   COUPON CODE
========================================================= */

const couponCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, "Coupon code is required")
    .max(50, "Coupon code is too long")
    .transform((value) => value.toUpperCase()),
});


/* =========================================================
   APPLY COUPON
========================================================= */

const applyCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2)
    .max(50)
    .transform((value) => value.toUpperCase()),
});


/* =========================================================
   REMOVE COUPON
========================================================= */

const removeCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2)
    .max(50)
    .transform((value) => value.toUpperCase())
    .optional(),
});


/* =========================================================
   CART ADDRESS
========================================================= */

const cartAddressSchema = z.object({
  addressId: objectIdSchema,
});


/* =========================================================
   CART DELIVERY OPTIONS
========================================================= */

const cartDeliveryOptionsSchema = z.object({
  addressId: objectIdSchema.optional(),

  orderType: z
    .enum([
      "delivery",
      "pickup",
      "dine_in",
    ])
    .default("delivery"),

  tip: z
    .number()
    .finite()
    .nonnegative()
    .max(5000)
    .default(0),

  specialInstructions: z
    .string()
    .trim()
    .max(1000)
    .optional(),
});


/* =========================================================
   CART CHECKOUT
========================================================= */

const checkoutCartSchema = z.object({
  addressId: objectIdSchema.optional(),

  orderType: z
    .enum([
      "delivery",
      "pickup",
      "dine_in",
    ])
    .default("delivery"),

  paymentMethod: z
    .enum([
      "razorpay",
      "upi",
      "card",
      "netbanking",
      "wallet",
      "cash_on_delivery",
      "cod",
    ])
    .default("razorpay"),

  couponCode: z
    .string()
    .trim()
    .max(50)
    .transform((value) => value.toUpperCase())
    .optional(),

  tip: z
    .number()
    .finite()
    .nonnegative()
    .max(5000)
    .default(0),

  specialInstructions: z
    .string()
    .trim()
    .max(1000)
    .optional(),
})
.superRefine((data, ctx) => {
  if (
    data.orderType === "delivery" &&
    !data.addressId
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["addressId"],
      message: "Delivery orders require an address",
    });
  }
});


/* =========================================================
   CART QUERY
========================================================= */

const cartQuerySchema = z.object({
  restaurantId: objectIdSchema.optional(),

  includeUnavailable: z
    .coerce
    .boolean()
    .default(false),
});


/* =========================================================
   CART VALIDATION / PRICING REQUEST
========================================================= */

const validateCartSchema = z.object({
  addressId: objectIdSchema.optional(),

  couponCode: z
    .string()
    .trim()
    .max(50)
    .transform((value) => value.toUpperCase())
    .optional(),

  orderType: z
    .enum([
      "delivery",
      "pickup",
      "dine_in",
    ])
    .default("delivery"),

  tip: z
    .number()
    .finite()
    .nonnegative()
    .max(5000)
    .default(0),
})
.superRefine((data, ctx) => {
  if (
    data.orderType === "delivery" &&
    !data.addressId
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["addressId"],
      message: "Address is required for delivery",
    });
  }
});


/* =========================================================
   CART MERGE
========================================================= */

const mergeCartItemSchema = z.object({
  food: objectIdSchema,

  quantity: quantitySchema,

  customizations: z
    .array(customizationSchema)
    .max(20)
    .default([]),

  specialInstructions: z
    .string()
    .trim()
    .max(500)
    .optional(),
});


const mergeCartSchema = z.object({
  restaurantId: objectIdSchema,

  items: z
    .array(mergeCartItemSchema)
    .min(1)
    .max(100),
});


/* =========================================================
   REPLACE CART
========================================================= */

const replaceCartSchema = z.object({
  restaurantId: objectIdSchema,

  items: z
    .array(cartItemSchema)
    .max(100)
    .default([]),
});


/* =========================================================
   CART ITEM QUANTITY
========================================================= */

const updateQuantitySchema = z.object({
  quantity: quantitySchema,
});


/* =========================================================
   CLEAR CART
========================================================= */

const clearCartSchema = z.object({
  restaurantId: objectIdSchema.optional(),
});


/* =========================================================
   NORMALIZE CART PAYLOAD
========================================================= */

const normalizeCartPayload = (payload = {}) => {
  const normalized = {
    ...payload,
  };

  if (typeof normalized.code === "string") {
    normalized.code = normalized.code
      .trim()
      .toUpperCase();
  }

  if (typeof normalized.couponCode === "string") {
    normalized.couponCode = normalized.couponCode
      .trim()
      .toUpperCase();
  }

  if (typeof normalized.specialInstructions === "string") {
    normalized.specialInstructions =
      normalized.specialInstructions.trim();
  }

  return normalized;
};


/* =========================================================
   VALIDATION HELPER
========================================================= */

const validateWithSchema = (schema, payload) => {
  const result = schema.safeParse(payload);

  if (!result.success) {
    const error = new Error("Cart validation failed");

    error.statusCode = 400;
    error.code = "VALIDATION_ERROR";
    error.details = result.error.flatten();

    throw error;
  }

  return result.data;
};


/* =========================================================
   VALIDATOR FUNCTIONS
========================================================= */

const validateAddToCart = (payload) =>
  validateWithSchema(
    addToCartSchema,
    normalizeCartPayload(payload)
  );


const validateUpdateCartItem = (payload) =>
  validateWithSchema(
    updateCartItemSchema,
    normalizeCartPayload(payload)
  );


const validateCartItemId = (payload) =>
  validateWithSchema(
    cartItemIdSchema,
    payload
  );


const validateFoodId = (payload) =>
  validateWithSchema(
    foodIdSchema,
    payload
  );


const validateRestaurantId = (payload) =>
  validateWithSchema(
    restaurantIdSchema,
    payload
  );


const validateCartId = (payload) =>
  validateWithSchema(
    cartIdSchema,
    payload
  );


const validateCouponCode = (payload) =>
  validateWithSchema(
    couponCodeSchema,
    normalizeCartPayload(payload)
  );


const validateApplyCoupon = (payload) =>
  validateWithSchema(
    applyCouponSchema,
    normalizeCartPayload(payload)
  );


const validateRemoveCoupon = (payload) =>
  validateWithSchema(
    removeCouponSchema,
    normalizeCartPayload(payload)
  );


const validateCartAddress = (payload) =>
  validateWithSchema(
    cartAddressSchema,
    payload
  );


const validateCartDeliveryOptions = (payload) =>
  validateWithSchema(
    cartDeliveryOptionsSchema,
    normalizeCartPayload(payload)
  );


const validateCheckoutCart = (payload) =>
  validateWithSchema(
    checkoutCartSchema,
    normalizeCartPayload(payload)
  );


const validateCartQuery = (payload) =>
  validateWithSchema(
    cartQuerySchema,
    payload
  );


const validateCart = (payload) =>
  validateWithSchema(
    validateCartSchema,
    normalizeCartPayload(payload)
  );


const validateMergeCart = (payload) =>
  validateWithSchema(
    mergeCartSchema,
    normalizeCartPayload(payload)
  );


const validateReplaceCart = (payload) =>
  validateWithSchema(
    replaceCartSchema,
    normalizeCartPayload(payload)
  );


const validateUpdateQuantity = (payload) =>
  validateWithSchema(
    updateQuantitySchema,
    payload
  );


const validateClearCart = (payload) =>
  validateWithSchema(
    clearCartSchema,
    payload
  );


/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  objectIdSchema,

  quantitySchema,

  customizationOptionSchema,
  customizationSchema,

  cartItemSchema,

  addToCartSchema,
  updateCartItemSchema,

  cartItemIdSchema,
  foodIdSchema,
  restaurantIdSchema,
  cartIdSchema,

  couponCodeSchema,
  applyCouponSchema,
  removeCouponSchema,

  cartAddressSchema,
  cartDeliveryOptionsSchema,
  checkoutCartSchema,

  cartQuerySchema,
  validateCartSchema,

  mergeCartItemSchema,
  mergeCartSchema,

  replaceCartSchema,
  updateQuantitySchema,
  clearCartSchema,

  normalizeCartPayload,
  validateWithSchema,

  validateAddToCart,
  validateUpdateCartItem,
  validateCartItemId,
  validateFoodId,
  validateRestaurantId,
  validateCartId,

  validateCouponCode,
  validateApplyCoupon,
  validateRemoveCoupon,

  validateCartAddress,
  validateCartDeliveryOptions,
  validateCheckoutCart,

  validateCartQuery,
  validateCart,

  validateMergeCart,
  validateReplaceCart,
  validateUpdateQuantity,
  validateClearCart,
};