const mongoose = require("mongoose");

const User = require("../models/User");
const Restaurant = require("../models/Restaurant");
const RestaurantOwner = require("../models/RestaurantOwner");
const Food = require("../models/Food");
const Order = require("../models/Order");
const Payment = require("../models/Payment");
const DeliveryPartner = require("../models/DeliveryPartner");
const Review = require("../models/Review");
const SupportTicket = require("../models/SupportTicket");
const Coupon = require("../models/Coupon");
const Offer = require("../models/Offer");
const Notification = require("../models/Notification");

const sendResponse = (res, statusCode, success, message, data = null) => {
  const response = {
    success,
    message,
  };

  if (data !== null) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
};

const getUserId = (req) => {
  return req.user?._id || req.user?.id || req.user?.userId || null;
};

const isValidObjectId = (value) => {
  return mongoose.Types.ObjectId.isValid(value);
};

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

const parseBoolean = (value) => {
  if (value === undefined || value === null) {
    return undefined;
  }

  if (typeof value === "boolean") {
    return value;
  }

  if (["true", "1", "yes"].includes(String(value).toLowerCase())) {
    return true;
  }

  if (["false", "0", "no"].includes(String(value).toLowerCase())) {
    return false;
  }

  return undefined;
};

const parseDate = (value, endOfDay = false) => {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  if (endOfDay) {
    date.setHours(23, 59, 59, 999);
  }

  return date;
};

const buildDateRange = (req) => {
  const from = parseDate(req.query.from);
  const to = parseDate(req.query.to, true);

  if (req.query.from && !from) {
    return {
      error: "Invalid 'from' date.",
    };
  }

  if (req.query.to && !to) {
    return {
      error: "Invalid 'to' date.",
    };
  }

  if (from && to && from > to) {
    return {
      error: "'from' date cannot be later than 'to' date.",
    };
  }

  if (!from && !to) {
    return {
      range: null,
    };
  }

  const range = {};

  if (from) {
    range.$gte = from;
  }

  if (to) {
    range.$lte = to;
  }

  return {
    range,
  };
};

const safeUser = (user) => {
  if (!user) {
    return null;
  }

  if (typeof user.toSafeObject === "function") {
    return user.toSafeObject();
  }

  const object =
    typeof user.toObject === "function" ? user.toObject() : { ...user };

  delete object.password;
  delete object.passwordResetToken;
  delete object.passwordResetExpires;
  delete object.otp;
  delete object.refreshToken;
  delete object.refreshTokens;

  return object;
};

const getNumericValue = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

/**
 * Admin dashboard overview.
 *
 * Returns platform-level operational metrics without exposing
 * sensitive payment credentials or user passwords.
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const dateResult = buildDateRange(req);

    if (dateResult.error) {
      return sendResponse(res, 400, false, dateResult.error);
    }

    const dateRange = dateResult.range;

    const [
      totalUsers,
      activeUsers,
      totalRestaurants,
      pendingRestaurants,
      activeRestaurants,
      totalFoods,
      activeFoods,
      totalOrders,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      totalDeliveryPartners,
      onlineDeliveryPartners,
      pendingSupportTickets,
      pendingReviews,
      totalCoupons,
      activeCoupons,
      totalOffers,
      activeOffers,
      revenueResult,
      platformFeeResult,
      discountResult,
    ] = await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ isActive: true }),

      Restaurant.countDocuments({}),
      Restaurant.countDocuments({ approvalStatus: "pending" }),
      Restaurant.countDocuments({
        isActive: true,
        approvalStatus: "approved",
      }),

      Food.countDocuments({}),
      Food.countDocuments({
        isActive: true,
        isAvailable: true,
      }),

      Order.countDocuments(dateRange ? { createdAt: dateRange } : {}),
      Order.countDocuments({
        ...(dateRange ? { createdAt: dateRange } : {}),
        status: {
          $in: [
            "placed",
            "confirmed",
            "preparing",
            "ready_for_pickup",
            "picked_up",
            "out_for_delivery",
          ],
        },
      }),
      Order.countDocuments({
        ...(dateRange ? { createdAt: dateRange } : {}),
        status: "delivered",
      }),
      Order.countDocuments({
        ...(dateRange ? { createdAt: dateRange } : {}),
        status: "cancelled",
      }),

      DeliveryPartner.countDocuments({}),
      DeliveryPartner.countDocuments({
        isActive: true,
        isOnline: true,
      }),

      SupportTicket.countDocuments({
        status: {
          $in: [
            "open",
            "in_progress",
            "waiting_for_customer",
            "waiting_for_restaurant",
            "waiting_for_delivery_partner",
            "reopened",
          ],
        },
      }),

      Review.countDocuments({
        moderationStatus: "pending",
      }),

      Coupon.countDocuments({}),
      Coupon.countDocuments({
        isActive: true,
      }),

      Offer.countDocuments({}),
      Offer.countDocuments({
        isActive: true,
      }),

      Order.aggregate([
        {
          $match: {
            status: "delivered",
            ...(dateRange ? { createdAt: dateRange } : {}),
          },
        },
        {
          $group: {
            _id: null,
            revenue: {
              $sum: {
                $ifNull: ["$grandTotal", 0],
              },
            },
          },
        },
      ]),

      Order.aggregate([
        {
          $match: {
            status: "delivered",
            ...(dateRange ? { createdAt: dateRange } : {}),
          },
        },
        {
          $group: {
            _id: null,
            platformFees: {
              $sum: {
                $ifNull: ["$platformFee", 0],
              },
            },
          },
        },
      ]),

      Order.aggregate([
        {
          $match: {
            status: "delivered",
            ...(dateRange ? { createdAt: dateRange } : {}),
          },
        },
        {
          $group: {
            _id: null,
            discounts: {
              $sum: {
                $ifNull: ["$totalDiscount", 0],
              },
            },
          },
        },
      ]),
    ]);

    const revenue = getNumericValue(revenueResult[0]?.revenue);
    const platformFees = getNumericValue(
      platformFeeResult[0]?.platformFees
    );
    const discounts = getNumericValue(discountResult[0]?.discounts);

    return sendResponse(
      res,
      200,
      true,
      "Admin dashboard statistics fetched successfully.",
      {
        users: {
          total: totalUsers,
          active: activeUsers,
          inactive: totalUsers - activeUsers,
        },
        restaurants: {
          total: totalRestaurants,
          active: activeRestaurants,
          pendingApproval: pendingRestaurants,
        },
        foods: {
          total: totalFoods,
          active: activeFoods,
        },
        orders: {
          total: totalOrders,
          active: pendingOrders,
          completed: completedOrders,
          cancelled: cancelledOrders,
        },
        deliveryPartners: {
          total: totalDeliveryPartners,
          online: onlineDeliveryPartners,
        },
        support: {
          openTickets: pendingSupportTickets,
        },
        reviews: {
          pendingModeration: pendingReviews,
        },
        promotions: {
          coupons: totalCoupons,
          activeCoupons,
          offers: totalOffers,
          activeOffers,
        },
        financial: {
          deliveredOrderRevenue: Number(revenue.toFixed(2)),
          platformFees: Number(platformFees.toFixed(2)),
          discounts: Number(discounts.toFixed(2)),
          currency: "INR",
        },
        dateRange: {
          from: dateRange?.$gte || null,
          to: dateRange?.$lte || null,
        },
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Get paginated users.
 */
const getUsers = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req);

    const filter = {};

    if (req.query.role) {
      const roles = String(req.query.role)
        .split(",")
        .map((role) => role.trim())
        .filter(Boolean);

      if (roles.length > 0) {
        filter.role = {
          $in: roles,
        };
      }
    }

    const isActive = parseBoolean(req.query.isActive);

    if (isActive !== undefined) {
      filter.isActive = isActive;
    }

    if (req.query.search) {
      const search = String(req.query.search).trim();

      if (search.length > 0) {
        const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        filter.$or = [
          {
            name: {
              $regex: escaped,
              $options: "i",
            },
          },
          {
            email: {
              $regex: escaped,
              $options: "i",
            },
          },
          {
            phone: {
              $regex: escaped,
              $options: "i",
            },
          },
        ];
      }
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("-password -otp -passwordResetToken -refreshToken")
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit)
        .lean(),

      User.countDocuments(filter),
    ]);

    return sendResponse(
      res,
      200,
      true,
      "Users fetched successfully.",
      {
        users,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Get one user by ID.
 */
const getUserById = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!isValidObjectId(userId)) {
      return sendResponse(res, 400, false, "Invalid user ID.");
    }

    const user = await User.findById(userId).select(
      "-password -otp -passwordResetToken -refreshToken"
    );

    if (!user) {
      return sendResponse(res, 404, false, "User not found.");
    }

    const [
      orderCount,
      deliveredOrderCount,
      cancelledOrderCount,
      reviewCount,
      favoriteCount,
    ] = await Promise.all([
      Order.countDocuments({
        user: user._id,
      }),
      Order.countDocuments({
        user: user._id,
        status: "delivered",
      }),
      Order.countDocuments({
        user: user._id,
        status: "cancelled",
      }),
      Review.countDocuments({
        user: user._id,
      }),
      FavoriteCountForUser(user._id),
    ]);

    return sendResponse(
      res,
      200,
      true,
      "User fetched successfully.",
      {
        user: safeUser(user),
        statistics: {
          totalOrders: orderCount,
          deliveredOrders: deliveredOrderCount,
          cancelledOrders: cancelledOrderCount,
          reviews: reviewCount,
          favorites: favoriteCount,
        },
      }
    );
  } catch (error) {
    return next(error);
  }
};

const FavoriteCountForUser = async (userId) => {
  const Favorite = require("../models/Favorite");

  return Favorite.countDocuments({
    user: userId,
    isActive: true,
  });
};

/**
 * Update a user's account status or role.
 *
 * Admin accounts cannot be silently converted through this endpoint.
 * A dedicated privileged workflow should be used for super-admin
 * changes in production.
 */
const updateUserStatus = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const adminId = getUserId(req);

    if (!isValidObjectId(userId)) {
      return sendResponse(res, 400, false, "Invalid user ID.");
    }

    const user = await User.findById(userId);

    if (!user) {
      return sendResponse(res, 404, false, "User not found.");
    }

    if (
      adminId &&
      user._id.toString() === String(adminId) &&
      req.body.isActive === false
    ) {
      return sendResponse(
        res,
        400,
        false,
        "You cannot deactivate your own admin account."
      );
    }

    if (req.body.isActive !== undefined) {
      const isActive = parseBoolean(req.body.isActive);

      if (isActive === undefined) {
        return sendResponse(
          res,
          400,
          false,
          "isActive must be true or false."
        );
      }

      user.isActive = isActive;
    }

    if (req.body.role !== undefined) {
      const allowedRoles = [
        "customer",
        "restaurant_owner",
        "delivery_partner",
        "admin",
      ];

      if (!allowedRoles.includes(req.body.role)) {
        return sendResponse(
          res,
          400,
          false,
          "Invalid user role."
        );
      }

      /*
       * Prevent an admin from changing their own role.
       */
      if (
        adminId &&
        user._id.toString() === String(adminId) &&
        req.body.role !== user.role
      ) {
        return sendResponse(
          res,
          403,
          false,
          "You cannot change your own admin role."
        );
      }

      user.role = req.body.role;
    }

    if (!user.isActive) {
      user.passwordChangedAt = new Date();
    }

    await user.save();

    return sendResponse(
      res,
      200,
      true,
      "User account updated successfully.",
      {
        user: safeUser(user),
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Get restaurants for administration.
 */
const getRestaurants = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req);

    const filter = {};

    if (req.query.approvalStatus) {
      filter.approvalStatus = req.query.approvalStatus;
    }

    const isActive = parseBoolean(req.query.isActive);

    if (isActive !== undefined) {
      filter.isActive = isActive;
    }

    const isOpen = parseBoolean(req.query.isOpen);

    if (isOpen !== undefined) {
      filter.isOpen = isOpen;
    }

    if (req.query.search) {
      const search = String(req.query.search).trim();

      if (search) {
        const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        filter.$or = [
          {
            name: {
              $regex: escaped,
              $options: "i",
            },
          },
          {
            city: {
              $regex: escaped,
              $options: "i",
            },
          },
          {
            area: {
              $regex: escaped,
              $options: "i",
            },
          },
          {
            phone: {
              $regex: escaped,
              $options: "i",
            },
          },
        ];
      }
    }

    const [restaurants, total] = await Promise.all([
      Restaurant.find(filter)
        .populate("owner", "name email phone")
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit)
        .lean(),

      Restaurant.countDocuments(filter),
    ]);

    return sendResponse(
      res,
      200,
      true,
      "Restaurants fetched successfully.",
      {
        restaurants,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Approve or reject a restaurant.
 */
const updateRestaurantApproval = async (req, res, next) => {
  try {
    const { restaurantId } = req.params;
    const adminId = getUserId(req);

    if (!isValidObjectId(restaurantId)) {
      return sendResponse(
        res,
        400,
        false,
        "Invalid restaurant ID."
      );
    }

    const allowedStatuses = [
      "pending",
      "approved",
      "rejected",
      "suspended",
    ];

    if (!allowedStatuses.includes(req.body.approvalStatus)) {
      return sendResponse(
        res,
        400,
        false,
        "Invalid approval status."
      );
    }

    const restaurant = await Restaurant.findById(restaurantId);

    if (!restaurant) {
      return sendResponse(
        res,
        404,
        false,
        "Restaurant not found."
      );
    }

    restaurant.approvalStatus = req.body.approvalStatus;

    if (req.body.approvalStatus === "approved") {
      restaurant.isActive = true;
    }

    if (
      ["rejected", "suspended"].includes(
        req.body.approvalStatus
      )
    ) {
      restaurant.isActive = false;
      restaurant.isAcceptingOrders = false;
    }

    await restaurant.save();

    /*
     * Keep RestaurantOwner onboarding state synchronized when
     * an owner record exists.
     */
    if (restaurant.owner) {
      const ownerUpdate = {};

      if (req.body.approvalStatus === "approved") {
        ownerUpdate.onboardingStatus = "approved";
        ownerUpdate.isVerified = true;
        ownerUpdate.verifiedAt = new Date();
      } else if (req.body.approvalStatus === "rejected") {
        ownerUpdate.onboardingStatus = "rejected";
        ownerUpdate.isVerified = false;

        if (req.body.reason) {
          ownerUpdate.onboardingNotes = String(
            req.body.reason
          ).trim();
        }
      } else if (req.body.approvalStatus === "suspended") {
        ownerUpdate.isActive = false;

        if (req.body.reason) {
          ownerUpdate.onboardingNotes = String(
            req.body.reason
          ).trim();
        }
      }

      if (Object.keys(ownerUpdate).length > 0) {
        await RestaurantOwner.findOneAndUpdate(
          {
            restaurant: restaurant._id,
          },
          {
            $set: ownerUpdate,
          }
        );
      }
    }

    if (adminId) {
      await Notification.create({
        user: restaurant.owner || adminId,
        type: "restaurant",
        title: "Restaurant approval updated",
        message: `Your restaurant "${restaurant.name}" status is now ${restaurant.approvalStatus}.`,
        source: "admin",
        priority:
          restaurant.approvalStatus === "approved"
            ? "normal"
            : "high",
        restaurant: restaurant._id,
      }).catch(() => {
        /*
         * Notification failure should not roll back the core
         * restaurant approval operation.
         */
      });
    }

    return sendResponse(
      res,
      200,
      true,
      "Restaurant approval status updated successfully.",
      {
        restaurant: restaurant.toSafeObject
          ? restaurant.toSafeObject()
          : restaurant.toObject(),
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Activate or deactivate a restaurant.
 */
const updateRestaurantStatus = async (req, res, next) => {
  try {
    const { restaurantId } = req.params;

    if (!isValidObjectId(restaurantId)) {
      return sendResponse(
        res,
        400,
        false,
        "Invalid restaurant ID."
      );
    }

    const isActive = parseBoolean(req.body.isActive);

    if (isActive === undefined) {
      return sendResponse(
        res,
        400,
        false,
        "isActive must be true or false."
      );
    }

    const restaurant = await Restaurant.findById(restaurantId);

    if (!restaurant) {
      return sendResponse(
        res,
        404,
        false,
        "Restaurant not found."
      );
    }

    restaurant.isActive = isActive;

    if (!isActive) {
      restaurant.isAcceptingOrders = false;
    }

    await restaurant.save();

    return sendResponse(
      res,
      200,
      true,
      `Restaurant ${isActive ? "activated" : "deactivated"} successfully.`,
      {
        restaurant: restaurant.toSafeObject
          ? restaurant.toSafeObject()
          : restaurant.toObject(),
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Get paginated orders for the admin panel.
 */
const getOrders = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req);

    const filter = {};

    if (req.query.status) {
      const statuses = String(req.query.status)
        .split(",")
        .map((status) => status.trim())
        .filter(Boolean);

      if (statuses.length === 1) {
        filter.status = statuses[0];
      } else if (statuses.length > 1) {
        filter.status = {
          $in: statuses,
        };
      }
    }

    if (req.query.paymentStatus) {
      filter.paymentStatus = req.query.paymentStatus;
    }

    if (req.query.restaurantId) {
      if (!isValidObjectId(req.query.restaurantId)) {
        return sendResponse(
          res,
          400,
          false,
          "Invalid restaurant ID."
        );
      }

      filter.restaurant = req.query.restaurantId;
    }

    if (req.query.userId) {
      if (!isValidObjectId(req.query.userId)) {
        return sendResponse(
          res,
          400,
          false,
          "Invalid user ID."
        );
      }

      filter.user = req.query.userId;
    }

    if (req.query.deliveryPartnerId) {
      if (!isValidObjectId(req.query.deliveryPartnerId)) {
        return sendResponse(
          res,
          400,
          false,
          "Invalid delivery partner ID."
        );
      }

      filter.deliveryPartner = req.query.deliveryPartnerId;
    }

    const dateResult = buildDateRange(req);

    if (dateResult.error) {
      return sendResponse(res, 400, false, dateResult.error);
    }

    if (dateResult.range) {
      filter.createdAt = dateResult.range;
    }

    if (req.query.search) {
      const search = String(req.query.search).trim();

      if (search) {
        const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        filter.orderNumber = {
          $regex: escaped,
          $options: "i",
        };
      }
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate("user", "name email phone")
        .populate("restaurant", "name phone city area")
        .populate("deliveryPartner", "fullName phone")
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit)
        .lean(),

      Order.countDocuments(filter),
    ]);

    return sendResponse(
      res,
      200,
      true,
      "Orders fetched successfully.",
      {
        orders,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Get payment records for administration.
 */
const getPayments = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req);

    const filter = {};

    if (req.query.status) {
      filter.status = req.query.status;
    }

    if (req.query.provider) {
      filter.provider = req.query.provider;
    }

    if (req.query.method) {
      filter.method = req.query.method;
    }

    if (req.query.userId) {
      if (!isValidObjectId(req.query.userId)) {
        return sendResponse(
          res,
          400,
          false,
          "Invalid user ID."
        );
      }

      filter.user = req.query.userId;
    }

    const dateResult = buildDateRange(req);

    if (dateResult.error) {
      return sendResponse(res, 400, false, dateResult.error);
    }

    if (dateResult.range) {
      filter.createdAt = dateResult.range;
    }

    const [payments, total] = await Promise.all([
      Payment.find(filter)
        .select(
          "-razorpaySignature -providerResponse -razorpayPaymentId"
        )
        .populate("user", "name email phone")
        .populate("order", "orderNumber grandTotal status")
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit)
        .lean(),

      Payment.countDocuments(filter),
    ]);

    return sendResponse(
      res,
      200,
      true,
      "Payments fetched successfully.",
      {
        payments,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Get delivery partners for administration.
 */
const getDeliveryPartners = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req);

    const filter = {};

    if (req.query.onboardingStatus) {
      filter.onboardingStatus = req.query.onboardingStatus;
    }

    const isOnline = parseBoolean(req.query.isOnline);

    if (isOnline !== undefined) {
      filter.isOnline = isOnline;
    }

    const isAvailable = parseBoolean(req.query.isAvailable);

    if (isAvailable !== undefined) {
      filter.isAvailable = isAvailable;
    }

    const isActive = parseBoolean(req.query.isActive);

    if (isActive !== undefined) {
      filter.isActive = isActive;
    }

    if (req.query.search) {
      const search = String(req.query.search).trim();

      if (search) {
        const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        filter.$or = [
          {
            fullName: {
              $regex: escaped,
              $options: "i",
            },
          },
          {
            phone: {
              $regex: escaped,
              $options: "i",
            },
          },
          {
            "vehicle.registrationNumber": {
              $regex: escaped,
              $options: "i",
            },
          },
        ];
      }
    }

    const [deliveryPartners, total] = await Promise.all([
      DeliveryPartner.find(filter)
        .select("-bankAccount.accountNumber")
        .populate("user", "name email phone")
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit)
        .lean(),

      DeliveryPartner.countDocuments(filter),
    ]);

    return sendResponse(
      res,
      200,
      true,
      "Delivery partners fetched successfully.",
      {
        deliveryPartners,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Approve, reject, or suspend a delivery partner.
 */
const updateDeliveryPartnerStatus = async (req, res, next) => {
  try {
    const { deliveryPartnerId } = req.params;

    if (!isValidObjectId(deliveryPartnerId)) {
      return sendResponse(
        res,
        400,
        false,
        "Invalid delivery partner ID."
      );
    }

    const allowedStatuses = [
      "pending",
      "documents_pending",
      "verification_pending",
      "approved",
      "rejected",
      "suspended",
    ];

    if (!allowedStatuses.includes(req.body.onboardingStatus)) {
      return sendResponse(
        res,
        400,
        false,
        "Invalid onboarding status."
      );
    }

    const deliveryPartner =
      await DeliveryPartner.findById(deliveryPartnerId);

    if (!deliveryPartner) {
      return sendResponse(
        res,
        404,
        false,
        "Delivery partner not found."
      );
    }

    deliveryPartner.onboardingStatus =
      req.body.onboardingStatus;

    if (req.body.onboardingStatus === "approved") {
      deliveryPartner.isActive = true;
      deliveryPartner.verifiedAt = new Date();
      deliveryPartner.rejectionReason = undefined;
    }

    if (
      ["rejected", "suspended"].includes(
        req.body.onboardingStatus
      )
    ) {
      deliveryPartner.isActive = false;
      deliveryPartner.isOnline = false;
      deliveryPartner.isAvailable = false;

      if (req.body.reason) {
        deliveryPartner.rejectionReason = String(
          req.body.reason
        ).trim();
      }
    }

    await deliveryPartner.save();

    return sendResponse(
      res,
      200,
      true,
      "Delivery partner status updated successfully.",
      {
        deliveryPartner: deliveryPartner.toSafeObject
          ? deliveryPartner.toSafeObject()
          : deliveryPartner.toObject(),
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Get platform revenue summary.
 */
const getRevenue = async (req, res, next) => {
  try {
    const dateResult = buildDateRange(req);

    if (dateResult.error) {
      return sendResponse(res, 400, false, dateResult.error);
    }

    const match = {
      status: "delivered",
    };

    if (dateResult.range) {
      match.createdAt = dateResult.range;
    }

    const [summary] = await Order.aggregate([
      {
        $match: match,
      },
      {
        $group: {
          _id: null,
          orderCount: {
            $sum: 1,
          },
          grossRevenue: {
            $sum: {
              $ifNull: ["$grandTotal", 0],
            },
          },
          subtotal: {
            $sum: {
              $ifNull: ["$subtotal", 0],
            },
          },
          itemDiscount: {
            $sum: {
              $ifNull: ["$itemDiscount", 0],
            },
          },
          couponDiscount: {
            $sum: {
              $ifNull: ["$couponDiscount", 0],
            },
          },
          offerDiscount: {
            $sum: {
              $ifNull: ["$offerDiscount", 0],
            },
          },
          deliveryFees: {
            $sum: {
              $ifNull: ["$deliveryFee", 0],
            },
          },
          platformFees: {
            $sum: {
              $ifNull: ["$platformFee", 0],
            },
          },
          taxes: {
            $sum: {
              $ifNull: ["$tax", 0],
            },
          },
          tips: {
            $sum: {
              $ifNull: ["$tip", 0],
            },
          },
          totalDiscount: {
            $sum: {
              $ifNull: ["$totalDiscount", 0],
            },
          },
        },
      },
    ]);

    const result = summary || {
      orderCount: 0,
      grossRevenue: 0,
      subtotal: 0,
      itemDiscount: 0,
      couponDiscount: 0,
      offerDiscount: 0,
      deliveryFees: 0,
      platformFees: 0,
      taxes: 0,
      tips: 0,
      totalDiscount: 0,
    };

    const moneyFields = [
      "grossRevenue",
      "subtotal",
      "itemDiscount",
      "couponDiscount",
      "offerDiscount",
      "deliveryFees",
      "platformFees",
      "taxes",
      "tips",
      "totalDiscount",
    ];

    for (const field of moneyFields) {
      result[field] = Number(
        getNumericValue(result[field]).toFixed(2)
      );
    }

    delete result._id;

    return sendResponse(
      res,
      200,
      true,
      "Revenue summary fetched successfully.",
      {
        ...result,
        currency: "INR",
        dateRange: {
          from: dateResult.range?.$gte || null,
          to: dateResult.range?.$lte || null,
        },
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Get order/revenue analytics grouped by day.
 */
const getAnalytics = async (req, res, next) => {
  try {
    const dateResult = buildDateRange(req);

    if (dateResult.error) {
      return sendResponse(res, 400, false, dateResult.error);
    }

    const match = {};

    if (dateResult.range) {
      match.createdAt = dateResult.range;
    }

    const days = Math.min(
      Math.max(Number.parseInt(req.query.days, 10) || 30, 1),
      365
    );

    if (!dateResult.range) {
      const startDate = new Date();

      startDate.setHours(0, 0, 0, 0);
      startDate.setDate(startDate.getDate() - (days - 1));

      match.createdAt = {
        $gte: startDate,
        $lte: new Date(),
      };
    }

    const analytics = await Order.aggregate([
      {
        $match: match,
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
            },
          },
          orders: {
            $sum: 1,
          },
          deliveredOrders: {
            $sum: {
              $cond: [
                {
                  $eq: ["$status", "delivered"],
                },
                1,
                0,
              ],
            },
          },
          cancelledOrders: {
            $sum: {
              $cond: [
                {
                  $eq: ["$status", "cancelled"],
                },
                1,
                0,
              ],
            },
          },
          revenue: {
            $sum: {
              $cond: [
                {
                  $eq: ["$status", "delivered"],
                },
                {
                  $ifNull: ["$grandTotal", 0],
                },
                0,
              ],
            },
          },
          platformFees: {
            $sum: {
              $cond: [
                {
                  $eq: ["$status", "delivered"],
                },
                {
                  $ifNull: ["$platformFee", 0],
                },
                0,
              ],
            },
          },
        },
      },
      {
        $sort: {
          _id: 1,
        },
      },
    ]);

    const formattedAnalytics = analytics.map((item) => ({
      date: item._id,
      orders: item.orders,
      deliveredOrders: item.deliveredOrders,
      cancelledOrders: item.cancelledOrders,
      revenue: Number(
        getNumericValue(item.revenue).toFixed(2)
      ),
      platformFees: Number(
        getNumericValue(item.platformFees).toFixed(2)
      ),
      currency: "INR",
    }));

    return sendResponse(
      res,
      200,
      true,
      "Admin analytics fetched successfully.",
      {
        analytics: formattedAnalytics,
        days,
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Get pending moderation/operations counts.
 */
const getPendingActions = async (req, res, next) => {
  try {
    const [
      pendingRestaurants,
      pendingDeliveryPartners,
      pendingReviews,
      openSupportTickets,
      pendingPayments,
      lowStockFoodItems,
    ] = await Promise.all([
      Restaurant.countDocuments({
        approvalStatus: "pending",
      }),

      DeliveryPartner.countDocuments({
        onboardingStatus: {
          $in: [
            "pending",
            "documents_pending",
            "verification_pending",
          ],
        },
      }),

      Review.countDocuments({
        moderationStatus: "pending",
      }),

      SupportTicket.countDocuments({
        status: {
          $in: [
            "open",
            "in_progress",
            "waiting_for_customer",
            "waiting_for_restaurant",
            "waiting_for_delivery_partner",
            "reopened",
          ],
        },
      }),

      Payment.countDocuments({
        status: {
          $in: ["created", "pending", "authorized"],
        },
      }),

      Food.countDocuments({
        isActive: true,
        isAvailable: false,
      }),
    ]);

    return sendResponse(
      res,
      200,
      true,
      "Pending admin actions fetched successfully.",
      {
        restaurants: pendingRestaurants,
        deliveryPartners: pendingDeliveryPartners,
        reviews: pendingReviews,
        supportTickets: openSupportTickets,
        payments: pendingPayments,
        unavailableFoodItems: lowStockFoodItems,
        total:
          pendingRestaurants +
          pendingDeliveryPartners +
          pendingReviews +
          openSupportTickets +
          pendingPayments,
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Get recently created records useful for the admin dashboard.
 */
const getRecentActivity = async (req, res, next) => {
  try {
    const limit = Math.min(
      Math.max(Number.parseInt(req.query.limit, 10) || 10, 1),
      50
    );

    const [
      recentOrders,
      recentUsers,
      recentRestaurants,
      recentPayments,
    ] = await Promise.all([
      Order.find({})
        .select(
          "orderNumber user restaurant grandTotal status paymentStatus createdAt"
        )
        .populate("user", "name")
        .populate("restaurant", "name")
        .sort({
          createdAt: -1,
        })
        .limit(limit)
        .lean(),

      User.find({})
        .select("name email role isActive createdAt")
        .sort({
          createdAt: -1,
        })
        .limit(limit)
        .lean(),

      Restaurant.find({})
        .select(
          "name city area approvalStatus isActive rating.average createdAt"
        )
        .sort({
          createdAt: -1,
        })
        .limit(limit)
        .lean(),

      Payment.find({})
        .select(
          "order user amount currency provider method status createdAt"
        )
        .populate("user", "name")
        .populate("order", "orderNumber")
        .sort({
          createdAt: -1,
        })
        .limit(limit)
        .lean(),
    ]);

    return sendResponse(
      res,
      200,
      true,
      "Recent admin activity fetched successfully.",
      {
        orders: recentOrders,
        users: recentUsers,
        restaurants: recentRestaurants,
        payments: recentPayments,
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Search across major CraveCraft entities.
 */
const globalSearch = async (req, res, next) => {
  try {
    const query = String(req.query.q || "").trim();

    if (query.length < 2) {
      return sendResponse(
        res,
        400,
        false,
        "Search query must contain at least 2 characters."
      );
    }

    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");

    const [users, restaurants, orders, deliveryPartners] =
      await Promise.all([
        User.find({
          $or: [
            {
              name: regex,
            },
            {
              email: regex,
            },
            {
              phone: regex,
            },
          ],
        })
          .select("name email phone role isActive")
          .limit(10)
          .lean(),

        Restaurant.find({
          $or: [
            {
              name: regex,
            },
            {
              phone: regex,
            },
            {
              city: regex,
            },
            {
              area: regex,
            },
          ],
        })
          .select(
            "name phone city area approvalStatus isActive rating"
          )
          .limit(10)
          .lean(),

        Order.find({
          orderNumber: regex,
        })
          .select(
            "orderNumber user restaurant grandTotal status paymentStatus createdAt"
          )
          .populate("user", "name")
          .populate("restaurant", "name")
          .limit(10)
          .lean(),

        DeliveryPartner.find({
          $or: [
            {
              fullName: regex,
            },
            {
              phone: regex,
            },
            {
              "vehicle.registrationNumber": regex,
            },
          ],
        })
          .select(
            "fullName phone onboardingStatus isActive isOnline vehicle"
          )
          .limit(10)
          .lean(),
      ]);

    return sendResponse(
      res,
      200,
      true,
      "Global search completed successfully.",
      {
        query,
        results: {
          users,
          restaurants,
          orders,
          deliveryPartners,
        },
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Get admin-level coupon statistics.
 */
const getCouponStats = async (req, res, next) => {
  try {
    const [total, active, expired, usage] = await Promise.all([
      Coupon.countDocuments({}),
      Coupon.countDocuments({
        isActive: true,
      }),
      Coupon.countDocuments({
        expiresAt: {
          $lt: new Date(),
        },
      }),
      Coupon.aggregate([
        {
          $group: {
            _id: null,
            totalUsed: {
              $sum: {
                $ifNull: ["$usedCount", 0],
              },
            },
          },
        },
      ]),
    ]);

    return sendResponse(
      res,
      200,
      true,
      "Coupon statistics fetched successfully.",
      {
        total,
        active,
        expired,
        totalUsed: usage[0]?.totalUsed || 0,
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Get admin-level offer statistics.
 */
const getOfferStats = async (req, res, next) => {
  try {
    const now = new Date();

    const [total, active, currentlyRunning, usage] =
      await Promise.all([
        Offer.countDocuments({}),

        Offer.countDocuments({
          isActive: true,
        }),

        Offer.countDocuments({
          isActive: true,
          startsAt: {
            $lte: now,
          },
          expiresAt: {
            $gte: now,
          },
        }),

        Offer.aggregate([
          {
            $group: {
              _id: null,
              totalUsed: {
                $sum: {
                  $ifNull: ["$usedCount", 0],
                },
              },
            },
          },
        ]),
      ]);

    return sendResponse(
      res,
      200,
      true,
      "Offer statistics fetched successfully.",
      {
        total,
        active,
        currentlyRunning,
        totalUsed: usage[0]?.totalUsed || 0,
      }
    );
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getDashboardStats,
  getUsers,
  getUserById,
  updateUserStatus,
  getRestaurants,
  updateRestaurantApproval,
  updateRestaurantStatus,
  getOrders,
  getPayments,
  getDeliveryPartners,
  updateDeliveryPartnerStatus,
  getRevenue,
  getAnalytics,
  getPendingActions,
  getRecentActivity,
  globalSearch,
  getCouponStats,
  getOfferStats,
};