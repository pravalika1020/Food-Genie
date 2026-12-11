const { z } = require("zod");

/* =========================================================
   COMMON SCHEMAS
========================================================= */

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId");

const positiveNumber = z
  .number()
  .finite()
  .nonnegative();

const positiveInteger = z
  .number()
  .int()
  .positive();

const nonNegativeInteger = z
  .number()
  .int()
  .nonnegative();

const optionalBoolean = z
  .boolean()
  .optional();

const optionalString = z
  .string()
  .trim()
  .optional();


/* =========================================================
   FOOD NAME
========================================================= */

const foodNameSchema = z
  .string()
  .trim()
  .min(2, "Food name must contain at least 2 characters")
  .max(150, "Food name cannot exceed 150 characters");


/* =========================================================
   DESCRIPTION
========================================================= */

const descriptionSchema = z
  .string()
  .trim()
  .max(2000, "Description cannot exceed 2000 characters")
  .optional();


/* =========================================================
   PRICE SCHEMA
========================================================= */

const pricingSchema = z
  .object({
    basePrice: positiveNumber,
    discountType: z
      .enum(["percentage", "fixed", "none"])
      .default("none"),
    discountValue: z
      .number()
      .finite()
      .min(0)
      .default(0),
    finalPrice: positiveNumber.optional(),
    currency: z
      .string()
      .trim()
      .length(3)
      .default("INR"),
  })
  .superRefine((pricing, ctx) => {
    if (
      pricing.discountType === "percentage" &&
      pricing.discountValue > 100
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["discountValue"],
        message: "Percentage discount cannot exceed 100",
      });
    }

    if (
      pricing.discountType === "fixed" &&
      pricing.discountValue > pricing.basePrice
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["discountValue"],
        message: "Fixed discount cannot exceed base price",
      });
    }
  });


/* =========================================================
   CUSTOMIZATION OPTION
========================================================= */

const customizationOptionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(100),

  price: positiveNumber.default(0),

  available: z
    .boolean()
    .default(true),

  maxQuantity: positiveInteger
    .optional(),
});


/* =========================================================
   CUSTOMIZATION GROUP
========================================================= */

const customizationGroupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(100),

  required: z
    .boolean()
    .default(false),

  minSelections: nonNegativeInteger
    .default(0),

  maxSelections: positiveInteger
    .optional(),

  options: z
    .array(customizationOptionSchema)
    .min(1, "Customization group must contain at least one option"),
})
.superRefine((group, ctx) => {
  if (
    group.maxSelections !== undefined &&
    group.maxSelections < group.minSelections
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["maxSelections"],
      message: "maxSelections cannot be less than minSelections",
    });
  }
});


/* =========================================================
   NUTRITION INFORMATION
========================================================= */

const nutritionSchema = z.object({
  calories: positiveNumber.optional(),
  protein: positiveNumber.optional(),
  carbohydrates: positiveNumber.optional(),
  fat: positiveNumber.optional(),
  fiber: positiveNumber.optional(),
  sugar: positiveNumber.optional(),
  sodium: positiveNumber.optional(),
});


/* =========================================================
   DIETARY INFORMATION
========================================================= */

const dietarySchema = z.object({
  foodType: z
    .enum([
      "veg",
      "non_veg",
      "egg",
      "vegan",
    ])
    .optional(),

  dietaryTags: z
    .array(
      z
        .string()
        .trim()
        .min(1)
        .max(50)
    )
    .max(30)
    .optional(),

  allergens: z
    .array(
      z
        .string()
        .trim()
        .min(1)
        .max(50)
    )
    .max(30)
    .optional(),

  spiceLevel: z
    .enum([
      "none",
      "mild",
      "medium",
      "hot",
      "extra_hot",
    ])
    .optional(),
});


/* =========================================================
   IMAGE SCHEMA
========================================================= */

const imageSchema = z.object({
  url: z
    .string()
    .trim()
    .url(),

  publicId: z
    .string()
    .trim()
    .optional(),

  alt: z
    .string()
    .trim()
    .max(200)
    .optional(),
});


/* =========================================================
   AVAILABILITY SCHEMA
========================================================= */

const availabilitySchema = z.object({
  isAvailable: z
    .boolean()
    .default(true),

  availableFrom: z
    .string()
    .datetime()
    .optional(),

  availableUntil: z
    .string()
    .datetime()
    .optional(),

  stock: nonNegativeInteger
    .optional(),

  trackStock: z
    .boolean()
    .default(false),
});


/* =========================================================
   CREATE FOOD
========================================================= */

const createFoodSchema = z.object({
  restaurant: objectIdSchema,

  category: objectIdSchema.optional(),

  categories: z
    .array(objectIdSchema)
    .max(20)
    .optional(),

  name: foodNameSchema,

  description: descriptionSchema,

  pricing: pricingSchema,

  images: z
    .array(imageSchema)
    .max(10)
    .optional(),

  dietary: dietarySchema.optional(),

  foodType: z
    .enum([
      "veg",
      "non_veg",
      "egg",
      "vegan",
    ])
    .optional(),

  dietaryTags: z
    .array(
      z
        .string()
        .trim()
        .min(1)
        .max(50)
    )
    .max(30)
    .optional(),

  allergens: z
    .array(
      z
        .string()
        .trim()
        .min(1)
        .max(50)
    )
    .max(30)
    .optional(),

  spiceLevel: z
    .enum([
      "none",
      "mild",
      "medium",
      "hot",
      "extra_hot",
    ])
    .optional(),

  customizationGroups: z
    .array(customizationGroupSchema)
    .max(20)
    .optional(),

  nutrition: nutritionSchema.optional(),

  ingredients: z
    .array(
      z
        .string()
        .trim()
        .min(1)
        .max(100)
    )
    .max(100)
    .optional(),

  tags: z
    .array(
      z
        .string()
        .trim()
        .min(1)
        .max(50)
    )
    .max(50)
    .optional(),

  preparationTime: z
    .number()
    .int()
    .positive()
    .max(1440)
    .optional(),

  availability: availabilitySchema.optional(),

  featured: optionalBoolean,

  active: z
    .boolean()
    .default(true),

  displayOrder: nonNegativeInteger.optional(),
});


/* =========================================================
   UPDATE FOOD
========================================================= */

const updateFoodSchema = z.object({
  restaurant: objectIdSchema.optional(),

  category: objectIdSchema.nullable().optional(),

  categories: z
    .array(objectIdSchema)
    .max(20)
    .optional(),

  name: foodNameSchema.optional(),

  description: descriptionSchema,

  pricing: pricingSchema.partial().optional(),

  images: z
    .array(imageSchema)
    .max(10)
    .optional(),

  dietary: dietarySchema.optional(),

  foodType: z
    .enum([
      "veg",
      "non_veg",
      "egg",
      "vegan",
    ])
    .optional(),

  dietaryTags: z
    .array(
      z
        .string()
        .trim()
        .min(1)
        .max(50)
    )
    .max(30)
    .optional(),

  allergens: z
    .array(
      z
        .string()
        .trim()
        .min(1)
        .max(50)
    )
    .max(30)
    .optional(),

  spiceLevel: z
    .enum([
      "none",
      "mild",
      "medium",
      "hot",
      "extra_hot",
    ])
    .optional(),

  customizationGroups: z
    .array(customizationGroupSchema)
    .max(20)
    .optional(),

  nutrition: nutritionSchema.optional(),

  ingredients: z
    .array(
      z
        .string()
        .trim()
        .min(1)
        .max(100)
    )
    .max(100)
    .optional(),

  tags: z
    .array(
      z
        .string()
        .trim()
        .min(1)
        .max(50)
    )
    .max(50)
    .optional(),

  preparationTime: z
    .number()
    .int()
    .positive()
    .max(1440)
    .optional(),

  availability: availabilitySchema.optional(),

  featured: optionalBoolean,

  active: optionalBoolean,

  displayOrder: nonNegativeInteger.optional(),
})
.refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field is required for update",
  }
);


/* =========================================================
   FOOD ID
========================================================= */

const foodIdSchema = z.object({
  id: objectIdSchema,
});


/* =========================================================
   FOOD STATUS
========================================================= */

const foodStatusSchema = z.object({
  active: z.boolean(),
});


/* =========================================================
   FOOD AVAILABILITY
========================================================= */

const foodAvailabilitySchema = z.object({
  isAvailable: z.boolean(),

  stock: nonNegativeInteger.optional(),
});


/* =========================================================
   FOOD FEATURED STATUS
========================================================= */

const foodFeaturedSchema = z.object({
  featured: z.boolean(),
});


/* =========================================================
   FOOD SEARCH
========================================================= */

const foodSearchSchema = z.object({
  q: z
    .string()
    .trim()
    .max(150)
    .optional(),

  restaurant: objectIdSchema.optional(),

  category: objectIdSchema.optional(),

  foodType: z
    .enum([
      "veg",
      "non_veg",
      "egg",
      "vegan",
    ])
    .optional(),

  spiceLevel: z
    .enum([
      "none",
      "mild",
      "medium",
      "hot",
      "extra_hot",
    ])
    .optional(),

  dietaryTags: z
    .union([
      z.string().trim(),
      z.array(z.string().trim()),
    ])
    .optional(),

  minPrice: z
    .coerce
    .number()
    .nonnegative()
    .optional(),

  maxPrice: z
    .coerce
    .number()
    .nonnegative()
    .optional(),

  featured: z
    .coerce
    .boolean()
    .optional(),

  available: z
    .coerce
    .boolean()
    .optional(),

  page: z
    .coerce
    .number()
    .int()
    .positive()
    .default(1),

  limit: z
    .coerce
    .number()
    .int()
    .positive()
    .max(100)
    .default(20),

  sort: z
    .enum([
      "name",
      "price_asc",
      "price_desc",
      "rating",
      "popular",
      "newest",
      "display_order",
    ])
    .default("display_order"),
})
.refine(
  (data) =>
    data.minPrice === undefined ||
    data.maxPrice === undefined ||
    data.minPrice <= data.maxPrice,
  {
    message: "minPrice cannot be greater than maxPrice",
    path: ["minPrice"],
  }
);


/* =========================================================
   NEARBY / LOCATION FOOD SEARCH
========================================================= */

const nearbyFoodSchema = z.object({
  latitude: z
    .coerce
    .number()
    .min(-90)
    .max(90),

  longitude: z
    .coerce
    .number()
    .min(-180)
    .max(180),

  radiusKm: z
    .coerce
    .number()
    .positive()
    .max(100)
    .default(10),

  q: z
    .string()
    .trim()
    .max(150)
    .optional(),

  foodType: z
    .enum([
      "veg",
      "non_veg",
      "egg",
      "vegan",
    ])
    .optional(),

  page: z
    .coerce
    .number()
    .int()
    .positive()
    .default(1),

  limit: z
    .coerce
    .number()
    .int()
    .positive()
    .max(100)
    .default(20),
});


/* =========================================================
   CATEGORY FOOD QUERY
========================================================= */

const categoryFoodSchema = z.object({
  categoryId: objectIdSchema,

  page: z
    .coerce
    .number()
    .int()
    .positive()
    .default(1),

  limit: z
    .coerce
    .number()
    .int()
    .positive()
    .max(100)
    .default(20),
});


/* =========================================================
   RESTAURANT FOOD QUERY
========================================================= */

const restaurantFoodSchema = z.object({
  restaurantId: objectIdSchema,

  page: z
    .coerce
    .number()
    .int()
    .positive()
    .default(1),

  limit: z
    .coerce
    .number()
    .int()
    .positive()
    .max(100)
    .default(20),

  available: z
    .coerce
    .boolean()
    .optional(),
});


/* =========================================================
   NORMALIZE FOOD PAYLOAD
========================================================= */

const normalizeFoodPayload = (payload = {}) => {
  const normalized = {
    ...payload,
  };

  if (typeof normalized.name === "string") {
    normalized.name = normalized.name.trim();
  }

  if (typeof normalized.description === "string") {
    normalized.description = normalized.description.trim();
  }

  if (typeof normalized.q === "string") {
    normalized.q = normalized.q.trim();
  }

  if (Array.isArray(normalized.tags)) {
    normalized.tags = normalized.tags
      .map((tag) => String(tag).trim())
      .filter(Boolean);
  }

  if (Array.isArray(normalized.ingredients)) {
    normalized.ingredients = normalized.ingredients
      .map((item) => String(item).trim())
      .filter(Boolean);
  }

  if (Array.isArray(normalized.dietaryTags)) {
    normalized.dietaryTags = normalized.dietaryTags
      .map((tag) => String(tag).trim())
      .filter(Boolean);
  }

  if (Array.isArray(normalized.allergens)) {
    normalized.allergens = normalized.allergens
      .map((item) => String(item).trim())
      .filter(Boolean);
  }

  return normalized;
};


/* =========================================================
   VALIDATION HELPER
========================================================= */

const validateWithSchema = (schema, payload) => {
  const result = schema.safeParse(payload);

  if (!result.success) {
    const error = new Error("Food validation failed");

    error.statusCode = 400;
    error.code = "VALIDATION_ERROR";
    error.details = result.error.flatten();

    throw error;
  }

  return result.data;
};


/* =========================================================
   VALIDATORS
========================================================= */

const validateCreateFood = (payload) =>
  validateWithSchema(
    createFoodSchema,
    normalizeFoodPayload(payload)
  );

const validateUpdateFood = (payload) =>
  validateWithSchema(
    updateFoodSchema,
    normalizeFoodPayload(payload)
  );

const validateFoodId = (payload) =>
  validateWithSchema(
    foodIdSchema,
    payload
  );

const validateFoodStatus = (payload) =>
  validateWithSchema(
    foodStatusSchema,
    payload
  );

const validateFoodAvailability = (payload) =>
  validateWithSchema(
    foodAvailabilitySchema,
    payload
  );

const validateFoodFeatured = (payload) =>
  validateWithSchema(
    foodFeaturedSchema,
    payload
  );

const validateFoodSearch = (payload) =>
  validateWithSchema(
    foodSearchSchema,
    payload
  );

const validateNearbyFood = (payload) =>
  validateWithSchema(
    nearbyFoodSchema,
    payload
  );

const validateCategoryFood = (payload) =>
  validateWithSchema(
    categoryFoodSchema,
    payload
  );

const validateRestaurantFood = (payload) =>
  validateWithSchema(
    restaurantFoodSchema,
    payload
  );


/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  objectIdSchema,

  foodNameSchema,
  descriptionSchema,
  pricingSchema,

  customizationOptionSchema,
  customizationGroupSchema,

  nutritionSchema,
  dietarySchema,
  imageSchema,
  availabilitySchema,

  createFoodSchema,
  updateFoodSchema,

  foodIdSchema,
  foodStatusSchema,
  foodAvailabilitySchema,
  foodFeaturedSchema,

  foodSearchSchema,
  nearbyFoodSchema,
  categoryFoodSchema,
  restaurantFoodSchema,

  normalizeFoodPayload,
  validateWithSchema,

  validateCreateFood,
  validateUpdateFood,
  validateFoodId,
  validateFoodStatus,
  validateFoodAvailability,
  validateFoodFeatured,
  validateFoodSearch,
  validateNearbyFood,
  validateCategoryFood,
  validateRestaurantFood,
};