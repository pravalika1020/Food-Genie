const mongoose = require("mongoose");
const Restaurant = require("../../models/Restaurant");

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

const validateObjectId = (value) => {
  return mongoose.Types.ObjectId.isValid(value);
};

const normalizeLimit = (limit) => {
  const parsed = Number.parseInt(limit, 10);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return DEFAULT_LIMIT;
  }

  return Math.min(parsed, MAX_LIMIT);
};

const escapeRegex = (value = "") => {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const normalizeArray = (value) => {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value
      .map((item) => String(item).trim())
      .filter(Boolean);
  }

  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

const buildRestaurantSearchFilter = (params = {}) => {
  const {
    query,
    cuisine,
    category,
    vegetarian,
    vegan,
    halal,
    activeOnly = true,
    approvedOnly = true,
    acceptingOrdersOnly = false,
    featuredOnly = false,
    minRating,
    maxDeliveryTime,
  } = params;

  const filter = {};

  if (activeOnly) {
    filter.isActive = true;
  }

  if (approvedOnly) {
    filter.isApproved = true;
  }

  if (query) {
    const safeQuery = escapeRegex(query.trim());

    if (safeQuery) {
      filter.$or = [
        { name: { $regex: safeQuery, $options: "i" } },
        { description: { $regex: safeQuery, $options: "i" } },
        { cuisines: { $regex: safeQuery, $options: "i" } },
        { tags: { $regex: safeQuery, $options: "i" } },
      ];
    }
  }

  const cuisines = normalizeArray(cuisine);

  if (cuisines.length > 0) {
    filter.cuisines = {
      $in: cuisines.map(
        (item) => new RegExp(escapeRegex(item), "i")
      ),
    };
  }

  const categories = normalizeArray(category);

  if (categories.length > 0) {
    filter.categories = {
      $in: categories.map(
        (item) => new RegExp(escapeRegex(item), "i")
      ),
    };
  }

  if (vegetarian === true || vegetarian === "true") {
    filter.$or = [
      ...(filter.$or || []),
      { vegetarian: true },
      { isVegetarian: true },
      { foodTypes: { $in: ["vegetarian", "veg"] } },
    ];
  }

  if (vegan === true || vegan === "true") {
    filter.$or = [
      ...(filter.$or || []),
      { vegan: true },
      { isVegan: true },
      { dietaryTags: { $in: ["vegan"] } },
    ];
  }

  if (halal === true || halal === "true") {
    filter.$or = [
      ...(filter.$or || []),
      { halal: true },
      { isHalal: true },
      { dietaryTags: { $in: ["halal"] } },
    ];
  }

  if (minRating !== undefined && minRating !== null) {
    const rating = Number(minRating);

    if (Number.isFinite(rating)) {
      filter.rating = { $gte: Math.max(0, Math.min(rating, 5)) };
    }
  }

  if (maxDeliveryTime !== undefined && maxDeliveryTime !== null) {
    const deliveryTime = Number(maxDeliveryTime);

    if (Number.isFinite(deliveryTime) && deliveryTime > 0) {
      filter.$or = [
        ...(filter.$or || []),
        { estimatedDeliveryTime: { $lte: deliveryTime } },
        { deliveryTime: { $lte: deliveryTime } },
      ];
    }
  }

  if (acceptingOrdersOnly) {
    filter.acceptsOrders = true;
  }

  if (featuredOnly) {
    filter.featured = true;
  }

  return filter;
};

const isRestaurantAvailable = (restaurant) => {
  if (!restaurant) {
    return false;
  }

  if (restaurant.isActive === false) {
    return false;
  }

  if (restaurant.active === false) {
    return false;
  }

  if (restaurant.isApproved === false) {
    return false;
  }

  if (restaurant.acceptsOrders === false) {
    return false;
  }

  if (
    typeof restaurant.canAcceptOrders === "function" &&
    !restaurant.canAcceptOrders()
  ) {
    return false;
  }

  return true;
};

const toSafeRestaurant = (restaurant) => {
  if (!restaurant) {
    return null;
  }

  if (typeof restaurant.toSafeObject === "function") {
    return restaurant.toSafeObject();
  }

  const data =
    typeof restaurant.toObject === "function"
      ? restaurant.toObject()
      : { ...restaurant };

  delete data.__v;

  return data;
};

const searchRestaurant = async (params = {}) => {
  const {
    sort = "relevance",
    limit,
    skip = 0,
  } = params;

  const safeLimit = normalizeLimit(limit);
  const safeSkip = Math.max(Number.parseInt(skip, 10) || 0, 0);

  const filter = buildRestaurantSearchFilter(params);

  let query = Restaurant.find(filter);

  switch (sort) {
    case "rating":
      query = query.sort({
        rating: -1,
        reviewCount: -1,
        name: 1,
      });
      break;

    case "deliveryTime":
      query = query.sort({
        estimatedDeliveryTime: 1,
        deliveryTime: 1,
        rating: -1,
      });
      break;

    case "popular":
      query = query.sort({
        "stats.orderCount": -1,
        rating: -1,
      });
      break;

    case "newest":
      query = query.sort({
        createdAt: -1,
      });
      break;

    default:
      query = query.sort({
        featured: -1,
        rating: -1,
        "stats.orderCount": -1,
        name: 1,
      });
      break;
  }

  const [restaurants, total] = await Promise.all([
    query
      .skip(safeSkip)
      .limit(safeLimit)
      .lean(false),
    Restaurant.countDocuments(filter),
  ]);

  const availableRestaurants = restaurants
    .filter(isRestaurantAvailable)
    .map(toSafeRestaurant);

  return {
    success: true,
    restaurants: availableRestaurants,
    total,
    limit: safeLimit,
    skip: safeSkip,
    hasMore: safeSkip + safeLimit < total,
  };
};

const searchRestaurantByName = async (name, options = {}) => {
  if (!name || !String(name).trim()) {
    return {
      success: true,
      restaurants: [],
      total: 0,
      limit: normalizeLimit(options.limit),
      skip: 0,
      hasMore: false,
    };
  }

  return searchRestaurant({
    ...options,
    query: String(name).trim(),
  });
};

const getRestaurantById = async (restaurantId) => {
  if (!validateObjectId(restaurantId)) {
    return null;
  }

  const restaurant = await Restaurant.findById(restaurantId);

  if (!restaurant || !isRestaurantAvailable(restaurant)) {
    return null;
  }

  return toSafeRestaurant(restaurant);
};

const getRestaurantBySlug = async (slug) => {
  if (!slug || !String(slug).trim()) {
    return null;
  }

  const restaurant = await Restaurant.findOne({
    slug: String(slug).trim().toLowerCase(),
    isActive: true,
    isApproved: true,
  });

  if (!restaurant || !isRestaurantAvailable(restaurant)) {
    return null;
  }

  return toSafeRestaurant(restaurant);
};

const searchRestaurantForAI = async ({
  query,
  cuisine,
  vegetarian,
  vegan,
  halal,
  minRating,
  maxDeliveryTime,
  limit = 8,
} = {}) => {
  const result = await searchRestaurant({
    query,
    cuisine,
    vegetarian,
    vegan,
    halal,
    minRating,
    maxDeliveryTime,
    acceptingOrdersOnly: true,
    limit,
    sort: "relevance",
  });

  return {
    success: result.success,
    count: result.restaurants.length,
    restaurants: result.restaurants,
  };
};

const getPopularRestaurants = async (limit = 10) => {
  return searchRestaurant({
    limit,
    sort: "popular",
    acceptingOrdersOnly: true,
  });
};

const getFeaturedRestaurants = async (limit = 10) => {
  return searchRestaurant({
    limit,
    sort: "relevance",
    featuredOnly: true,
    acceptingOrdersOnly: true,
  });
};

const getTopRatedRestaurants = async (limit = 10) => {
  return searchRestaurant({
    limit,
    sort: "rating",
    acceptingOrdersOnly: true,
  });
};

const searchRestaurantsNearLocation = async ({
  longitude,
  latitude,
  maxDistanceMeters = 10000,
  limit = 10,
} = {}) => {
  const lng = Number(longitude);
  const lat = Number(latitude);
  const distance = Number(maxDistanceMeters);

  if (
    !Number.isFinite(lng) ||
    !Number.isFinite(lat) ||
    lng < -180 ||
    lng > 180 ||
    lat < -90 ||
    lat > 90
  ) {
    throw new Error("Valid longitude and latitude are required");
  }

  const safeDistance =
    Number.isFinite(distance) && distance > 0
      ? Math.min(distance, 100000)
      : 10000;

  const restaurants = await Restaurant.find({
    isActive: true,
    isApproved: true,
    acceptsOrders: true,
    location: {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [lng, lat],
        },
        $maxDistance: safeDistance,
      },
    },
  }).limit(normalizeLimit(limit));

  const availableRestaurants = restaurants
    .filter(isRestaurantAvailable)
    .map(toSafeRestaurant);

  return {
    success: true,
    restaurants: availableRestaurants,
    count: availableRestaurants.length,
  };
};

module.exports = {
  validateObjectId,
  normalizeLimit,
  escapeRegex,
  buildRestaurantSearchFilter,
  isRestaurantAvailable,
  toSafeRestaurant,
  searchRestaurant,
  searchRestaurantByName,
  getRestaurantById,
  getRestaurantBySlug,
  searchRestaurantForAI,
  getPopularRestaurants,
  getFeaturedRestaurants,
  getTopRatedRestaurants,
  searchRestaurantsNearLocation,
};