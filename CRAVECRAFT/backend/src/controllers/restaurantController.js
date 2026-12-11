const mongoose = require("mongoose");

const Restaurant = require("../models/Restaurant");
const RestaurantOwner = require("../models/RestaurantOwner");
const Food = require("../models/Food");
const Category = require("../models/Category");

const isValidObjectId = (value) =>
  mongoose.Types.ObjectId.isValid(value);

const getUserId = (req) =>
  req.user?._id || req.user?.id;

const getPagination = (req) => {
  const page = Math.max(
    Number.parseInt(req.query.page, 10) || 1,
    1
  );

  const limit = Math.min(
    Math.max(
      Number.parseInt(req.query.limit, 10) || 20,
      1
    ),
    100
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

const safeRestaurant = (restaurant) => {
  if (!restaurant) return null;

  return typeof restaurant.toSafeObject === "function"
    ? restaurant.toSafeObject()
    : restaurant;
};

const normalizeText = (value) =>
  String(value || "").trim();

const normalizeSlug = (value) =>
  normalizeText(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const normalizeBoolean = (value) => {
  if (value === undefined || value === null) {
    return undefined;
  }

  if (
    value === true ||
    value === "true" ||
    value === 1 ||
    value === "1"
  ) {
    return true;
  }

  if (
    value === false ||
    value === "false" ||
    value === 0 ||
    value === "0"
  ) {
    return false;
  }

  return undefined;
};

const buildSearchFilter = (query) => {
  const filter = {};

  if (query.search) {
    const search = normalizeText(query.search);

    filter.$or = [
      {
        name: {
          $regex: search,
          $options: "i",
        },
      },
      {
        description: {
          $regex: search,
          $options: "i",
        },
      },
      {
        cuisines: {
          $regex: search,
          $options: "i",
        },
      },
      {
        tags: {
          $regex: search,
          $options: "i",
        },
      },
    ];
  }

  if (query.city) {
    filter["address.city"] = {
      $regex: normalizeText(query.city),
      $options: "i",
    };
  }

  if (query.cuisine) {
    filter.cuisines = {
      $regex: normalizeText(query.cuisine),
      $options: "i",
    };
  }

  const isOpen = normalizeBoolean(query.isOpen);

  if (isOpen !== undefined) {
    filter.isOpen = isOpen;
  }

  const isAcceptingOrders = normalizeBoolean(
    query.isAcceptingOrders
  );

  if (isAcceptingOrders !== undefined) {
    filter.isAcceptingOrders =
      isAcceptingOrders;
  }

  const isApproved = normalizeBoolean(
    query.isApproved
  );

  if (isApproved !== undefined) {
    filter.isApproved = isApproved;
  }

  if (query.status) {
    filter.status = normalizeText(
      query.status
    ).toLowerCase();
  }

  return filter;
};

/**
 * GET /api/restaurants
 * Public restaurant listing.
 */
const getRestaurants = async (
  req,
  res,
  next
) => {
  try {
    const {
      page,
      limit,
      skip,
    } = getPagination(req);

    const filter = buildSearchFilter(
      req.query
    );

    if (req.query.admin !== "true") {
      filter.isApproved = true;
      filter.isActive = true;
    }

    let sort = {
      createdAt: -1,
    };

    switch (
      normalizeText(req.query.sort).toLowerCase()
    ) {
      case "rating":
      case "top_rated":
        sort = {
          "rating.average": -1,
          "rating.count": -1,
        };
        break;

      case "orders":
      case "popular":
        sort = {
          "stats.orderCount": -1,
        };
        break;

      case "newest":
        sort = {
          createdAt: -1,
        };
        break;

      case "name":
        sort = {
          name: 1,
        };
        break;

      default:
        break;
    }

    const [
      restaurants,
      total,
    ] = await Promise.all([
      Restaurant.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit),

      Restaurant.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: restaurants.map(
        safeRestaurant
      ),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(
          total / limit
        ),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/restaurants/:id
 */
const getRestaurantById = async (
  req,
  res,
  next
) => {
  try {
    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID.",
      });
    }

    const restaurant =
      await Restaurant.findOne({
        _id: req.params.id,
        isActive: true,
        isApproved: true,
      });

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: safeRestaurant(
        restaurant
      ),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/restaurants/slug/:slug
 */
const getRestaurantBySlug = async (
  req,
  res,
  next
) => {
  try {
    const slug = normalizeSlug(
      req.params.slug
    );

    if (!slug) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant slug.",
      });
    }

    const restaurant =
      await Restaurant.findOne({
        slug,
        isActive: true,
        isApproved: true,
      });

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: safeRestaurant(
        restaurant
      ),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/restaurants/:id/menu
 */
const getRestaurantMenu = async (
  req,
  res,
  next
) => {
  try {
    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID.",
      });
    }

    const restaurant =
      await Restaurant.findOne({
        _id: req.params.id,
        isActive: true,
        isApproved: true,
      }).select("_id name");

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
    }

    const [
      categories,
      foods,
    ] = await Promise.all([
      Category.find({
        restaurant: restaurant._id,
        active: true,
      }).sort({
        displayOrder: 1,
        name: 1,
      }),

      Food.find({
        restaurant: restaurant._id,
        active: true,
        "availability.isAvailable": true,
      }).sort({
        displayOrder: 1,
        name: 1,
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        restaurant,
        categories,
        foods,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/restaurants/:id/foods
 */
const getRestaurantFoods = async (
  req,
  res,
  next
) => {
  try {
    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID.",
      });
    }

    const restaurant =
      await Restaurant.findOne({
        _id: req.params.id,
        isActive: true,
        isApproved: true,
      }).select("_id name");

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
    }

    const {
      page,
      limit,
      skip,
    } = getPagination(req);

    const filter = {
      restaurant: restaurant._id,
      active: true,
    };

    if (req.query.category) {
      if (
        isValidObjectId(
          req.query.category
        )
      ) {
        filter.category =
          req.query.category;
      } else {
        filter.category =
          normalizeSlug(
            req.query.category
          );
      }
    }

    if (
      normalizeBoolean(
        req.query.available
      ) !== false
    ) {
      filter[
        "availability.isAvailable"
      ] = true;
    }

    const [
      foods,
      total,
    ] = await Promise.all([
      Food.find(filter)
        .sort({
          displayOrder: 1,
          name: 1,
        })
        .skip(skip)
        .limit(limit),

      Food.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: foods,
      restaurant,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(
          total / limit
        ),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/restaurants/:id/categories
 */
const getRestaurantCategories = async (
  req,
  res,
  next
) => {
  try {
    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID.",
      });
    }

    const restaurant =
      await Restaurant.findOne({
        _id: req.params.id,
        isActive: true,
        isApproved: true,
      }).select("_id name");

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
    }

    const categories =
      await Category.find({
        restaurant: restaurant._id,
        active: true,
      }).sort({
        displayOrder: 1,
        name: 1,
      });

    return res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/restaurants/nearby
 *
 * Requires longitude and latitude.
 */
const getNearbyRestaurants = async (
  req,
  res,
  next
) => {
  try {
    const latitude = Number(
      req.query.latitude
    );

    const longitude = Number(
      req.query.longitude
    );

    const maxDistance = Math.min(
      Math.max(
        Number(
          req.query.maxDistanceKm
        ) || 10,
        0.5
      ),
      50
    );

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Valid latitude and longitude are required.",
      });
    }

    const {
      page,
      limit,
    } = getPagination(req);

    const restaurants =
      await Restaurant.aggregate([
        {
          $geoNear: {
            near: {
              type: "Point",
              coordinates: [
                longitude,
                latitude,
              ],
            },
            distanceField:
              "distanceMeters",
            spherical: true,
            maxDistance:
              maxDistance * 1000,
            query: {
              isActive: true,
              isApproved: true,
            },
          },
        },

        {
          $skip:
            (page - 1) * limit,
        },

        {
          $limit: limit,
        },
      ]);

    return res.status(200).json({
      success: true,
      data: restaurants.map(
        (restaurant) => ({
          ...restaurant,
          distanceKm:
            Math.round(
              (restaurant.distanceMeters /
                1000) *
                100
            ) / 100,
        })
      ),
      pagination: {
        page,
        limit,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/restaurants/:id/availability
 */
const getRestaurantAvailability = async (
  req,
  res,
  next
) => {
  try {
    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID.",
      });
    }

    const restaurant =
      await Restaurant.findById(
        req.params.id
      );

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
    }

    const availability =
      typeof restaurant.getOrderAvailability ===
      "function"
        ? restaurant.getOrderAvailability()
        : {
            isOpen:
              restaurant.isOpen,
            isAcceptingOrders:
              restaurant.isAcceptingOrders,
          };

    return res.status(200).json({
      success: true,
      data: availability,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/restaurants
 *
 * Admin/restaurant-owner creation.
 */
const createRestaurant = async (
  req,
  res,
  next
) => {
  try {
    const {
      name,
      slug,
      description,
      phone,
      email,
      address,
      location,
      cuisines,
      tags,
      features,
      operatingHours,
      delivery,
      images,
      logo,
    } = req.body;

    if (!normalizeText(name)) {
      return res.status(400).json({
        success: false,
        message: "Restaurant name is required.",
      });
    }

    const generatedSlug =
      normalizeSlug(
        slug || name
      );

    if (!generatedSlug) {
      return res.status(400).json({
        success: false,
        message:
          "A valid restaurant slug is required.",
      });
    }

    const existing =
      await Restaurant.findOne({
        $or: [
          {
            slug: generatedSlug,
          },
          phone
            ? {
                phone:
                  normalizeText(
                    phone
                  ),
              }
            : null,
          email
            ? {
                email:
                  normalizeText(
                    email
                  ).toLowerCase(),
              }
            : null,
        ].filter(Boolean),
      });

    if (existing) {
      return res.status(409).json({
        success: false,
        message:
          "A restaurant with the same slug, phone, or email already exists.",
      });
    }

    const restaurant =
      await Restaurant.create({
        name: normalizeText(name),
        slug: generatedSlug,
        description:
          normalizeText(
            description
          ),
        phone: normalizeText(phone),
        email: normalizeText(
          email
        ).toLowerCase(),
        address,
        location,
        cuisines,
        tags,
        features,
        operatingHours,
        delivery,
        images,
        logo,
        isActive: true,
        isApproved: false,
      });

    return res.status(201).json({
      success: true,
      message:
        "Restaurant created successfully and is awaiting approval.",
      data: safeRestaurant(
        restaurant
      ),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "Restaurant with the supplied unique details already exists.",
      });
    }

    next(error);
  }
};

/**
 * PATCH /api/restaurants/:id
 */
const updateRestaurant = async (
  req,
  res,
  next
) => {
  try {
    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID.",
      });
    }

    const allowedFields = [
      "name",
      "description",
      "phone",
      "email",
      "address",
      "location",
      "cuisines",
      "tags",
      "features",
      "operatingHours",
      "delivery",
      "images",
      "logo",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (
        req.body[field] !== undefined
      ) {
        updates[field] =
          req.body[field];
      }
    }

    if (updates.name !== undefined) {
      updates.name =
        normalizeText(
          updates.name
        );

      if (!updates.name) {
        return res.status(400).json({
          success: false,
          message:
            "Restaurant name cannot be empty.",
        });
      }
    }

    if (updates.email !== undefined) {
      updates.email =
        normalizeText(
          updates.email
        ).toLowerCase();
    }

    if (updates.phone !== undefined) {
      updates.phone =
        normalizeText(
          updates.phone
        );
    }

    const restaurant =
      await Restaurant.findByIdAndUpdate(
        req.params.id,
        {
          $set: updates,
        },
        {
          new: true,
          runValidators: true,
        }
      );

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Restaurant updated successfully.",
      data: safeRestaurant(
        restaurant
      ),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "A restaurant with the supplied unique details already exists.",
      });
    }

    next(error);
  }
};

/**
 * PATCH /api/restaurants/:id/status
 */
const updateRestaurantStatus = async (
  req,
  res,
  next
) => {
  try {
    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID.",
      });
    }

    const {
      isActive,
      isOpen,
      isAcceptingOrders,
    } = req.body;

    const updates = {};

    const active =
      normalizeBoolean(isActive);

    const open =
      normalizeBoolean(isOpen);

    const accepting =
      normalizeBoolean(
        isAcceptingOrders
      );

    if (active !== undefined) {
      updates.isActive = active;
    }

    if (open !== undefined) {
      updates.isOpen = open;
    }

    if (
      accepting !== undefined
    ) {
      updates.isAcceptingOrders =
        accepting;
    }

    if (
      Object.keys(updates).length === 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "At least one valid status field is required.",
      });
    }

    const restaurant =
      await Restaurant.findByIdAndUpdate(
        req.params.id,
        {
          $set: updates,
        },
        {
          new: true,
          runValidators: true,
        }
      );

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Restaurant status updated successfully.",
      data: safeRestaurant(
        restaurant
      ),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/restaurants/:id/approval
 */
const updateRestaurantApproval = async (
  req,
  res,
  next
) => {
  try {
    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID.",
      });
    }

    const approved =
      normalizeBoolean(
        req.body.isApproved
      );

    if (approved === undefined) {
      return res.status(400).json({
        success: false,
        message:
          "isApproved must be true or false.",
      });
    }

    const restaurant =
      await Restaurant.findByIdAndUpdate(
        req.params.id,
        {
          $set: {
            isApproved: approved,
          },
        },
        {
          new: true,
          runValidators: true,
        }
      );

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: approved
        ? "Restaurant approved successfully."
        : "Restaurant approval revoked.",
      data: safeRestaurant(
        restaurant
      ),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/restaurant-owner/profile
 */
const getOwnerProfile = async (
  req,
  res,
  next
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const owner =
      await RestaurantOwner.findOne({
        user: userId,
      }).populate(
        "restaurant"
      );

    if (!owner) {
      return res.status(404).json({
        success: false,
        message:
          "Restaurant owner profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data:
        typeof owner.toSafeObject ===
        "function"
          ? owner.toSafeObject()
          : owner,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/restaurant-owner/restaurant
 */
const getOwnerRestaurant = async (
  req,
  res,
  next
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const owner =
      await RestaurantOwner.findOne({
        user: userId,
      }).select("restaurant");

    if (!owner?.restaurant) {
      return res.status(404).json({
        success: false,
        message:
          "Restaurant is not linked to this owner.",
      });
    }

    const restaurant =
      await Restaurant.findById(
        owner.restaurant
      );

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: safeRestaurant(
        restaurant
      ),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/restaurants
 */
const getAdminRestaurants = async (
  req,
  res,
  next
) => {
  try {
    const {
      page,
      limit,
      skip,
    } = getPagination(req);

    const filter =
      buildSearchFilter(
        req.query
      );

    if (
      req.query.isApproved !==
      undefined
    ) {
      const approved =
        normalizeBoolean(
          req.query.isApproved
        );

      if (approved !== undefined) {
        filter.isApproved =
          approved;
      }
    }

    if (
      req.query.isActive !==
      undefined
    ) {
      const active =
        normalizeBoolean(
          req.query.isActive
        );

      if (active !== undefined) {
        filter.isActive = active;
      }
    }

    const [
      restaurants,
      total,
    ] = await Promise.all([
      Restaurant.find(filter)
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Restaurant.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: restaurants.map(
        safeRestaurant
      ),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(
          total / limit
        ),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/restaurants/:id/stats
 */
const getRestaurantStats = async (
  req,
  res,
  next
) => {
  try {
    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID.",
      });
    }

    const restaurant =
      await Restaurant.findById(
        req.params.id
      ).select(
        "name rating stats isOpen isAcceptingOrders isActive isApproved"
      );

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
    }

    const [
      foodCount,
      categoryCount,
    ] = await Promise.all([
      Food.countDocuments({
        restaurant:
          restaurant._id,
      }),

      Category.countDocuments({
        restaurant:
          restaurant._id,
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        restaurant: {
          id: restaurant._id,
          name: restaurant.name,
          isOpen:
            restaurant.isOpen,
          isAcceptingOrders:
            restaurant.isAcceptingOrders,
          isActive:
            restaurant.isActive,
          isApproved:
            restaurant.isApproved,
        },
        rating:
          restaurant.rating,
        stats:
          restaurant.stats,
        foodCount,
        categoryCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRestaurants,
  getRestaurantById,
  getRestaurantBySlug,
  getRestaurantMenu,
  getRestaurantFoods,
  getRestaurantCategories,
  getNearbyRestaurants,
  getRestaurantAvailability,
  createRestaurant,
  updateRestaurant,
  updateRestaurantStatus,
  updateRestaurantApproval,
  getOwnerProfile,
  getOwnerRestaurant,
  getAdminRestaurants,
  getRestaurantStats,
};