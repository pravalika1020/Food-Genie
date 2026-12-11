const mongoose = require("mongoose");

const Food = require("../../models/Food");
const Restaurant = require("../../models/Restaurant");

const MAX_ITEMS = 10;
const MAX_QUANTITY = 20;

const validateObjectId = (value) => {
  return mongoose.Types.ObjectId.isValid(value);
};

const normalizeQuantity = (value) => {
  const quantity = Number.parseInt(value, 10);

  if (!Number.isFinite(quantity) || quantity <= 0) {
    return 1;
  }

  return Math.min(quantity, MAX_QUANTITY);
};

const normalizeFoodId = (value) => {
  if (!value) return null;

  const id =
    typeof value === "object"
      ? value._id || value.id || value.foodId
      : value;

  return validateObjectId(id) ? String(id) : null;
};

const normalizeItems = (items = []) => {
  if (!Array.isArray(items)) {
    return [];
  }

  const normalized = [];

  for (const item of items) {
    const foodId = normalizeFoodId(
      item?.foodId ||
        item?.food ||
        item?.productId ||
        item?.product ||
        item
    );

    if (!foodId) {
      continue;
    }

    normalized.push({
      foodId,
      quantity: normalizeQuantity(item?.quantity),
      note:
        typeof item?.note === "string"
          ? item.note.trim().slice(0, 250)
          : null,
    });

    if (normalized.length >= MAX_ITEMS) {
      break;
    }
  }

  return normalized;
};

const getFoodPrice = (food) => {
  return Number(
    food?.pricing?.finalPrice ??
      food?.finalPrice ??
      food?.pricing?.sellingPrice ??
      food?.price ??
      0
  );
};

const getFoodOriginalPrice = (food) => {
  return Number(
    food?.pricing?.originalPrice ??
      food?.pricing?.mrp ??
      food?.originalPrice ??
      getFoodPrice(food)
  );
};

const getFoodDiscount = (food) => {
  const originalPrice = getFoodOriginalPrice(food);
  const finalPrice = getFoodPrice(food);

  if (
    Number.isFinite(originalPrice) &&
    Number.isFinite(finalPrice) &&
    originalPrice > finalPrice
  ) {
    return originalPrice - finalPrice;
  }

  return 0;
};

const isFoodOrderable = (food) => {
  if (!food) {
    return false;
  }

  if (food.active === false) {
    return false;
  }

  if (food.isActive === false) {
    return false;
  }

  if (food.availability?.isAvailable === false) {
    return false;
  }

  if (food.availability?.available === false) {
    return false;
  }

  if (typeof food.isOrderable === "function") {
    return food.isOrderable();
  }

  return true;
};

const getRestaurantId = (food) => {
  const restaurant =
    food?.restaurant?._id ||
    food?.restaurant?.id ||
    food?.restaurant;

  return validateObjectId(restaurant)
    ? String(restaurant)
    : null;
};

const getRestaurantSummary = (restaurant) => {
  if (!restaurant) {
    return null;
  }

  return {
    id: restaurant._id || restaurant.id,
    name: restaurant.name || null,
    slug: restaurant.slug || null,
    rating:
      Number(restaurant.rating) || 0,
  };
};

const buildCartItemSuggestion = (food, quantity, note) => {
  const unitPrice = Math.max(getFoodPrice(food), 0);
  const originalPrice = Math.max(
    getFoodOriginalPrice(food),
    unitPrice
  );

  const discount = Math.max(
    getFoodDiscount(food),
    0
  );

  return {
    foodId: food._id,
    quantity,
    name: food.name,
    description: food.description || null,
    image:
      food.image ||
      food.images?.[0]?.url ||
      food.images?.[0] ||
      null,

    category: food.category
      ? {
          id:
            food.category._id ||
            food.category.id ||
            food.category,
          name:
            food.category.name ||
            null,
        }
      : null,

    restaurant: getRestaurantSummary(
      food.restaurant
    ),

    pricing: {
      unitPrice,
      originalPrice,
      discount,
      quantityTotal:
        unitPrice * quantity,
    },

    foodType:
      food.foodType ||
      food.type ||
      null,

    dietaryTags:
      Array.isArray(food.dietaryTags)
        ? food.dietaryTags
        : [],

    customizations:
      Array.isArray(food.customizations)
        ? food.customizations
        : [],

    note,
  };
};

const validateRestaurantConsistency = (foods) => {
  const restaurantIds = foods
    .map(getRestaurantId)
    .filter(Boolean);

  const uniqueRestaurantIds = [
    ...new Set(restaurantIds),
  ];

  if (uniqueRestaurantIds.length > 1) {
    return {
      valid: false,
      message:
        "A CraveCraft cart can contain items from only one restaurant.",
    };
  }

  return {
    valid: true,
    restaurantId:
      uniqueRestaurantIds[0] || null,
  };
};

const loadFoods = async (items) => {
  const foodIds = [
    ...new Set(items.map((item) => item.foodId)),
  ];

  if (foodIds.length === 0) {
    return [];
  }

  return Food.find({
    _id: {
      $in: foodIds,
    },
  })
    .populate("restaurant", "name slug rating isActive isApproved acceptsOrders")
    .populate("category", "name slug");
};

const createCartSuggestion = async ({
  items = [],
  restaurantId,
  reason = null,
  userPreferences = {},
} = {}) => {
  const normalizedItems = normalizeItems(items);

  if (normalizedItems.length === 0) {
    return {
      success: false,
      message:
        "At least one valid food item is required.",
      suggestion: null,
    };
  }

  const foods = await loadFoods(normalizedItems);

  const foodMap = new Map(
    foods.map((food) => [
      String(food._id),
      food,
    ])
  );

  const unavailableItems = [];
  const missingItems = [];
  const validFoods = [];

  for (const item of normalizedItems) {
    const food = foodMap.get(item.foodId);

    if (!food) {
      missingItems.push(item.foodId);
      continue;
    }

    if (!isFoodOrderable(food)) {
      unavailableItems.push({
        foodId: food._id,
        name: food.name,
        reason:
          "This food is currently unavailable.",
      });
      continue;
    }

    validFoods.push({
      food,
      quantity: item.quantity,
      note: item.note,
    });
  }

  if (validFoods.length === 0) {
    return {
      success: false,
      message:
        "None of the suggested food items are currently available.",
      suggestion: {
        items: [],
        missingItems,
        unavailableItems,
      },
    };
  }

  const consistency = validateRestaurantConsistency(
    validFoods.map((item) => item.food)
  );

  if (!consistency.valid) {
    return {
      success: false,
      message: consistency.message,
      suggestion: {
        items: [],
        missingItems,
        unavailableItems,
      },
    };
  }

  if (
    restaurantId &&
    validateObjectId(restaurantId) &&
    consistency.restaurantId &&
    String(restaurantId) !==
      String(consistency.restaurantId)
  ) {
    return {
      success: false,
      message:
        "The suggested foods do not belong to the selected restaurant.",
      suggestion: {
        items: [],
        missingItems,
        unavailableItems,
      },
    };
  }

  const restaurant = await Restaurant.findById(
    consistency.restaurantId
  ).select(
    "name slug rating isActive isApproved acceptsOrders location"
  );

  if (!restaurant) {
    return {
      success: false,
      message:
        "The restaurant for the suggested items could not be found.",
      suggestion: null,
    };
  }

  if (
    restaurant.isActive === false ||
    restaurant.isApproved === false ||
    restaurant.acceptsOrders === false
  ) {
    return {
      success: false,
      message:
        "The restaurant is not currently accepting orders.",
      suggestion: null,
    };
  }

  const suggestionItems = validFoods.map(
    ({ food, quantity, note }) =>
      buildCartItemSuggestion(
        food,
        quantity,
        note
      )
  );

  const subtotal = suggestionItems.reduce(
    (total, item) =>
      total + item.pricing.quantityTotal,
    0
  );

  const totalOriginalPrice =
    suggestionItems.reduce(
      (total, item) =>
        total +
        item.pricing.originalPrice *
          item.quantity,
      0
    );

  const totalItemDiscount = Math.max(
    totalOriginalPrice - subtotal,
    0
  );

  const preferenceMatches =
    getPreferenceMatches(
      suggestionItems,
      userPreferences
    );

  return {
    success: true,
    message:
      "Cart suggestion created successfully.",
    suggestion: {
      restaurant: getRestaurantSummary(
        restaurant
      ),

      items: suggestionItems,

      pricing: {
        subtotal,
        originalSubtotal: totalOriginalPrice,
        itemDiscount: totalItemDiscount,
        itemCount: suggestionItems.reduce(
          (total, item) =>
            total + item.quantity,
          0
        ),
      },

      reason:
        typeof reason === "string"
          ? reason.trim().slice(0, 500)
          : null,

      preferenceMatches,

      unavailableItems,
      missingItems,

      requiresUserConfirmation: true,
    },
  };
};

const getPreferenceMatches = (
  items,
  preferences = {}
) => {
  const matches = [];

  const dietaryPreferences = Array.isArray(
    preferences.dietaryPreferences
  )
    ? preferences.dietaryPreferences.map((value) =>
        String(value).toLowerCase()
      )
    : [];

  const preferredFoodTypes = Array.isArray(
    preferences.foodTypes
  )
    ? preferences.foodTypes.map((value) =>
        String(value).toLowerCase()
      )
    : [];

  for (const item of items) {
    const tags = Array.isArray(
      item.dietaryTags
    )
      ? item.dietaryTags.map((value) =>
          String(value).toLowerCase()
        )
      : [];

    const foodType = String(
      item.foodType || ""
    ).toLowerCase();

    const matchedPreferences = [
      ...dietaryPreferences.filter((preference) =>
        tags.includes(preference)
      ),
      ...preferredFoodTypes.filter(
        (preference) =>
          foodType === preference ||
          tags.includes(preference)
      ),
    ];

    if (matchedPreferences.length > 0) {
      matches.push({
        foodId: item.foodId,
        name: item.name,
        preferences: [
          ...new Set(matchedPreferences),
        ],
      });
    }
  }

  return matches;
};

const suggestSingleFood = async ({
  foodId,
  quantity = 1,
  note = null,
} = {}) => {
  return createCartSuggestion({
    items: [
      {
        foodId,
        quantity,
        note,
      },
    ],
  });
};

const addFoodToSuggestion = async ({
  suggestion,
  foodId,
  quantity = 1,
  note = null,
} = {}) => {
  const existingItems =
    suggestion?.items || [];

  return createCartSuggestion({
    items: [
      ...existingItems.map((item) => ({
        foodId: item.foodId,
        quantity: item.quantity,
        note: item.note,
      })),
      {
        foodId,
        quantity,
        note,
      },
    ],
    restaurantId:
      suggestion?.restaurant?.id ||
      suggestion?.restaurant?._id,
    reason:
      suggestion?.reason || null,
  });
};

const validateCartSuggestion = (
  suggestion
) => {
  if (
    !suggestion ||
    !Array.isArray(suggestion.items)
  ) {
    return {
      valid: false,
      errors: [
        "Cart suggestion is missing.",
      ],
    };
  }

  const errors = [];

  if (suggestion.items.length === 0) {
    errors.push(
      "Cart suggestion contains no items."
    );
  }

  if (suggestion.items.length > MAX_ITEMS) {
    errors.push(
      `Cart suggestion cannot contain more than ${MAX_ITEMS} different items.`
    );
  }

  for (const item of suggestion.items) {
    if (!validateObjectId(item.foodId)) {
      errors.push(
        "Cart suggestion contains an invalid food ID."
      );
      continue;
    }

    const quantity = Number(item.quantity);

    if (
      !Number.isInteger(quantity) ||
      quantity <= 0 ||
      quantity > MAX_QUANTITY
    ) {
      errors.push(
        `Invalid quantity for food ${item.foodId}.`
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

module.exports = {
  validateObjectId,
  normalizeQuantity,
  normalizeFoodId,
  normalizeItems,
  isFoodOrderable,
  buildCartItemSuggestion,
  validateRestaurantConsistency,
  createCartSuggestion,
  getPreferenceMatches,
  suggestSingleFood,
  addFoodToSuggestion,
  validateCartSuggestion,
};