const { z } = require("zod");

const objectIdSchema = z
  .string()
  .trim()
  .regex(
    /^[a-f\d]{24}$/i,
    "Invalid MongoDB ObjectId."
  );

const nameSchema = z
  .string()
  .trim()
  .min(2, "Restaurant name must be at least 2 characters.")
  .max(120, "Restaurant name cannot exceed 120 characters.");

const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug must be at least 2 characters.")
  .max(140, "Slug cannot exceed 140 characters.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug can contain only lowercase letters, numbers, and hyphens."
  );

const descriptionSchema = z
  .string()
  .trim()
  .max(
    2000,
    "Description cannot exceed 2000 characters."
  )
  .optional();

const phoneSchema = z
  .string()
  .trim()
  .regex(
    /^\+?[1-9]\d{7,14}$/,
    "Please enter a valid phone number."
  );

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Please enter a valid email address.");

const urlSchema = z
  .string()
  .trim()
  .url("Please provide a valid URL.");

const coordinateSchema = z
  .number()
  .finite();

const locationSchema = z.object({
  type: z
    .literal("Point")
    .default("Point"),
  coordinates: z
    .array(coordinateSchema)
    .length(
      2,
      "Location must contain [longitude, latitude]."
    )
    .refine(
      ([longitude, latitude]) =>
        longitude >= -180 &&
        longitude <= 180 &&
        latitude >= -90 &&
        latitude <= 90,
      {
        message:
          "Invalid longitude or latitude.",
      }
    ),
});

const addressSchema = z.object({
  addressLine1: z
    .string()
    .trim()
    .min(3)
    .max(200),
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
    .max(100),
  state: z
    .string()
    .trim()
    .min(2)
    .max(100),
  pincode: z
    .string()
    .trim()
    .regex(
      /^\d{6}$/,
      "Pincode must contain exactly 6 digits."
    ),
  country: z
    .string()
    .trim()
    .max(100)
    .optional()
    .default("India"),
});

const operatingDaySchema = z.object({
  day: z
    .string()
    .trim()
    .toLowerCase()
    .refine(
      (value) =>
        [
          "monday",
          "tuesday",
          "wednesday",
          "thursday",
          "friday",
          "saturday",
          "sunday",
        ].includes(value),
      "Invalid day."
    ),
  isOpen: z.boolean().default(true),
  openTime: z
    .string()
    .regex(
      /^(?:[01]\d|2[0-3]):[0-5]\d$/,
      "Time must use HH:mm format."
    )
    .optional(),
  closeTime: z
    .string()
    .regex(
      /^(?:[01]\d|2[0-3]):[0-5]\d$/,
      "Time must use HH:mm format."
    )
    .optional(),
});

const createRestaurantSchema = z
  .object({
    name: nameSchema,
    slug: slugSchema.optional(),
    description: descriptionSchema,

    phone: phoneSchema,
    email: emailSchema.optional(),

    logo: urlSchema.optional(),
    coverImage: urlSchema.optional(),

    cuisines: z
      .array(
        z
          .string()
          .trim()
          .min(2)
          .max(60)
      )
      .max(20)
      .optional()
      .default([]),

    categories: z
      .array(
        z
          .string()
          .trim()
          .min(2)
          .max(60)
      )
      .max(20)
      .optional()
      .default([]),

    tags: z
      .array(
        z
          .string()
          .trim()
          .min(1)
          .max(50)
      )
      .max(30)
      .optional()
      .default([]),

    address: addressSchema,

    location: locationSchema,

    estimatedDeliveryTime: z
      .number()
      .int()
      .min(1)
      .max(240)
      .optional(),

    deliveryRadiusKm: z
      .number()
      .min(0)
      .max(100)
      .optional(),

    minimumOrderValue: z
      .number()
      .min(0)
      .max(100000)
      .optional(),

    acceptsOrders: z
      .boolean()
      .optional()
      .default(true),

    isActive: z
      .boolean()
      .optional()
      .default(true),

    operatingHours: z
      .array(operatingDaySchema)
      .max(7)
      .optional(),

    owner: objectIdSchema.optional(),
  })
  .strict();

const updateRestaurantSchema = z
  .object({
    name: nameSchema.optional(),
    slug: slugSchema.optional(),
    description: descriptionSchema,

    phone: phoneSchema.optional(),
    email: emailSchema.optional(),

    logo: urlSchema.optional(),
    coverImage: urlSchema.optional(),

    cuisines: z
      .array(
        z
          .string()
          .trim()
          .min(2)
          .max(60)
      )
      .max(20)
      .optional(),

    categories: z
      .array(
        z
          .string()
          .trim()
          .min(2)
          .max(60)
      )
      .max(20)
      .optional(),

    tags: z
      .array(
        z
          .string()
          .trim()
          .min(1)
          .max(50)
      )
      .max(30)
      .optional(),

    address: addressSchema.partial().optional(),

    location: locationSchema.optional(),

    estimatedDeliveryTime: z
      .number()
      .int()
      .min(1)
      .max(240)
      .optional(),

    deliveryRadiusKm: z
      .number()
      .min(0)
      .max(100)
      .optional(),

    minimumOrderValue: z
      .number()
      .min(0)
      .max(100000)
      .optional(),

    acceptsOrders: z
      .boolean()
      .optional(),

    isActive: z
      .boolean()
      .optional(),

    operatingHours: z
      .array(operatingDaySchema)
      .max(7)
      .optional(),
  })
  .strict();

const restaurantIdSchema = z.object({
  restaurantId: objectIdSchema,
});

const ownerRestaurantSchema = z.object({
  ownerId: objectIdSchema,
});

const restaurantStatusSchema = z.object({
  isActive: z.boolean().optional(),
  acceptsOrders: z.boolean().optional(),
});

const restaurantApprovalSchema = z.object({
  isApproved: z.boolean(),
  rejectionReason: z
    .string()
    .trim()
    .max(500)
    .optional(),
});

const restaurantSearchSchema = z.object({
  query: z
    .string()
    .trim()
    .max(100)
    .optional(),

  cuisine: z
    .string()
    .trim()
    .max(60)
    .optional(),

  city: z
    .string()
    .trim()
    .max(100)
    .optional(),

  latitude: z.coerce
    .number()
    .min(-90)
    .max(90)
    .optional(),

  longitude: z.coerce
    .number()
    .min(-180)
    .max(180)
    .optional(),

  radiusKm: z.coerce
    .number()
    .positive()
    .max(100)
    .optional(),

  minRating: z.coerce
    .number()
    .min(0)
    .max(5)
    .optional(),

  maxDeliveryTime: z.coerce
    .number()
    .int()
    .positive()
    .max(240)
    .optional(),

  featured: z.coerce
    .boolean()
    .optional(),

  acceptingOrders: z.coerce
    .boolean()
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
    .max(50)
    .optional()
    .default(20),

  sort: z
    .enum([
      "relevance",
      "rating",
      "popular",
      "deliveryTime",
      "newest",
    ])
    .optional()
    .default("relevance"),
});

const nearbyRestaurantSchema = z
  .object({
    latitude: z.coerce
      .number()
      .min(-90)
      .max(90),

    longitude: z.coerce
      .number()
      .min(-180)
      .max(180),

    radiusKm: z.coerce
      .number()
      .positive()
      .max(100)
      .optional()
      .default(10),

    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(50)
      .optional()
      .default(20),
  });

const restaurantOwnerAssignmentSchema = z
  .object({
    restaurantId: objectIdSchema,
    ownerId: objectIdSchema,
  })
  .strict();

const normalizeRestaurantPayload = (
  payload = {}
) => {
  const data = { ...payload };

  const trimFields = [
    "name",
    "slug",
    "description",
    "phone",
    "email",
    "city",
    "state",
  ];

  for (const field of trimFields) {
    if (typeof data[field] === "string") {
      data[field] = data[field].trim();
    }
  }

  if (typeof data.email === "string") {
    data.email = data.email.toLowerCase();
  }

  if (Array.isArray(data.cuisines)) {
    data.cuisines = data.cuisines
      .map((value) =>
        String(value).trim()
      )
      .filter(Boolean);
  }

  if (Array.isArray(data.categories)) {
    data.categories = data.categories
      .map((value) =>
        String(value).trim()
      )
      .filter(Boolean);
  }

  if (Array.isArray(data.tags)) {
    data.tags = data.tags
      .map((value) =>
        String(value).trim()
      )
      .filter(Boolean);
  }

  return data;
};

const validateWithSchema = (
  schema,
  payload,
  options = {}
) => {
  const normalizedPayload =
    normalizeRestaurantPayload(payload);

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
      "Restaurant validation failed."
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

const validateCreateRestaurant = (
  payload,
  options = {}
) =>
  validateWithSchema(
    createRestaurantSchema,
    payload,
    options
  );

const validateUpdateRestaurant = (
  payload,
  options = {}
) =>
  validateWithSchema(
    updateRestaurantSchema,
    payload,
    options
  );

const validateRestaurantId = (
  payload,
  options = {}
) =>
  validateWithSchema(
    restaurantIdSchema,
    payload,
    options
  );

const validateRestaurantStatus = (
  payload,
  options = {}
) =>
  validateWithSchema(
    restaurantStatusSchema,
    payload,
    options
  );

const validateRestaurantApproval = (
  payload,
  options = {}
) =>
  validateWithSchema(
    restaurantApprovalSchema,
    payload,
    options
  );

const validateRestaurantSearch = (
  payload,
  options = {}
) =>
  validateWithSchema(
    restaurantSearchSchema,
    payload,
    options
  );

const validateNearbyRestaurants = (
  payload,
  options = {}
) =>
  validateWithSchema(
    nearbyRestaurantSchema,
    payload,
    options
  );

const validateRestaurantOwnerAssignment = (
  payload,
  options = {}
) =>
  validateWithSchema(
    restaurantOwnerAssignmentSchema,
    payload,
    options
  );

const validateOwnerRestaurant = (
  payload,
  options = {}
) =>
  validateWithSchema(
    ownerRestaurantSchema,
    payload,
    options
  );

module.exports = {
  objectIdSchema,
  nameSchema,
  slugSchema,
  descriptionSchema,
  phoneSchema,
  emailSchema,
  urlSchema,
  coordinateSchema,
  locationSchema,
  addressSchema,
  operatingDaySchema,

  createRestaurantSchema,
  updateRestaurantSchema,
  restaurantIdSchema,
  ownerRestaurantSchema,
  restaurantStatusSchema,
  restaurantApprovalSchema,
  restaurantSearchSchema,
  nearbyRestaurantSchema,
  restaurantOwnerAssignmentSchema,

  normalizeRestaurantPayload,
  validateWithSchema,

  validateCreateRestaurant,
  validateUpdateRestaurant,
  validateRestaurantId,
  validateRestaurantStatus,
  validateRestaurantApproval,
  validateRestaurantSearch,
  validateNearbyRestaurants,
  validateRestaurantOwnerAssignment,
  validateOwnerRestaurant,
};