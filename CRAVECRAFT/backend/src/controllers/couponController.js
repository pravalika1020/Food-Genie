const Coupon = require("../models/Coupon");
const Cart = require("../models/Cart");
const Food = require("../models/Food");
const Restaurant = require("../models/Restaurant");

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

const normalizeCode = (code) => {
  return String(code || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");
};

const getSafeCoupon = (coupon) => {
  if (!coupon) return null;

  return typeof coupon.toSafeObject === "function"
    ? coupon.toSafeObject()
    : coupon;
};

const isAdmin = (req) => {
  return ["admin", "superadmin"].includes(req.user?.role);
};

const isRestaurantOwner = (req) => {
  return ["restaurant_owner", "restaurantOwner"].includes(req.user?.role);
};

const getRestaurantOwnerId = (req) => {
  return req.user?.restaurant?._id ||
    req.user?.restaurantId ||
    req.user?.restaurant;
};

const validateDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) {
    return null;
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime())
  ) {
    return "Invalid start or end date.";
  }

  if (end <= start) {
    return "End date must be later than start date.";
  }

  return null;
};

const buildCouponPayload = (body) => {
  const allowedFields = [
    "code",
    "title",
    "description",
    "discountType",
    "discountValue",
    "maxDiscount",
    "minimumOrderValue",
    "usageLimit",
    "perUserLimit",
    "startDate",
    "endDate",
    "scope",
    "restaurants",
    "categories",
    "foods",
    "eligibleUsers",
    "excludedUsers",
    "paymentMethods",
    "isStackable",
    "isActive",
    "badge",
    "terms",
    "priority",
  ];

  const payload = {};

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      payload[field] = body[field];
    }
  }

  if (payload.code !== undefined) {
    payload.code = normalizeCode(payload.code);
  }

  if (payload.title !== undefined) {
    payload.title = String(payload.title).trim();
  }

  if (payload.description !== undefined) {
    payload.description = String(payload.description).trim();
  }

  if (payload.discountValue !== undefined) {
    payload.discountValue = Number(payload.discountValue);
  }

  if (payload.maxDiscount !== undefined && payload.maxDiscount !== null) {
    payload.maxDiscount = Number(payload.maxDiscount);
  }

  if (payload.minimumOrderValue !== undefined) {
    payload.minimumOrderValue = Number(payload.minimumOrderValue);
  }

  if (payload.usageLimit !== undefined && payload.usageLimit !== null) {
    payload.usageLimit = Number(payload.usageLimit);
  }

  if (payload.perUserLimit !== undefined && payload.perUserLimit !== null) {
    payload.perUserLimit = Number(payload.perUserLimit);
  }

  if (payload.priority !== undefined) {
    payload.priority = Number(payload.priority);
  }

  return payload;
};

const validateDiscountFields = (payload) => {
  if (
    payload.discountValue !== undefined &&
    (!Number.isFinite(payload.discountValue) ||
      payload.discountValue < 0)
  ) {
    return "discountValue must be a valid non-negative number.";
  }

  if (
    payload.maxDiscount !== undefined &&
    payload.maxDiscount !== null &&
    (!Number.isFinite(payload.maxDiscount) ||
      payload.maxDiscount < 0)
  ) {
    return "maxDiscount must be a valid non-negative number.";
  }

  if (
    payload.minimumOrderValue !== undefined &&
    (!Number.isFinite(payload.minimumOrderValue) ||
      payload.minimumOrderValue < 0)
  ) {
    return "minimumOrderValue must be a valid non-negative number.";
  }

  if (
    payload.usageLimit !== undefined &&
    payload.usageLimit !== null &&
    (!Number.isInteger(payload.usageLimit) ||
      payload.usageLimit < 1)
  ) {
    return "usageLimit must be a positive integer.";
  }

  if (
    payload.perUserLimit !== undefined &&
    payload.perUserLimit !== null &&
    (!Number.isInteger(payload.perUserLimit) ||
      payload.perUserLimit < 1)
  ) {
    return "perUserLimit must be a positive integer.";
  }

  return null;
};

/**
 * GET /api/coupons
 * Get currently active coupons available to the customer.
 */
const getCoupons = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { page, limit, skip } = getPagination(req);

    const now = new Date();

    const filter = {
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now },
    };

    if (req.query.restaurantId) {
      filter.$or = [
        { restaurants: req.query.restaurantId },
        { restaurants: { $size: 0 } },
        { restaurants: { $exists: false } },
      ];
    }

    if (req.query.code) {
      filter.code = normalizeCode(req.query.code);
    }

    const [coupons, total] = await Promise.all([
      Coupon.find(filter)
        .sort({
          priority: -1,
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Coupon.countDocuments(filter),
    ]);

    const availableCoupons = coupons.filter((coupon) => {
      if (!userId) return true;

      if (
        Array.isArray(coupon.eligibleUsers) &&
        coupon.eligibleUsers.length > 0 &&
        !coupon.eligibleUsers.some(
          (id) => String(id) === String(userId)
        )
      ) {
        return false;
      }

      if (
        Array.isArray(coupon.excludedUsers) &&
        coupon.excludedUsers.some(
          (id) => String(id) === String(userId)
        )
      ) {
        return false;
      }

      return true;
    });

    return res.status(200).json({
      success: true,
      data: availableCoupons.map(getSafeCoupon),
      pagination: {
        page,
        limit,
        total: availableCoupons.length,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/coupons/:id
 * Get one coupon.
 */
const getCouponById = async (req, res, next) => {
  try {
    const coupon = await Coupon.findById(req.params.id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: getSafeCoupon(coupon),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/coupons/code/:code
 * Get a coupon by code.
 */
const getCouponByCode = async (req, res, next) => {
  try {
    const code = normalizeCode(req.params.code);

    if (!code) {
      return res.status(400).json({
        success: false,
        message: "Coupon code is required.",
      });
    }

    const coupon = await Coupon.findOne({
      code,
    });

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: getSafeCoupon(coupon),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/coupons/validate
 * Validate a coupon against the user's current cart.
 */
const validateCoupon = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const code = normalizeCode(req.body.code);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!code) {
      return res.status(400).json({
        success: false,
        message: "Coupon code is required.",
      });
    }

    const coupon = await Coupon.findOne({
      code,
    });

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Invalid coupon code.",
      });
    }

    const cart = await Cart.findOne({
      user: userId,
      isActive: true,
    }).populate([
      {
        path: "items.food",
        select:
          "name restaurant category pricing availability active",
      },
      {
        path: "restaurant",
        select:
          "name isActive approvalStatus isOpen acceptingOrders",
      },
    ]);

    if (!cart || cart.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    const now = new Date();

    if (
      typeof coupon.isCurrentlyValid === "function" &&
      !coupon.isCurrentlyValid()
    ) {
      return res.status(400).json({
        success: false,
        message: "This coupon is expired or currently unavailable.",
      });
    }

    if (coupon.startDate && new Date(coupon.startDate) > now) {
      return res.status(400).json({
        success: false,
        message: "This coupon is not active yet.",
      });
    }

    if (coupon.endDate && new Date(coupon.endDate) < now) {
      return res.status(400).json({
        success: false,
        message: "This coupon has expired.",
      });
    }

    if (
      typeof coupon.hasUsageRemaining === "function" &&
      !coupon.hasUsageRemaining()
    ) {
      return res.status(400).json({
        success: false,
        message: "This coupon has reached its usage limit.",
      });
    }

    if (
      Array.isArray(coupon.eligibleUsers) &&
      coupon.eligibleUsers.length > 0 &&
      !coupon.eligibleUsers.some(
        (id) => String(id) === String(userId)
      )
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not eligible for this coupon.",
      });
    }

    if (
      Array.isArray(coupon.excludedUsers) &&
      coupon.excludedUsers.some(
        (id) => String(id) === String(userId)
      )
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not eligible for this coupon.",
      });
    }

    const restaurantId = cart.restaurant?._id || cart.restaurant;

    if (
      typeof coupon.isRestaurantEligible === "function" &&
      !coupon.isRestaurantEligible(restaurantId)
    ) {
      return res.status(400).json({
        success: false,
        message: "This coupon is not valid for this restaurant.",
      });
    }

    const subtotal = Number(cart.subtotal) || 0;

    if (
      coupon.minimumOrderValue !== undefined &&
      coupon.minimumOrderValue !== null &&
      subtotal < Number(coupon.minimumOrderValue)
    ) {
      return res.status(400).json({
        success: false,
        message: `Minimum order value for this coupon is ₹${Number(
          coupon.minimumOrderValue
        ).toFixed(2)}.`,
        minimumOrderValue: Number(coupon.minimumOrderValue),
        subtotal,
      });
    }

    const discount = calculateCouponDiscount(coupon, subtotal, {
      cart,
      userId,
    });

    if (discount <= 0) {
      return res.status(400).json({
        success: false,
        message: "This coupon does not provide a discount for the current cart.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Coupon is valid.",
      data: {
        coupon: getSafeCoupon(coupon),
        subtotal,
        discount,
        payableAfterCoupon: Math.max(subtotal - discount, 0),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/coupons/apply
 * Apply a validated coupon to the current cart.
 */
const applyCoupon = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const code = normalizeCode(req.body.code);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!code) {
      return res.status(400).json({
        success: false,
        message: "Coupon code is required.",
      });
    }

    const coupon = await Coupon.findOne({
      code,
    });

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Invalid coupon code.",
      });
    }

    const cart = await Cart.findOne({
      user: userId,
      isActive: true,
    }).populate("restaurant");

    if (!cart || cart.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    const validation = await validateCouponForCart(
      coupon,
      cart,
      userId
    );

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
        ...(validation.meta || {}),
      });
    }

    cart.coupon = coupon._id;
    cart.couponDiscount = validation.discount;

    if (typeof cart.calculateBasicTotal === "function") {
      cart.calculateBasicTotal();
    }

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Coupon applied successfully.",
      data: {
        coupon: getSafeCoupon(coupon),
        discount: validation.discount,
        cart: cart.toSafeObject
          ? cart.toSafeObject()
          : cart,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/coupons/remove
 * Remove coupon from current cart.
 */
const removeCoupon = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const cart = await Cart.findOne({
      user: userId,
      isActive: true,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found.",
      });
    }

    cart.coupon = null;
    cart.couponDiscount = 0;

    if (typeof cart.calculateBasicTotal === "function") {
      cart.calculateBasicTotal();
    }

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Coupon removed successfully.",
      data: cart.toSafeObject
        ? cart.toSafeObject()
        : cart,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/coupons
 * Create a coupon.
 */
const createCoupon = async (req, res, next) => {
  try {
    if (!isAdmin(req) && !isRestaurantOwner(req)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to create coupons.",
      });
    }

    const payload = buildCouponPayload(req.body);

    if (!payload.code) {
      return res.status(400).json({
        success: false,
        message: "Coupon code is required.",
      });
    }

    if (!payload.title) {
      return res.status(400).json({
        success: false,
        message: "Coupon title is required.",
      });
    }

    const discountError = validateDiscountFields(payload);

    if (discountError) {
      return res.status(400).json({
        success: false,
        message: discountError,
      });
    }

    const dateError = validateDateRange(
      payload.startDate,
      payload.endDate
    );

    if (dateError) {
      return res.status(400).json({
        success: false,
        message: dateError,
      });
    }

    if (isRestaurantOwner(req)) {
      const restaurantId = getRestaurantOwnerId(req);

      if (!restaurantId) {
        return res.status(403).json({
          success: false,
          message: "Restaurant ownership information is missing.",
        });
      }

      payload.restaurants = [restaurantId];
    }

    if (
      Array.isArray(payload.restaurants) &&
      payload.restaurants.length > 0
    ) {
      const count = await Restaurant.countDocuments({
        _id: { $in: payload.restaurants },
      });

      if (count !== payload.restaurants.length) {
        return res.status(400).json({
          success: false,
          message: "One or more selected restaurants are invalid.",
        });
      }
    }

    const existing = await Coupon.findOne({
      code: payload.code,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A coupon with this code already exists.",
      });
    }

    const coupon = await Coupon.create(payload);

    return res.status(201).json({
      success: true,
      message: "Coupon created successfully.",
      data: getSafeCoupon(coupon),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A coupon with this code already exists.",
      });
    }

    next(error);
  }
};

/**
 * PATCH /api/coupons/:id
 * Update coupon.
 */
const updateCoupon = async (req, res, next) => {
  try {
    if (!isAdmin(req) && !isRestaurantOwner(req)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update coupons.",
      });
    }

    const coupon = await Coupon.findById(req.params.id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found.",
      });
    }

    if (isRestaurantOwner(req)) {
      const ownerRestaurantId = getRestaurantOwnerId(req);

      const belongsToOwner =
        Array.isArray(coupon.restaurants) &&
        coupon.restaurants.some(
          (id) => String(id) === String(ownerRestaurantId)
        );

      if (!belongsToOwner) {
        return res.status(403).json({
          success: false,
          message: "You cannot modify this coupon.",
        });
      }
    }

    const payload = buildCouponPayload(req.body);

    const discountError = validateDiscountFields(payload);

    if (discountError) {
      return res.status(400).json({
        success: false,
        message: discountError,
      });
    }

    const dateError = validateDateRange(
      payload.startDate || coupon.startDate,
      payload.endDate || coupon.endDate
    );

    if (dateError) {
      return res.status(400).json({
        success: false,
        message: dateError,
      });
    }

    if (payload.code && payload.code !== coupon.code) {
      const existing = await Coupon.findOne({
        code: payload.code,
        _id: { $ne: coupon._id },
      });

      if (existing) {
        return res.status(409).json({
          success: false,
          message: "A coupon with this code already exists.",
        });
      }
    }

    if (isRestaurantOwner(req)) {
      payload.restaurants = [
        getRestaurantOwnerId(req),
      ];
    }

    const updatedCoupon = await Coupon.findByIdAndUpdate(
      req.params.id,
      {
        $set: payload,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Coupon updated successfully.",
      data: getSafeCoupon(updatedCoupon),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A coupon with this code already exists.",
      });
    }

    next(error);
  }
};

/**
 * DELETE /api/coupons/:id
 * Soft deactivate coupon.
 */
const deleteCoupon = async (req, res, next) => {
  try {
    if (!isAdmin(req) && !isRestaurantOwner(req)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete coupons.",
      });
    }

    const coupon = await Coupon.findById(req.params.id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found.",
      });
    }

    if (isRestaurantOwner(req)) {
      const ownerRestaurantId = getRestaurantOwnerId(req);

      const belongsToOwner =
        Array.isArray(coupon.restaurants) &&
        coupon.restaurants.some(
          (id) => String(id) === String(ownerRestaurantId)
        );

      if (!belongsToOwner) {
        return res.status(403).json({
          success: false,
          message: "You cannot delete this coupon.",
        });
      }
    }

    coupon.isActive = false;
    await coupon.save();

    return res.status(200).json({
      success: true,
      message: "Coupon deactivated successfully.",
      data: getSafeCoupon(coupon),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/coupons/:id/status
 * Activate/deactivate coupon.
 */
const updateCouponStatus = async (req, res, next) => {
  try {
    if (!isAdmin(req) && !isRestaurantOwner(req)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update coupon status.",
      });
    }

    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    const coupon = await Coupon.findById(req.params.id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found.",
      });
    }

    if (isRestaurantOwner(req)) {
      const ownerRestaurantId = getRestaurantOwnerId(req);

      const belongsToOwner =
        Array.isArray(coupon.restaurants) &&
        coupon.restaurants.some(
          (id) => String(id) === String(ownerRestaurantId)
        );

      if (!belongsToOwner) {
        return res.status(403).json({
          success: false,
          message: "You cannot modify this coupon.",
        });
      }
    }

    coupon.isActive = isActive;
    await coupon.save();

    return res.status(200).json({
      success: true,
      message: isActive
        ? "Coupon activated successfully."
        : "Coupon deactivated successfully.",
      data: getSafeCoupon(coupon),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/coupons/admin/list
 * Admin/restaurant-owner coupon listing.
 */
const getAdminCoupons = async (req, res, next) => {
  try {
    if (!isAdmin(req) && !isRestaurantOwner(req)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view coupon management.",
      });
    }

    const { page, limit, skip } = getPagination(req);

    const filter = {};

    if (req.query.isActive === "true") {
      filter.isActive = true;
    } else if (req.query.isActive === "false") {
      filter.isActive = false;
    }

    if (req.query.code) {
      filter.code = {
        $regex: normalizeCode(req.query.code),
        $options: "i",
      };
    }

    if (req.query.restaurantId) {
      filter.restaurants = req.query.restaurantId;
    }

    if (isRestaurantOwner(req)) {
      const restaurantId = getRestaurantOwnerId(req);

      filter.restaurants = restaurantId;
    }

    const [coupons, total] = await Promise.all([
      Coupon.find(filter)
        .sort({
          priority: -1,
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Coupon.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: coupons.map(getSafeCoupon),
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
 * GET /api/coupons/:id/stats
 * Coupon usage statistics.
 */
const getCouponStats = async (req, res, next) => {
  try {
    if (!isAdmin(req)) {
      return res.status(403).json({
        success: false,
        message: "Admin access required.",
      });
    }

    const coupon = await Coupon.findById(req.params.id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found.",
      });
    }

    const usageCount = Number(coupon.usedCount || 0);
    const usageLimit =
      coupon.usageLimit === null ||
      coupon.usageLimit === undefined
        ? null
        : Number(coupon.usageLimit);

    return res.status(200).json({
      success: true,
      data: {
        couponId: coupon._id,
        code: coupon.code,
        usageCount,
        usageLimit,
        remainingUsage:
          usageLimit === null
            ? null
            : Math.max(usageLimit - usageCount, 0),
        isActive: coupon.isActive,
        startDate: coupon.startDate,
        endDate: coupon.endDate,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/coupons/:id/increment-usage
 *
 * This should normally be called by the order service after
 * a successful order/payment, not directly by the client.
 */
const incrementCouponUsage = async (req, res, next) => {
  try {
    if (!isAdmin(req) && req.user?.role !== "system") {
      return res.status(403).json({
        success: false,
        message: "This operation is restricted.",
      });
    }

    const coupon = await Coupon.findById(req.params.id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found.",
      });
    }

    if (
      coupon.usageLimit !== null &&
      coupon.usageLimit !== undefined &&
      Number(coupon.usedCount || 0) >= Number(coupon.usageLimit)
    ) {
      return res.status(400).json({
        success: false,
        message: "Coupon usage limit has been reached.",
      });
    }

    coupon.usedCount = Number(coupon.usedCount || 0) + 1;

    await coupon.save();

    return res.status(200).json({
      success: true,
      message: "Coupon usage updated successfully.",
      data: {
        couponId: coupon._id,
        usedCount: coupon.usedCount,
        usageLimit: coupon.usageLimit,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Validate coupon against a cart.
 */
const validateCouponForCart = async (coupon, cart, userId) => {
  const now = new Date();

  if (!coupon.isActive) {
    return {
      valid: false,
      message: "This coupon is currently inactive.",
    };
  }

  if (coupon.startDate && new Date(coupon.startDate) > now) {
    return {
      valid: false,
      message: "This coupon is not active yet.",
    };
  }

  if (coupon.endDate && new Date(coupon.endDate) < now) {
    return {
      valid: false,
      message: "This coupon has expired.",
    };
  }

  if (
    typeof coupon.isCurrentlyValid === "function" &&
    !coupon.isCurrentlyValid()
  ) {
    return {
      valid: false,
      message: "This coupon is currently unavailable.",
    };
  }

  if (
    typeof coupon.hasUsageRemaining === "function" &&
    !coupon.hasUsageRemaining()
  ) {
    return {
      valid: false,
      message: "This coupon has reached its usage limit.",
    };
  }

  if (
    Array.isArray(coupon.eligibleUsers) &&
    coupon.eligibleUsers.length > 0 &&
    !coupon.eligibleUsers.some(
      (id) => String(id) === String(userId)
    )
  ) {
    return {
      valid: false,
      message: "You are not eligible for this coupon.",
    };
  }

  if (
    Array.isArray(coupon.excludedUsers) &&
    coupon.excludedUsers.some(
      (id) => String(id) === String(userId)
    )
  ) {
    return {
      valid: false,
      message: "You are not eligible for this coupon.",
    };
  }

  const restaurantId =
    cart.restaurant?._id || cart.restaurant;

  if (
    typeof coupon.isRestaurantEligible === "function" &&
    !coupon.isRestaurantEligible(restaurantId)
  ) {
    return {
      valid: false,
      message: "This coupon is not valid for this restaurant.",
    };
  }

  const subtotal = Number(cart.subtotal) || calculateCartSubtotal(cart);

  const minimumOrderValue =
    Number(coupon.minimumOrderValue) || 0;

  if (subtotal < minimumOrderValue) {
    return {
      valid: false,
      message: `Minimum order value is ₹${minimumOrderValue.toFixed(2)}.`,
      meta: {
        minimumOrderValue,
        subtotal,
      },
    };
  }

  const discount = calculateCouponDiscount(coupon, subtotal, {
    cart,
    userId,
  });

  if (discount <= 0) {
    return {
      valid: false,
      message: "This coupon is not applicable to the current cart.",
    };
  }

  return {
    valid: true,
    discount,
  };
};

const calculateCartSubtotal = (cart) => {
  if (!cart || !Array.isArray(cart.items)) {
    return 0;
  }

  return cart.items.reduce((total, item) => {
    const quantity = Number(item.quantity) || 0;
    const unitPrice = Number(item.unitPrice) || 0;

    return total + quantity * unitPrice;
  }, 0);
};

const calculateCouponDiscount = (coupon, subtotal, context = {}) => {
  if (!coupon) {
    return 0;
  }

  if (typeof coupon.calculateDiscount === "function") {
    const attempts = [
      () => coupon.calculateDiscount(subtotal),
      () =>
        coupon.calculateDiscount(subtotal, {
          cart: context.cart,
          userId: context.userId,
        }),
    ];

    for (const attempt of attempts) {
      try {
        const result = Number(attempt());

        if (Number.isFinite(result) && result >= 0) {
          return Math.min(result, subtotal);
        }
      } catch (error) {
        // Try the next supported signature.
      }
    }
  }

  const type = String(coupon.discountType || "").toLowerCase();
  const value = Number(coupon.discountValue) || 0;
  const maxDiscount =
    coupon.maxDiscount === null ||
    coupon.maxDiscount === undefined
      ? null
      : Number(coupon.maxDiscount);

  let discount = 0;

  if (
    type === "percentage" ||
    type === "percent"
  ) {
    discount = (subtotal * value) / 100;
  } else if (
    type === "flat" ||
    type === "fixed" ||
    type === "amount"
  ) {
    discount = value;
  } else if (
    type === "free_delivery" ||
    type === "free-delivery"
  ) {
    discount = Number(context.cart?.deliveryFee) || 0;
  }

  if (
    maxDiscount !== null &&
    Number.isFinite(maxDiscount) &&
    maxDiscount >= 0
  ) {
    discount = Math.min(discount, maxDiscount);
  }

  return Math.max(
    0,
    Math.min(discount, subtotal)
  );
};

module.exports = {
  getCoupons,
  getCouponById,
  getCouponByCode,
  validateCoupon,
  applyCoupon,
  removeCoupon,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  updateCouponStatus,
  getAdminCoupons,
  getCouponStats,
  incrementCouponUsage,
};