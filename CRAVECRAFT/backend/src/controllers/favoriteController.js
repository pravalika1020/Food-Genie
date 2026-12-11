const Favorite = require("../models/Favorite");
const Restaurant = require("../models/Restaurant");
const Food = require("../models/Food");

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

const getSafeFavorite = (favorite) => {
  if (!favorite) return null;

  return typeof favorite.toSafeObject === "function"
    ? favorite.toSafeObject()
    : favorite;
};

const normalizeType = (type) => {
  const value = String(type || "").trim().toLowerCase();

  if (["restaurant", "restaurants"].includes(value)) {
    return "restaurant";
  }

  if (["food", "foods", "item", "items"].includes(value)) {
    return "food";
  }

  return null;
};

const getTargetModel = (type) => {
  return type === "restaurant" ? Restaurant : Food;
};

const getTarget = async (type, targetId) => {
  const Model = getTargetModel(type);

  return Model.findById(targetId);
};

const buildTargetFilter = (type, targetId) => {
  return type === "restaurant"
    ? { restaurant: targetId }
    : { food: targetId };
};

/**
 * POST /api/favorites
 * Add a restaurant or food item to favorites.
 */
const addFavorite = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const type = normalizeType(
      req.body.type || req.body.targetType
    );

    const targetId =
      req.body.targetId ||
      req.body.restaurantId ||
      req.body.foodId;

    if (!type) {
      return res.status(400).json({
        success: false,
        message: "Favorite type must be restaurant or food.",
      });
    }

    if (!targetId) {
      return res.status(400).json({
        success: false,
        message: "Target ID is required.",
      });
    }

    const target = await getTarget(type, targetId);

    if (!target) {
      return res.status(404).json({
        success: false,
        message: `${type === "restaurant" ? "Restaurant" : "Food"} not found.`,
      });
    }

    if (
      type === "restaurant" &&
      target.isActive === false
    ) {
      return res.status(400).json({
        success: false,
        message: "This restaurant is currently unavailable.",
      });
    }

    if (
      type === "food" &&
      target.active === false
    ) {
      return res.status(400).json({
        success: false,
        message: "This food item is currently unavailable.",
      });
    }

    const filter =
      type === "restaurant"
        ? {
            user: userId,
            restaurant: targetId,
          }
        : {
            user: userId,
            food: targetId,
          };

    let favorite = await Favorite.findOne(filter);

    if (favorite) {
      if (typeof favorite.restore === "function") {
        favorite.restore();
      } else {
        favorite.isActive = true;
      }

      if (req.body.note !== undefined) {
        favorite.note = String(req.body.note).trim().substring(0, 500);
      }

      await favorite.save();

      return res.status(200).json({
        success: true,
        message: `${type === "restaurant" ? "Restaurant" : "Food"} is already in favorites.`,
        data: getSafeFavorite(favorite),
      });
    }

    const favoriteData = {
      user: userId,
      type,
      note:
        req.body.note !== undefined
          ? String(req.body.note).trim().substring(0, 500)
          : undefined,
      isActive: true,
    };

    if (type === "restaurant") {
      favoriteData.restaurant = targetId;
    } else {
      favoriteData.food = targetId;
    }

    try {
      favorite = await Favorite.create(favoriteData);
    } catch (error) {
      if (error.code === 11000) {
        favorite = await Favorite.findOne(filter);

        if (!favorite) {
          throw error;
        }

        favorite.isActive = true;
        await favorite.save();
      } else {
        throw error;
      }
    }

    return res.status(201).json({
      success: true,
      message: `${type === "restaurant" ? "Restaurant" : "Food"} added to favorites.`,
      data: getSafeFavorite(favorite),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/favorites
 * Remove a restaurant or food item from favorites.
 */
const removeFavorite = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const type = normalizeType(
      req.body.type ||
        req.query.type ||
        req.params.type
    );

    const targetId =
      req.body.targetId ||
      req.body.restaurantId ||
      req.body.foodId ||
      req.query.targetId ||
      req.query.restaurantId ||
      req.query.foodId ||
      req.params.targetId;

    if (!type || !targetId) {
      return res.status(400).json({
        success: false,
        message: "Favorite type and target ID are required.",
      });
    }

    const filter = {
      user: userId,
      type,
      ...buildTargetFilter(type, targetId),
    };

    const favorite = await Favorite.findOne(filter);

    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: "Favorite not found.",
      });
    }

    if (typeof favorite.remove === "function") {
      favorite.remove();
    } else {
      favorite.isActive = false;
    }

    await favorite.save();

    return res.status(200).json({
      success: true,
      message: "Favorite removed successfully.",
      data: getSafeFavorite(favorite),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/favorites/toggle
 * Add/remove a favorite in one request.
 */
const toggleFavorite = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const type = normalizeType(
      req.body.type || req.body.targetType
    );

    const targetId =
      req.body.targetId ||
      req.body.restaurantId ||
      req.body.foodId;

    if (!type || !targetId) {
      return res.status(400).json({
        success: false,
        message: "Favorite type and target ID are required.",
      });
    }

    const target = await getTarget(type, targetId);

    if (!target) {
      return res.status(404).json({
        success: false,
        message: "Favorite target not found.",
      });
    }

    const filter = {
      user: userId,
      type,
      ...buildTargetFilter(type, targetId),
    };

    let favorite = await Favorite.findOne(filter);

    if (!favorite) {
      const data = {
        user: userId,
        type,
        isActive: true,
      };

      if (type === "restaurant") {
        data.restaurant = targetId;
      } else {
        data.food = targetId;
      }

      favorite = await Favorite.create(data);

      return res.status(201).json({
        success: true,
        message: "Added to favorites.",
        isFavorite: true,
        data: getSafeFavorite(favorite),
      });
    }

    const currentlyActive =
      favorite.isActive !== false;

    if (currentlyActive) {
      if (typeof favorite.remove === "function") {
        favorite.remove();
      } else {
        favorite.isActive = false;
      }
    } else {
      if (typeof favorite.restore === "function") {
        favorite.restore();
      } else {
        favorite.isActive = true;
      }
    }

    await favorite.save();

    return res.status(200).json({
      success: true,
      message: currentlyActive
        ? "Removed from favorites."
        : "Added to favorites.",
      isFavorite: !currentlyActive,
      data: getSafeFavorite(favorite),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Favorite already exists.",
      });
    }

    next(error);
  }
};

/**
 * GET /api/favorites
 * Get all active favorites for the authenticated user.
 */
const getFavorites = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const { page, limit, skip } = getPagination(req);

    const filter = {
      user: userId,
      isActive: true,
    };

    const type = normalizeType(req.query.type);

    if (req.query.type && !type) {
      return res.status(400).json({
        success: false,
        message: "Favorite type must be restaurant or food.",
      });
    }

    if (type) {
      filter.type = type;
    }

    const [favorites, total] = await Promise.all([
      Favorite.find(filter)
        .populate(
          "restaurant",
          "name logo images rating cuisines isOpen isActive deliveryTime"
        )
        .populate(
          "food",
          "name description images pricing restaurant category foodType rating availability active"
        )
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Favorite.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: favorites.map(getSafeFavorite),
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
 * GET /api/favorites/restaurants
 * Get favorite restaurants.
 */
const getFavoriteRestaurants = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const { page, limit, skip } = getPagination(req);

    const filter = {
      user: userId,
      type: "restaurant",
      isActive: true,
    };

    const [favorites, total] = await Promise.all([
      Favorite.find(filter)
        .populate(
          "restaurant",
          "name logo images rating cuisines isOpen isActive deliveryTime"
        )
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Favorite.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: favorites.map(getSafeFavorite),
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
 * GET /api/favorites/foods
 * Get favorite food items.
 */
const getFavoriteFoods = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const { page, limit, skip } = getPagination(req);

    const filter = {
      user: userId,
      type: "food",
      isActive: true,
    };

    const [favorites, total] = await Promise.all([
      Favorite.find(filter)
        .populate(
          "food",
          "name description images pricing restaurant category foodType rating availability active"
        )
        .populate(
          "restaurant",
          "name logo rating isOpen isActive"
        )
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Favorite.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: favorites.map(getSafeFavorite),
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
 * GET /api/favorites/check
 * Check whether a target is favorited.
 */
const checkFavorite = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const type = normalizeType(
      req.query.type || req.params.type
    );

    const targetId =
      req.query.targetId ||
      req.query.restaurantId ||
      req.query.foodId ||
      req.params.targetId;

    if (!type || !targetId) {
      return res.status(400).json({
        success: false,
        message: "Favorite type and target ID are required.",
      });
    }

    const filter = {
      user: userId,
      type,
      isActive: true,
      ...buildTargetFilter(type, targetId),
    };

    const favorite = await Favorite.findOne(filter);

    return res.status(200).json({
      success: true,
      isFavorite: Boolean(favorite),
      data: favorite ? getSafeFavorite(favorite) : null,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/favorites/:id
 * Update favorite note.
 */
const updateFavorite = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const favorite = await Favorite.findOne({
      _id: req.params.id,
      user: userId,
      isActive: true,
    });

    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: "Favorite not found.",
      });
    }

    if (req.body.note !== undefined) {
      favorite.note = String(req.body.note)
        .trim()
        .substring(0, 500);
    }

    await favorite.save();

    return res.status(200).json({
      success: true,
      message: "Favorite updated successfully.",
      data: getSafeFavorite(favorite),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/favorites/:id
 * Remove favorite by favorite document ID.
 */
const deleteFavorite = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const favorite = await Favorite.findOne({
      _id: req.params.id,
      user: userId,
    });

    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: "Favorite not found.",
      });
    }

    if (typeof favorite.remove === "function") {
      favorite.remove();
    } else {
      favorite.isActive = false;
    }

    await favorite.save();

    return res.status(200).json({
      success: true,
      message: "Favorite removed successfully.",
      data: getSafeFavorite(favorite),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/favorites/all
 * Remove all active favorites for the current user.
 */
const clearFavorites = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const type = normalizeType(req.query.type);

    const filter = {
      user: userId,
      isActive: true,
    };

    if (req.query.type && !type) {
      return res.status(400).json({
        success: false,
        message: "Favorite type must be restaurant or food.",
      });
    }

    if (type) {
      filter.type = type;
    }

    const result = await Favorite.updateMany(
      filter,
      {
        $set: {
          isActive: false,
        },
      }
    );

    return res.status(200).json({
      success: true,
      message: type
        ? `All ${type} favorites removed successfully.`
        : "All favorites removed successfully.",
      removedCount: result.modifiedCount || 0,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addFavorite,
  removeFavorite,
  toggleFavorite,
  getFavorites,
  getFavoriteRestaurants,
  getFavoriteFoods,
  checkFavorite,
  updateFavorite,
  deleteFavorite,
  clearFavorites,
};