const {
  searchFoodForAI,
  getFoodById,
  getPopularFoods,
  getFeaturedFoods,
} = require("./tools/searchFood");

const {
  searchRestaurantForAI,
  getRestaurantById,
  getRestaurantBySlug,
  getPopularRestaurants,
  getFeaturedRestaurants,
  getTopRatedRestaurants,
  searchRestaurantsNearLocation,
} = require("./tools/searchRestaurant");

const {
  checkOffers,
  validateCoupon,
  validateOffer,
  getAvailableCoupons,
  getAvailableOffers,
} = require("./tools/checkOffers");

const {
  getOrderStatusForAI,
  getActiveOrders,
  getRecentOrders,
  getOrderStatusHistory,
  getDeliveryPartnerLocation,
} = require("./tools/getOrderStatus");

const {
  createCartSuggestion,
  suggestSingleFood,
  addFoodToSuggestion,
  validateCartSuggestion,
} = require("./tools/createCartSuggestion");

const TOOL_REGISTRY = {
  search_food: {
    description:
      "Search available food items using name, cuisine, dietary preferences, price, restaurant, or category.",
    requiresAuth: false,
    execute: searchFoodForAI,
  },

  get_food: {
    description:
      "Get one specific food item by ID.",
    requiresAuth: false,
    execute: async ({ foodId }) =>
      getFoodById(foodId),
  },

  popular_food: {
    description:
      "Get currently popular food items.",
    requiresAuth: false,
    execute: async ({ limit }) =>
      getPopularFoods(limit),
  },

  featured_food: {
    description:
      "Get featured food items.",
    requiresAuth: false,
    execute: async ({ limit }) =>
      getFeaturedFoods(limit),
  },

  search_restaurant: {
    description:
      "Search available restaurants by name, cuisine, rating, dietary preferences, or delivery time.",
    requiresAuth: false,
    execute: searchRestaurantForAI,
  },

  get_restaurant: {
    description:
      "Get a specific restaurant by ID.",
    requiresAuth: false,
    execute: async ({ restaurantId }) =>
      getRestaurantById(restaurantId),
  },

  get_restaurant_by_slug: {
    description:
      "Get a restaurant by its slug.",
    requiresAuth: false,
    execute: async ({ slug }) =>
      getRestaurantBySlug(slug),
  },

  popular_restaurants: {
    description:
      "Get popular restaurants currently accepting orders.",
    requiresAuth: false,
    execute: async ({ limit }) =>
      getPopularRestaurants(limit),
  },

  featured_restaurants: {
    description:
      "Get featured restaurants currently accepting orders.",
    requiresAuth: false,
    execute: async ({ limit }) =>
      getFeaturedRestaurants(limit),
  },

  top_rated_restaurants: {
    description:
      "Get highly rated restaurants currently accepting orders.",
    requiresAuth: false,
    execute: async ({ limit }) =>
      getTopRatedRestaurants(limit),
  },

  nearby_restaurants: {
    description:
      "Find restaurants near a geographic coordinate.",
    requiresAuth: false,
    execute: searchRestaurantsNearLocation,
  },

  check_offers: {
    description:
      "Find applicable CraveCraft coupons and offers.",
    requiresAuth: false,
    execute: checkOffers,
  },

  validate_coupon: {
    description:
      "Check whether a coupon code is valid for the current order.",
    requiresAuth: false,
    execute: validateCoupon,
  },

  validate_offer: {
    description:
      "Check whether an offer applies to the current order.",
    requiresAuth: false,
    execute: validateOffer,
  },

  available_coupons: {
    description:
      "Find coupons currently applicable to an order.",
    requiresAuth: false,
    execute: getAvailableCoupons,
  },

  available_offers: {
    description:
      "Find offers currently applicable to an order.",
    requiresAuth: false,
    execute: getAvailableOffers,
  },

  get_order_status: {
    description:
      "Get the authenticated user's order status.",
    requiresAuth: true,
    execute: getOrderStatusForAI,
  },

  active_orders: {
    description:
      "Get the authenticated user's active orders.",
    requiresAuth: true,
    execute: getActiveOrders,
  },

  recent_orders: {
    description:
      "Get the authenticated user's recent orders.",
    requiresAuth: true,
    execute: getRecentOrders,
  },

  order_status_history: {
    description:
      "Get the authenticated user's status history for an order.",
    requiresAuth: true,
    execute: getOrderStatusHistory,
  },

  delivery_partner_location: {
    description:
      "Get the delivery partner's latest location for the authenticated user's order.",
    requiresAuth: true,
    execute: getDeliveryPartnerLocation,
  },

  create_cart_suggestion: {
    description:
      "Create a proposed cart from available food items. This never places an order.",
    requiresAuth: false,
    execute: createCartSuggestion,
  },

  suggest_single_food: {
    description:
      "Create a proposed cart containing one food item.",
    requiresAuth: false,
    execute: suggestSingleFood,
  },

  add_food_to_suggestion: {
    description:
      "Add another food item to an existing proposed cart.",
    requiresAuth: false,
    execute: addFoodToSuggestion,
  },

  validate_cart_suggestion: {
    description:
      "Validate the structure of an AI-generated cart suggestion.",
    requiresAuth: false,
    execute: async ({ suggestion }) =>
      validateCartSuggestion(suggestion),
  },
};

const normalizeToolName = (name) => {
  if (!name) return "";

  return String(name)
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
};

const getAvailableTools = ({
  authenticated = false,
} = {}) => {
  return Object.entries(TOOL_REGISTRY)
    .filter(([, tool]) => {
      if (tool.requiresAuth && !authenticated) {
        return false;
      }

      return true;
    })
    .map(([name, tool]) => ({
      name,
      description: tool.description,
      requiresAuth: tool.requiresAuth,
    }));
};

const hasTool = (name) => {
  const normalizedName =
    normalizeToolName(name);

  return Boolean(
    TOOL_REGISTRY[normalizedName]
  );
};

const getTool = (name) => {
  const normalizedName =
    normalizeToolName(name);

  return TOOL_REGISTRY[normalizedName] || null;
};

const validateToolArguments = (
  toolName,
  args
) => {
  const tool = getTool(toolName);

  if (!tool) {
    return {
      valid: false,
      message: `Unknown AI tool: ${toolName}`,
    };
  }

  if (
    args !== undefined &&
    args !== null &&
    typeof args !== "object"
  ) {
    return {
      valid: false,
      message:
        "AI tool arguments must be an object.",
    };
  }

  return {
    valid: true,
    message: "Tool arguments accepted.",
  };
};

const executeTool = async ({
  name,
  arguments: toolArguments = {},
  args,
  user = null,
  authenticated = Boolean(user),
} = {}) => {
  const normalizedName =
    normalizeToolName(name);

  const tool = TOOL_REGISTRY[normalizedName];

  if (!tool) {
    return {
      success: false,
      error: "UNKNOWN_TOOL",
      message:
        `AI tool "${name}" is not available.`,
    };
  }

  if (tool.requiresAuth && !authenticated) {
    return {
      success: false,
      error: "AUTHENTICATION_REQUIRED",
      message:
        "Authentication is required to use this AI tool.",
    };
  }

  const validation =
    validateToolArguments(
      normalizedName,
      args ?? toolArguments
    );

  if (!validation.valid) {
    return {
      success: false,
      error: "INVALID_TOOL_ARGUMENTS",
      message: validation.message,
    };
  }

  const input = {
    ...(args ?? toolArguments),
  };

  if (tool.requiresAuth) {
    input.user = user;
  }

  try {
    const result = await tool.execute(input);

    return {
      success: true,
      tool: normalizedName,
      result,
    };
  } catch (error) {
    console.error(
      `CraveCraft AI tool "${normalizedName}" failed:`,
      error
    );

    return {
      success: false,
      tool: normalizedName,
      error: "TOOL_EXECUTION_FAILED",
      message:
        process.env.NODE_ENV === "production"
          ? "The requested AI tool could not be completed."
          : error.message ||
            "The requested AI tool could not be completed.",
    };
  }
};

const executeToolCalls = async ({
  toolCalls = [],
  user = null,
  authenticated = Boolean(user),
  stopOnError = false,
} = {}) => {
  if (!Array.isArray(toolCalls)) {
    return {
      success: false,
      message: "toolCalls must be an array.",
      results: [],
    };
  }

  const results = [];

  for (const call of toolCalls) {
    const result = await executeTool({
      name:
        call?.name ||
        call?.tool ||
        call?.function?.name,
      arguments:
        call?.arguments ||
        call?.function?.arguments ||
        {},
      user,
      authenticated,
    });

    results.push(result);

    if (!result.success && stopOnError) {
      break;
    }
  }

  return {
    success: results.every(
      (result) => result.success
    ),
    results,
  };
};

const createToolDefinitions = ({
  authenticated = false,
} = {}) => {
  return getAvailableTools({
    authenticated,
  }).map((tool) => ({
    type: "function",
    function: {
      name: tool.name,
      description: tool.description,
      parameters: {
        type: "object",
        additionalProperties: true,
      },
    },
  }));
};

const isSensitiveTool = (name) => {
  const normalizedName =
    normalizeToolName(name);

  return [
    "get_order_status",
    "active_orders",
    "recent_orders",
    "order_status_history",
    "delivery_partner_location",
  ].includes(normalizedName);
};

const isMutationTool = (name) => {
  const normalizedName =
    normalizeToolName(name);

  return [
    "create_cart_suggestion",
    "suggest_single_food",
    "add_food_to_suggestion",
  ].includes(normalizedName);
};

const sanitizeToolResult = (
  toolName,
  result
) => {
  if (!result) {
    return null;
  }

  const serialized =
    JSON.parse(
      JSON.stringify(result)
    );

  const sensitiveKeys = [
    "password",
    "passwordHash",
    "refreshToken",
    "accessToken",
    "jwt",
    "apiKey",
    "secret",
    "razorpayKeySecret",
    "cloudinaryApiSecret",
  ];

  const removeSensitiveFields = (value) => {
    if (!value || typeof value !== "object") {
      return value;
    }

    if (Array.isArray(value)) {
      return value.map(
        removeSensitiveFields
      );
    }

    for (const key of Object.keys(value)) {
      if (
        sensitiveKeys.some(
          (sensitiveKey) =>
            key.toLowerCase() ===
            sensitiveKey.toLowerCase()
        )
      ) {
        delete value[key];
        continue;
      }

      value[key] =
        removeSensitiveFields(value[key]);
    }

    return value;
  };

  return removeSensitiveFields(serialized);
};

const getRouterManifest = ({
  authenticated = false,
} = {}) => {
  return {
    name: "CraveCraft AI Router",
    version: "1.0.0",
    authenticated,
    tools: getAvailableTools({
      authenticated,
    }),
  };
};

module.exports = {
  TOOL_REGISTRY,
  normalizeToolName,
  getAvailableTools,
  hasTool,
  getTool,
  validateToolArguments,
  executeTool,
  executeToolCalls,
  createToolDefinitions,
  isSensitiveTool,
  isMutationTool,
  sanitizeToolResult,
  getRouterManifest,
};