const mongoose = require("mongoose");

const Offer = require("../models/Offer");
const Restaurant = require("../models/Restaurant");
const Food = require("../models/Food");
const Category = require("../models/Category");

const getUserId = (req) => req.user?._id || req.user?.id;

const isValidObjectId = (value) =>
  mongoose.Types.ObjectId.isValid(value);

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

const getSafeOffer = (offer) => {
  if (!offer) return null;

  return typeof offer.toSafeObject === "function"
    ? offer.toSafeObject()
    : offer;
};

const normalizeBoolean = (value) => {
  if (typeof value === "boolean") return value;

  if (typeof value !== "string") return null;

  if (value.toLowerCase() === "true") return true;
  if (value.toLowerCase() === "false") return false;

  return null;
};

const normalizeCode = (code) =>
  String(code || "")
    .trim()
    .toUpperCase();

const normalizeIdArray = (value) => {
  if (value === undefined || value === null) {
    return undefined;
  }

  const values = Array.isArray(value)
    ? value
    : [value];

  return values.map((item) => String(item).trim());
};

const validateIdArray = (values, fieldName) => {
  if (!values) return null;

  const invalid = values.find(
    (value) => !isValidObjectId(value)
  );

  if (invalid) {
    return `${fieldName} contains an invalid ID.`;
  }

  return null;
};

const getOfferScope = (offer) => {
  if (offer.restaurant) return "restaurant";
  if (offer.food) return "food";
  if (offer.category) return "category";
  return "global";
};

/**
 * GET /api/offers
 * Get currently available offers.
 */
const getOffers = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req);

    const filter = {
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

      filter.$or = [
        {
          restaurants: req.query.restaurantId,
        },
        {
          restaurants: {
            $size: 0,
          },
        },
      ];
    }

    if (req.query.type) {
      filter.offerType = String(
        req.query.type
      ).trim();
    }

    if (req.query.featured !== undefined) {
      const featured = normalizeBoolean(
        req.query.featured
      );

      if (featured === null) {
        return res.status(400).json({
          success: false,
          message:
            "featured must be true or false.",
        });
      }

      filter.featured = featured;
    }

    const now = new Date();

    filter.startDate = {
      $lte: now,
    };

    filter.endDate = {
      $gte: now,
    };

    const [offers, total] = await Promise.all([
      Offer.find(filter)
        .populate(
          "restaurants",
          "name logo rating isOpen isActive"
        )
        .populate(
          "foods",
          "name images pricing active"
        )
        .populate(
          "categories",
          "name slug image"
        )
        .sort({
          priority: -1,
          featured: -1,
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Offer.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: offers.map(getSafeOffer),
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
 * GET /api/offers/:id
 * Get one offer.
 */
const getOfferById = async (
  req,
  res,
  next
) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid offer ID.",
      });
    }

    const offer = await Offer.findById(
      req.params.id
    )
      .populate(
        "restaurants",
        "name logo images rating isOpen isActive"
      )
      .populate(
        "foods",
        "name images pricing active restaurant"
      )
      .populate(
        "categories",
        "name slug image"
      );

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: "Offer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: getSafeOffer(offer),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/offers/code/:code
 * Find an offer by code.
 */
const getOfferByCode = async (
  req,
  res,
  next
) => {
  try {
    const code = normalizeCode(
      req.params.code
    );

    if (!code) {
      return res.status(400).json({
        success: false,
        message: "Offer code is required.",
      });
    }

    const offer = await Offer.findOne({
      code,
      active: true,
    })
      .populate(
        "restaurants",
        "name logo rating isOpen isActive"
      )
      .populate(
        "foods",
        "name images pricing active restaurant"
      )
      .populate(
        "categories",
        "name slug image"
      );

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: "Offer not found or inactive.",
      });
    }

    if (
      typeof offer.isCurrentlyValid ===
      "function" &&
      !offer.isCurrentlyValid()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "This offer is currently unavailable.",
      });
    }

    return res.status(200).json({
      success: true,
      data: getSafeOffer(offer),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/offers/validate
 * Validate an offer against an order/cart context.
 */
const validateOffer = async (
  req,
  res,
  next
) => {
  try {
    const code = normalizeCode(
      req.body.code
    );

    if (!code) {
      return res.status(400).json({
        success: false,
        message: "Offer code is required.",
      });
    }

    const offer = await Offer.findOne({
      code,
      active: true,
    });

    if (!offer) {
      return res.status(404).json({
        success: false,
        message:
          "Offer not found or inactive.",
      });
    }

    if (
      typeof offer.isCurrentlyValid ===
        "function" &&
      !offer.isCurrentlyValid()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "This offer is expired or not currently active.",
      });
    }

    if (
      typeof offer.hasUsageRemaining ===
        "function" &&
      !offer.hasUsageRemaining()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "This offer has reached its usage limit.",
      });
    }

    const restaurantId =
      req.body.restaurantId;

    if (restaurantId) {
      if (!isValidObjectId(restaurantId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid restaurant ID.",
        });
      }

      if (
        typeof offer.isRestaurantEligible ===
          "function" &&
        !offer.isRestaurantEligible(
          restaurantId
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "This offer is not valid for the selected restaurant.",
        });
      }
    }

    let discount = 0;

    const subtotal = Number(
      req.body.subtotal || 0
    );

    if (
      !Number.isFinite(subtotal) ||
      subtotal < 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Subtotal must be a valid non-negative number.",
      });
    }

    if (
      offer.minOrderValue &&
      subtotal < Number(offer.minOrderValue)
    ) {
      return res.status(400).json({
        success: false,
        message: `Minimum order value for this offer is ₹${offer.minOrderValue}.`,
      });
    }

    if (
      typeof offer.calculateDiscount ===
      "function"
    ) {
      try {
        discount = Number(
          offer.calculateDiscount(
            subtotal,
            req.body.items || []
          )
        );
      } catch {
        discount = 0;
      }
    }

    if (!Number.isFinite(discount)) {
      discount = 0;
    }

    discount = Math.max(
      0,
      Math.min(discount, subtotal)
    );

    return res.status(200).json({
      success: true,
      valid: true,
      message: "Offer is valid.",
      data: {
        offer: getSafeOffer(offer),
        discount,
        finalSubtotal:
          subtotal - discount,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/offers
 * Create an offer.
 */
const createOffer = async (
  req,
  res,
  next
) => {
  try {
    const data = {
      ...req.body,
    };

    delete data._id;
    delete data.createdAt;
    delete data.updatedAt;

    if (data.code) {
      data.code = normalizeCode(data.code);
    }

    const arrayFields = [
      "restaurants",
      "foods",
      "categories",
      "paymentMethods",
    ];

    for (const field of arrayFields) {
      if (data[field] !== undefined) {
        data[field] = normalizeIdArray(
          data[field]
        );
      }
    }

    for (const field of [
      "restaurants",
      "foods",
      "categories",
    ]) {
      const errorMessage = validateIdArray(
        data[field],
        field
      );

      if (errorMessage) {
        return res.status(400).json({
          success: false,
          message: errorMessage,
        });
      }
    }

    if (data.restaurants?.length) {
      const count =
        await Restaurant.countDocuments({
          _id: {
            $in: data.restaurants,
          },
        });

      if (count !== data.restaurants.length) {
        return res.status(400).json({
          success: false,
          message:
            "One or more restaurant IDs are invalid.",
        });
      }
    }

    if (data.foods?.length) {
      const count =
        await Food.countDocuments({
          _id: {
            $in: data.foods,
          },
        });

      if (count !== data.foods.length) {
        return res.status(400).json({
          success: false,
          message:
            "One or more food IDs are invalid.",
        });
      }
    }

    if (data.categories?.length) {
      const count =
        await Category.countDocuments({
          _id: {
            $in: data.categories,
          },
        });

      if (count !== data.categories.length) {
        return res.status(400).json({
          success: false,
          message:
            "One or more category IDs are invalid.",
        });
      }
    }

    const offer = await Offer.create(data);

    return res.status(201).json({
      success: true,
      message: "Offer created successfully.",
      data: getSafeOffer(offer),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/offers/:id
 * Update an offer.
 */
const updateOffer = async (
  req,
  res,
  next
) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid offer ID.",
      });
    }

    const offer = await Offer.findById(
      req.params.id
    );

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: "Offer not found.",
      });
    }

    const protectedFields = [
      "_id",
      "createdAt",
      "updatedAt",
      "usageCount",
    ];

    for (const [key, value] of Object.entries(
      req.body
    )) {
      if (protectedFields.includes(key)) {
        continue;
      }

      if (key === "code") {
        offer.code = normalizeCode(value);
      } else if (
        [
          "restaurants",
          "foods",
          "categories",
        ].includes(key)
      ) {
        const values =
          normalizeIdArray(value);

        const errorMessage =
          validateIdArray(
            values,
            key
          );

        if (errorMessage) {
          return res.status(400).json({
            success: false,
            message: errorMessage,
          });
        }

        offer[key] = values;
      } else {
        offer[key] = value;
      }
    }

    await offer.save();

    return res.status(200).json({
      success: true,
      message: "Offer updated successfully.",
      data: getSafeOffer(offer),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/offers/:id
 * Soft-delete an offer.
 */
const deleteOffer = async (
  req,
  res,
  next
) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid offer ID.",
      });
    }

    const offer = await Offer.findById(
      req.params.id
    );

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: "Offer not found.",
      });
    }

    offer.active = false;

    await offer.save();

    return res.status(200).json({
      success: true,
      message: "Offer removed successfully.",
      data: getSafeOffer(offer),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/offers/:id/status
 * Activate/deactivate an offer.
 */
const updateOfferStatus = async (
  req,
  res,
  next
) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid offer ID.",
      });
    }

    const active = normalizeBoolean(
      req.body.active
    );

    if (active === null) {
      return res.status(400).json({
        success: false,
        message: "active must be true or false.",
      });
    }

    const offer =
      await Offer.findByIdAndUpdate(
        req.params.id,
        {
          $set: {
            active,
          },
        },
        {
          new: true,
          runValidators: true,
        }
      );

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: "Offer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: active
        ? "Offer activated successfully."
        : "Offer deactivated successfully.",
      data: getSafeOffer(offer),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/offers/:id/featured
 * Mark/unmark an offer as featured.
 */
const updateFeaturedStatus = async (
  req,
  res,
  next
) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid offer ID.",
      });
    }

    const featured = normalizeBoolean(
      req.body.featured
    );

    if (featured === null) {
      return res.status(400).json({
        success: false,
        message:
          "featured must be true or false.",
      });
    }

    const offer =
      await Offer.findByIdAndUpdate(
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

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: "Offer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: featured
        ? "Offer marked as featured."
        : "Offer removed from featured offers.",
      data: getSafeOffer(offer),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/offers/:id/usage
 * Increment usage count.
 *
 * This should normally be called internally after
 * a successful order, not directly by customers.
 */
const incrementOfferUsage = async (
  req,
  res,
  next
) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid offer ID.",
      });
    }

    const offer =
      await Offer.findById(
        req.params.id
      );

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: "Offer not found.",
      });
    }

    if (
      typeof offer.hasUsageRemaining ===
        "function" &&
      !offer.hasUsageRemaining()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Offer usage limit has been reached.",
      });
    }

    if (
      typeof offer.usageCount ===
      "number"
    ) {
      offer.usageCount += 1;
    } else {
      offer.usageCount = 1;
    }

    await offer.save();

    return res.status(200).json({
      success: true,
      message:
        "Offer usage updated successfully.",
      data: getSafeOffer(offer),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/offers
 * Admin offer listing.
 */
const getAdminOffers = async (
  req,
  res,
  next
) => {
  try {
    const { page, limit, skip } = getPagination(req);

    const filter = {};

    if (req.query.active !== undefined) {
      const active = normalizeBoolean(
        req.query.active
      );

      if (active === null) {
        return res.status(400).json({
          success: false,
          message:
            "active must be true or false.",
        });
      }

      filter.active = active;
    }

    if (req.query.featured !== undefined) {
      const featured = normalizeBoolean(
        req.query.featured
      );

      if (featured === null) {
        return res.status(400).json({
          success: false,
          message:
            "featured must be true or false.",
        });
      }

      filter.featured = featured;
    }

    if (req.query.type) {
      filter.offerType = String(
        req.query.type
      ).trim();
    }

    if (req.query.search) {
      const search = String(
        req.query.search
      ).trim();

      filter.$or = [
        {
          title: {
            $regex: search,
            $options: "i",
          },
        },
        {
          code: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    const [offers, total] = await Promise.all([
      Offer.find(filter)
        .populate(
          "restaurants",
          "name logo"
        )
        .populate(
          "foods",
          "name"
        )
        .populate(
          "categories",
          "name"
        )
        .sort({
          priority: -1,
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Offer.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: offers.map(getSafeOffer),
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
 * GET /api/admin/offers/stats
 * Get offer statistics.
 */
const getOfferStats = async (
  req,
  res,
  next
) => {
  try {
    const now = new Date();

    const [
      total,
      active,
      featured,
      expired,
      upcoming,
      usageResult,
    ] = await Promise.all([
      Offer.countDocuments({}),

      Offer.countDocuments({
        active: true,
        startDate: {
          $lte: now,
        },
        endDate: {
          $gte: now,
        },
      }),

      Offer.countDocuments({
        active: true,
        featured: true,
      }),

      Offer.countDocuments({
        endDate: {
          $lt: now,
        },
      }),

      Offer.countDocuments({
        startDate: {
          $gt: now,
        },
      }),

      Offer.aggregate([
        {
          $group: {
            _id: null,
            totalUsage: {
              $sum: {
                $ifNull: [
                  "$usageCount",
                  0,
                ],
              },
            },
          },
        },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        total,
        active,
        featured,
        expired,
        upcoming,
        totalUsage:
          usageResult[0]?.totalUsage || 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOffers,
  getOfferById,
  getOfferByCode,
  validateOffer,
  createOffer,
  updateOffer,
  deleteOffer,
  updateOfferStatus,
  updateFeaturedStatus,
  incrementOfferUsage,
  getAdminOffers,
  getOfferStats,
};