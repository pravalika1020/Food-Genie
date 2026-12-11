const mongoose = require("mongoose");

const Food = require("../models/Food");
const Restaurant = require("../models/Restaurant");
const Category = require("../models/Category");

const getUserId = (req) => req.user?._id || req.user?.id;

const getPagination = (req) => {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(
    Math.max(Number.parseInt(req.query.limit, 10) || 20, 1),
    100
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

const isValidObjectId = (value) =>
  mongoose.Types.ObjectId.isValid(value);

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getSafeFood = (food) => {
  if (!food) return null;

  return typeof food.toSafeObject === "function"
    ? food.toSafeObject()
    : food;
};

const normalizeBoolean = (value) => {
  if (typeof value === "boolean") return value;

  if (typeof value !== "string") return null;

  if (value.toLowerCase() === "true") return true;
  if (value.toLowerCase() === "false") return false;

  return null;
};

const getRestaurantIdFromRequest = (req) =>
  req.body.restaurantId ||
  req.query.restaurantId ||
  req.params.restaurantId;

const ensureRestaurantExists = async (restaurantId) => {
  if (!isValidObjectId(restaurantId)) {
    return null;
  }

  return Restaurant.findById(restaurantId);
};

const ensureCategoryExists = async (categoryId) => {
  if (!isValidObjectId(categoryId)) {
    return null;
  }

  return Category.findById(categoryId);
};

const buildFoodFilter = (req) => {
  const filter = {};

  const restaurantId =
    req.query.restaurantId ||
    req.params.restaurantId;

  const categoryId =
    req.query.categoryId ||
    req.query.category;

  const foodType = req.query.foodType;

  const search =
    req.query.search ||
    req.query.q;

  if (restaurantId) {
    filter.restaurant = restaurantId;
  }

  if (categoryId) {
    filter.category = categoryId;
  }

  if (foodType) {
    filter.foodType = String(foodType).trim();
  }

  if (search) {
    const searchRegex = new RegExp(
      escapeRegex(String(search).trim()),
      "i"
    );

    filter.$or = [
      { name: searchRegex },
      { description: searchRegex },
      { tags: searchRegex },
      { dietaryTags: searchRegex },
      { keywords: searchRegex },
    ];
  }

  const active = normalizeBoolean(req.query.active);

  if (active !== null) {
    filter.active = active;
  }

  const available = normalizeBoolean(
    req.query.available
  );

  if (available !== null) {
    filter["availability.isAvailable"] = available;
  }

  if (req.query.featured === "true") {
    filter.featured = true;
  }

  if (req.query.minPrice !== undefined) {
    const minPrice = Number(req.query.minPrice);

    if (Number.isFinite(minPrice) && minPrice >= 0) {
      filter["pricing.finalPrice"] = {
        ...(filter["pricing.finalPrice"] || {}),
        $gte: minPrice,
      };
    }
  }

  if (req.query.maxPrice !== undefined) {
    const maxPrice = Number(req.query.maxPrice);

    if (Number.isFinite(maxPrice) && maxPrice >= 0) {
      filter["pricing.finalPrice"] = {
        ...(filter["pricing.finalPrice"] || {}),
        $lte: maxPrice,
      };
    }
  }

  return filter;
};

/**
 * GET /api/foods
 * Get food items with filtering, search, sorting and pagination.
 */
const getFoods = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req);

    const filter = buildFoodFilter(req);

    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      price_low: { "pricing.finalPrice": 1 },
      price_high: { "pricing.finalPrice": -1 },
      rating: { "rating.average": -1 },
      popular: { "stats.orderCount": -1 },
      featured: { featured: -1, displayOrder: 1 },
      name: { name: 1 },
    };

    const sort =
      sortMap[req.query.sort] ||
      sortMap.featured;

    const [foods, total] = await Promise.all([
      Food.find(filter)
        .populate(
          "restaurant",
          "name logo images rating isOpen isActive deliveryTime"
        )
        .populate(
          "category",
          "name slug image icon"
        )
        .sort(sort)
        .skip(skip)
        .limit(limit),

      Food.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: foods.map(getSafeFood),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/foods/:id
 * Get one food item.
 */
const getFoodById = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food ID.",
      });
    }

    const food = await Food.findById(req.params.id)
      .populate(
        "restaurant",
        "name logo images rating cuisines isOpen isActive deliveryTime address"
      )
      .populate(
        "category",
        "name slug description image icon"
      );

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: getSafeFood(food),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/restaurants/:restaurantId/foods
 * Get all foods belonging to a restaurant.
 */
const getRestaurantFoods = async (req, res, next) => {
  try {
    const restaurantId = req.params.restaurantId;

    if (!isValidObjectId(restaurantId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID.",
      });
    }

    const restaurant = await Restaurant.findById(
      restaurantId
    ).select(
      "name logo images rating isOpen isActive deliveryTime"
    );

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
    }

    const { page, limit, skip } = getPagination(req);

    const filter = {
      restaurant: restaurantId,
    };

    if (req.query.active !== undefined) {
      const active = normalizeBoolean(req.query.active);

      if (active !== null) {
        filter.active = active;
      }
    } else {
      filter.active = true;
    }

    if (req.query.available !== undefined) {
      const available = normalizeBoolean(
        req.query.available
      );

      if (available !== null) {
        filter["availability.isAvailable"] = available;
      }
    }

    if (req.query.categoryId) {
      if (!isValidObjectId(req.query.categoryId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID.",
        });
      }

      filter.category = req.query.categoryId;
    }

    if (req.query.foodType) {
      filter.foodType = String(
        req.query.foodType
      ).trim();
    }

    const [foods, total] = await Promise.all([
      Food.find(filter)
        .populate(
          "category",
          "name slug image icon"
        )
        .sort({
          displayOrder: 1,
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Food.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: foods.map(getSafeFood),
      restaurant,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/foods
 * Create a food item.
 */
const createFood = async (req, res, next) => {
  try {
    const restaurantId = getRestaurantIdFromRequest(req);

    if (!restaurantId) {
      return res.status(400).json({
        success: false,
        message: "Restaurant ID is required.",
      });
    }

    const restaurant = await ensureRestaurantExists(
      restaurantId
    );

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
    }

    if (
      req.body.category &&
      !isValidObjectId(req.body.category)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    if (req.body.category) {
      const category = await ensureCategoryExists(
        req.body.category
      );

      if (!category) {
        return res.status(404).json({
          success: false,
          message: "Category not found.",
        });
      }
    }

    const foodData = {
      ...req.body,
      restaurant: restaurantId,
    };

    delete foodData._id;
    delete foodData.createdAt;
    delete foodData.updatedAt;

    const food = await Food.create(foodData);

    const populatedFood = await Food.findById(food._id)
      .populate(
        "restaurant",
        "name logo images rating isOpen isActive deliveryTime"
      )
      .populate(
        "category",
        "name slug image icon"
      );

    return res.status(201).json({
      success: true,
      message: "Food item created successfully.",
      data: getSafeFood(populatedFood),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/foods/:id
 * Update a food item.
 */
const updateFood = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food ID.",
      });
    }

    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found.",
      });
    }

    if (req.body.restaurant) {
      if (
        !isValidObjectId(req.body.restaurant)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid restaurant ID.",
        });
      }

      const restaurant = await Restaurant.findById(
        req.body.restaurant
      );

      if (!restaurant) {
        return res.status(404).json({
          success: false,
          message: "Restaurant not found.",
        });
      }
    }

    if (req.body.category) {
      if (
        !isValidObjectId(req.body.category)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID.",
        });
      }

      const category = await Category.findById(
        req.body.category
      );

      if (!category) {
        return res.status(404).json({
          success: false,
          message: "Category not found.",
        });
      }
    }

    const protectedFields = [
      "_id",
      "createdAt",
      "updatedAt",
      "restaurant",
    ];

    for (const [key, value] of Object.entries(
      req.body
    )) {
      if (!protectedFields.includes(key)) {
        food[key] = value;
      }
    }

    await food.save();

    const updatedFood = await Food.findById(
      food._id
    )
      .populate(
        "restaurant",
        "name logo images rating isOpen isActive deliveryTime"
      )
      .populate(
        "category",
        "name slug image icon"
      );

    return res.status(200).json({
      success: true,
      message: "Food item updated successfully.",
      data: getSafeFood(updatedFood),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/foods/:id
 * Soft-delete a food item.
 */
const deleteFood = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food ID.",
      });
    }

    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found.",
      });
    }

    food.active = false;

    if (food.availability) {
      food.availability.isAvailable = false;
    }

    await food.save();

    return res.status(200).json({
      success: true,
      message: "Food item removed successfully.",
      data: getSafeFood(food),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/foods/:id/availability
 * Enable or disable a food item.
 */
const updateAvailability = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food ID.",
      });
    }

    const available =
      normalizeBoolean(req.body.available);

    if (available === null) {
      return res.status(400).json({
        success: false,
        message: "available must be true or false.",
      });
    }

    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found.",
      });
    }

    if (!food.availability) {
      food.availability = {};
    }

    food.availability.isAvailable = available;

    if (available) {
      food.active = true;
    }

    await food.save();

    return res.status(200).json({
      success: true,
      message: available
        ? "Food item is now available."
        : "Food item is now unavailable.",
      data: getSafeFood(food),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/foods/:id/featured
 * Mark/unmark a food item as featured.
 */
const updateFeatured = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food ID.",
      });
    }

    const featured =
      normalizeBoolean(req.body.featured);

    if (featured === null) {
      return res.status(400).json({
        success: false,
        message: "featured must be true or false.",
      });
    }

    const food = await Food.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          featured,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: featured
        ? "Food item marked as featured."
        : "Food item removed from featured items.",
      data: getSafeFood(food),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/foods/:id/discount
 * Update food pricing/discount information.
 */
const updatePricing = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food ID.",
      });
    }

    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found.",
      });
    }

    if (!food.pricing) {
      food.pricing = {};
    }

    const {
      basePrice,
      originalPrice,
      discountPercentage,
      discountAmount,
      finalPrice,
    } = req.body;

    const numericFields = {
      basePrice,
      originalPrice,
      discountPercentage,
      discountAmount,
      finalPrice,
    };

    for (const [field, value] of Object.entries(
      numericFields
    )) {
      if (value !== undefined) {
        const numberValue = Number(value);

        if (
          !Number.isFinite(numberValue) ||
          numberValue < 0
        ) {
          return res.status(400).json({
            success: false,
            message: `${field} must be a valid non-negative number.`,
          });
        }

        food.pricing[field] = numberValue;
      }
    }

    await food.save();

    return res.status(200).json({
      success: true,
      message: "Food pricing updated successfully.",
      data: getSafeFood(food),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/foods/search
 * Search food items.
 */
const searchFoods = async (req, res, next) => {
  try {
    const query = String(
      req.query.q ||
        req.query.search ||
        ""
    ).trim();

    if (query.length < 2) {
      return res.status(400).json({
        success: false,
        message:
          "Search query must contain at least 2 characters.",
      });
    }

    const { page, limit, skip } = getPagination(req);

    const regex = new RegExp(
      escapeRegex(query),
      "i"
    );

    const filter = {
      active: true,
      $or: [
        { name: regex },
        { description: regex },
        { tags: regex },
        { dietaryTags: regex },
        { keywords: regex },
      ],
    };

    if (req.query.restaurantId) {
      if (
        !isValidObjectId(req.query.restaurantId)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid restaurant ID.",
        });
      }

      filter.restaurant = req.query.restaurantId;
    }

    if (req.query.foodType) {
      filter.foodType = String(
        req.query.foodType
      ).trim();
    }

    const [foods, total] = await Promise.all([
      Food.find(filter)
        .populate(
          "restaurant",
          "name logo rating isOpen isActive deliveryTime"
        )
        .populate(
          "category",
          "name slug image icon"
        )
        .sort({
          featured: -1,
          "rating.average": -1,
          "stats.orderCount": -1,
        })
        .skip(skip)
        .limit(limit),

      Food.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      query,
      data: foods.map(getSafeFood),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/foods/featured
 * Get featured food items.
 */
const getFeaturedFoods = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req);

    const filter = {
      featured: true,
      active: true,
    };

    if (req.query.restaurantId) {
      if (
        !isValidObjectId(req.query.restaurantId)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid restaurant ID.",
        });
      }

      filter.restaurant = req.query.restaurantId;
    }

    const [foods, total] = await Promise.all([
      Food.find(filter)
        .populate(
          "restaurant",
          "name logo rating isOpen isActive deliveryTime"
        )
        .populate(
          "category",
          "name slug image icon"
        )
        .sort({
          displayOrder: 1,
          "rating.average": -1,
        })
        .skip(skip)
        .limit(limit),

      Food.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: foods.map(getSafeFood),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/foods/:id/order-count
 * Increment order count after a completed order.
 *
 * This endpoint should normally be protected and called
 * internally rather than exposed to customers.
 */
const incrementOrderCount = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food ID.",
      });
    }

    const quantity = Number(req.body.quantity || 1);

    if (
      !Number.isInteger(quantity) ||
      quantity <= 0 ||
      quantity > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be an integer between 1 and 100.",
      });
    }

    const food = await Food.findByIdAndUpdate(
      req.params.id,
      {
        $inc: {
          "stats.orderCount": quantity,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Food order count updated.",
      data: getSafeFood(food),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getFoods,
  getFoodById,
  getRestaurantFoods,
  createFood,
  updateFood,
  deleteFood,
  updateAvailability,
  updateFeatured,
  updatePricing,
  searchFoods,
  getFeaturedFoods,
  incrementOrderCount,
};