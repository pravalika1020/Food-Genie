const DeliveryPartner = require("../models/DeliveryPartner");
const Order = require("../models/Order");
const User = require("../models/User");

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

const getSafePartner = (partner) => {
  if (!partner) return null;

  return typeof partner.toSafeObject === "function"
    ? partner.toSafeObject()
    : partner;
};

const isAdmin = (req) =>
  ["admin", "superadmin"].includes(req.user?.role);

const getPartnerForUser = async (userId) => {
  return DeliveryPartner.findOne({
    user: userId,
  });
};

/**
 * GET /api/delivery/profile
 * Get delivery partner profile.
 */
const getProfile = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const partner = await getPartnerForUser(userId);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Delivery partner profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: getSafePartner(partner),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/delivery/profile
 * Update delivery partner profile.
 */
const updateProfile = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const partner = await getPartnerForUser(userId);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Delivery partner profile not found.",
      });
    }

    const allowedFields = [
      "name",
      "phone",
      "profileImage",
      "vehicle",
      "serviceAreas",
      "emergencyContact",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        partner[field] = req.body[field];
      }
    }

    await partner.save();

    return res.status(200).json({
      success: true,
      message: "Delivery partner profile updated successfully.",
      data: getSafePartner(partner),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/delivery/availability
 * Set online/offline and available/unavailable status.
 */
const updateAvailability = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const partner = await getPartnerForUser(userId);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Delivery partner profile not found.",
      });
    }

    const { online, available } = req.body;

    if (
      online !== undefined &&
      typeof online !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "online must be true or false.",
      });
    }

    if (
      available !== undefined &&
      typeof available !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "available must be true or false.",
      });
    }

    if (online === false) {
      if (typeof partner.goOffline === "function") {
        partner.goOffline();
      } else {
        partner.isOnline = false;
        partner.isAvailable = false;
      }
    } else if (online === true) {
      if (typeof partner.goOnline === "function") {
        partner.goOnline();
      } else {
        partner.isOnline = true;
        partner.isAvailable = available !== false;
      }
    }

    if (available !== undefined && online !== false) {
      partner.isAvailable = available;
    }

    await partner.save();

    return res.status(200).json({
      success: true,
      message: "Availability updated successfully.",
      data: {
        isOnline: partner.isOnline,
        isAvailable: partner.isAvailable,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/delivery/location
 * Update current delivery partner location.
 */
const updateLocation = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const partner = await getPartnerForUser(userId);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Delivery partner profile not found.",
      });
    }

    const {
      latitude,
      longitude,
      heading,
      accuracy,
    } = req.body;

    const lat = Number(latitude);
    const lng = Number(longitude);

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid latitude and longitude are required.",
      });
    }

    const location = {
      latitude: lat,
      longitude: lng,
    };

    if (Number.isFinite(Number(heading))) {
      location.heading = Number(heading);
    }

    if (Number.isFinite(Number(accuracy))) {
      location.accuracy = Number(accuracy);
    }

    if (typeof partner.updateLocation === "function") {
      partner.updateLocation(location);
    } else {
      partner.location = {
        type: "Point",
        coordinates: [lng, lat],
      };
    }

    await partner.save();

    return res.status(200).json({
      success: true,
      message: "Location updated successfully.",
      data: {
        location: partner.location,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/delivery/current-order
 * Get currently assigned order.
 */
const getCurrentOrder = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    const partner = await getPartnerForUser(userId);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Delivery partner profile not found.",
      });
    }

    if (!partner.currentOrder) {
      return res.status(200).json({
        success: true,
        data: null,
      });
    }

    const order = await Order.findOne({
      _id: partner.currentOrder,
      deliveryPartner: partner._id,
    });

    if (!order) {
      partner.currentOrder = null;
      partner.isAvailable = true;
      await partner.save();

      return res.status(200).json({
        success: true,
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      data:
        typeof order.toSafeObject === "function"
          ? order.toSafeObject()
          : order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/delivery/available-orders
 * Get orders available for delivery assignment.
 */
const getAvailableOrders = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    const partner = await getPartnerForUser(userId);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Delivery partner profile not found.",
      });
    }

    if (
      typeof partner.isApproved === "function" &&
      !partner.isApproved()
    ) {
      return res.status(403).json({
        success: false,
        message: "Your delivery partner account is not approved.",
      });
    }

    if (!partner.isOnline || !partner.isAvailable) {
      return res.status(400).json({
        success: false,
        message: "Go online and become available to receive orders.",
      });
    }

    const { page, limit, skip } = getPagination(req);

    const filter = {
      deliveryPartner: null,
      status: {
        $in: [
          "ready_for_pickup",
          "confirmed",
          "preparing",
          "ready",
        ],
      },
    };

    if (req.query.restaurantId) {
      filter.restaurant = req.query.restaurantId;
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate(
          "restaurant",
          "name logo phone address location isOpen"
        )
        .sort({
          createdAt: 1,
        })
        .skip(skip)
        .limit(limit),

      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: orders.map((order) =>
        typeof order.toSafeObject === "function"
          ? order.toSafeObject()
          : order
      ),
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
 * POST /api/delivery/orders/:orderId/accept
 * Accept an available delivery.
 */
const acceptOrder = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    const partner = await getPartnerForUser(userId);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Delivery partner profile not found.",
      });
    }

    if (
      typeof partner.isApproved === "function" &&
      !partner.isApproved()
    ) {
      return res.status(403).json({
        success: false,
        message: "Your delivery partner account is not approved.",
      });
    }

    if (!partner.isOnline || !partner.isAvailable) {
      return res.status(400).json({
        success: false,
        message: "You are currently unavailable for deliveries.",
      });
    }

    if (partner.currentOrder) {
      return res.status(400).json({
        success: false,
        message: "You already have an active delivery.",
      });
    }

    const order = await Order.findOneAndUpdate(
      {
        _id: req.params.orderId,
        deliveryPartner: null,
        status: {
          $in: [
            "ready_for_pickup",
            "confirmed",
            "preparing",
            "ready",
          ],
        },
      },
      {
        $set: {
          deliveryPartner: partner._id,
        },
        $push: {
          statusHistory: {
            status: "assigned",
            timestamp: new Date(),
            note: "Delivery partner assigned.",
          },
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!order) {
      return res.status(409).json({
        success: false,
        message:
          "This order is no longer available for delivery.",
      });
    }

    try {
      if (typeof partner.assignOrder === "function") {
        partner.assignOrder(order._id);
      } else {
        partner.currentOrder = order._id;
        partner.isAvailable = false;
      }

      await partner.save();
    } catch (partnerError) {
      await Order.updateOne(
        {
          _id: order._id,
          deliveryPartner: partner._id,
        },
        {
          $set: {
            deliveryPartner: null,
          },
        }
      );

      throw partnerError;
    }

    return res.status(200).json({
      success: true,
      message: "Delivery accepted successfully.",
      data: {
        order:
          typeof order.toSafeObject === "function"
            ? order.toSafeObject()
            : order,
        partner: getSafePartner(partner),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/delivery/orders/:orderId/pickup
 * Mark order as picked up from restaurant.
 */
const pickupOrder = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    const partner = await getPartnerForUser(userId);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Delivery partner profile not found.",
      });
    }

    const order = await Order.findOne({
      _id: req.params.orderId,
      deliveryPartner: partner._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Assigned order not found.",
      });
    }

    const allowedStatuses = [
      "assigned",
      "ready_for_pickup",
      "ready",
      "preparing",
    ];

    if (!allowedStatuses.includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: `Order cannot be picked up while it is ${order.status}.`,
      });
    }

    updateOrderStatus(order, "picked_up", "Order picked up by delivery partner.");

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order marked as picked up.",
      data:
        typeof order.toSafeObject === "function"
          ? order.toSafeObject()
          : order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/delivery/orders/:orderId/start
 * Start delivery after pickup.
 */
const startDelivery = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    const partner = await getPartnerForUser(userId);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Delivery partner profile not found.",
      });
    }

    const order = await Order.findOne({
      _id: req.params.orderId,
      deliveryPartner: partner._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Assigned order not found.",
      });
    }

    if (order.status !== "picked_up") {
      return res.status(400).json({
        success: false,
        message: "Order must be picked up before starting delivery.",
      });
    }

    updateOrderStatus(
      order,
      "out_for_delivery",
      "Delivery partner started the delivery."
    );

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Delivery started successfully.",
      data:
        typeof order.toSafeObject === "function"
          ? order.toSafeObject()
          : order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/delivery/orders/:orderId/deliver
 * Mark order as delivered.
 */
const deliverOrder = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    const partner = await getPartnerForUser(userId);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Delivery partner profile not found.",
      });
    }

    const order = await Order.findOne({
      _id: req.params.orderId,
      deliveryPartner: partner._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Assigned order not found.",
      });
    }

    if (order.status !== "out_for_delivery") {
      return res.status(400).json({
        success: false,
        message: "Order is not currently out for delivery.",
      });
    }

    const {
      deliveryProof,
      recipientName,
      deliveryNote,
    } = req.body;

    if (
      deliveryProof !== undefined &&
      typeof deliveryProof !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery proof.",
      });
    }

    updateOrderStatus(
      order,
      "delivered",
      "Order delivered successfully."
    );

    if (order.delivery) {
      order.delivery.deliveredAt = new Date();
      order.delivery.deliveryProof = deliveryProof || null;
      order.delivery.recipientName = recipientName || null;
      order.delivery.deliveryNote = deliveryNote || null;
    }

    await order.save();

    if (typeof partner.releaseOrder === "function") {
      partner.releaseOrder();
    } else {
      partner.currentOrder = null;
      partner.isAvailable = true;
    }

    await partner.save();

    return res.status(200).json({
      success: true,
      message: "Order delivered successfully.",
      data:
        typeof order.toSafeObject === "function"
          ? order.toSafeObject()
          : order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/delivery/orders/:orderId/failed
 * Mark delivery as failed.
 */
const markDeliveryFailed = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    const partner = await getPartnerForUser(userId);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Delivery partner profile not found.",
      });
    }

    const order = await Order.findOne({
      _id: req.params.orderId,
      deliveryPartner: partner._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Assigned order not found.",
      });
    }

    const { reason } = req.body;

    if (!reason || !String(reason).trim()) {
      return res.status(400).json({
        success: false,
        message: "Delivery failure reason is required.",
      });
    }

    updateOrderStatus(
      order,
      "delivery_failed",
      String(reason).trim()
    );

    if (order.delivery) {
      order.delivery.failureReason = String(reason).trim();
      order.delivery.failedAt = new Date();
    }

    await order.save();

    if (typeof partner.releaseOrder === "function") {
      partner.releaseOrder();
    } else {
      partner.currentOrder = null;
      partner.isAvailable = true;
    }

    await partner.save();

    return res.status(200).json({
      success: true,
      message: "Delivery failure recorded.",
      data:
        typeof order.toSafeObject === "function"
          ? order.toSafeObject()
          : order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/delivery/history
 * Get delivery partner order history.
 */
const getDeliveryHistory = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    const partner = await getPartnerForUser(userId);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Delivery partner profile not found.",
      });
    }

    const { page, limit, skip } = getPagination(req);

    const filter = {
      deliveryPartner: partner._id,
      status: {
        $in: [
          "delivered",
          "cancelled",
          "delivery_failed",
        ],
      },
    };

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate(
          "restaurant",
          "name logo phone"
        )
        .sort({
          updatedAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: orders.map((order) =>
        typeof order.toSafeObject === "function"
          ? order.toSafeObject()
          : order
      ),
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
 * GET /api/delivery/earnings
 * Get delivery partner earnings.
 */
const getEarnings = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    const partner = await getPartnerForUser(userId);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Delivery partner profile not found.",
      });
    }

    const from = req.query.from
      ? new Date(req.query.from)
      : null;

    const to = req.query.to
      ? new Date(req.query.to)
      : null;

    if (
      (from && Number.isNaN(from.getTime())) ||
      (to && Number.isNaN(to.getTime()))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid earnings date range.",
      });
    }

    if (to) {
      to.setHours(23, 59, 59, 999);
    }

    const filter = {
      deliveryPartner: partner._id,
      status: "delivered",
    };

    if (from || to) {
      filter.updatedAt = {};

      if (from) {
        filter.updatedAt.$gte = from;
      }

      if (to) {
        filter.updatedAt.$lte = to;
      }
    }

    const orders = await Order.find(filter).select(
      "_id orderNumber pricing deliveryPartner createdAt updatedAt"
    );

    let totalEarnings = 0;

    const deliveries = orders.map((order) => {
      const earnings =
        Number(order.pricing?.deliveryPartnerEarning) ||
        Number(order.deliveryPartnerEarning) ||
        Number(order.pricing?.deliveryFee) ||
        0;

      totalEarnings += earnings;

      return {
        orderId: order._id,
        orderNumber: order.orderNumber,
        earnings,
        deliveredAt: order.updatedAt,
      };
    });

    return res.status(200).json({
      success: true,
      data: {
        totalEarnings,
        completedDeliveries: orders.length,
        deliveries,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/delivery/admin/partners
 * Admin delivery-partner listing.
 */
const getDeliveryPartners = async (req, res, next) => {
  try {
    if (!isAdmin(req)) {
      return res.status(403).json({
        success: false,
        message: "Admin access required.",
      });
    }

    const { page, limit, skip } = getPagination(req);

    const filter = {};

    if (req.query.status) {
      filter.onboardingStatus = req.query.status;
    }

    if (req.query.online === "true") {
      filter.isOnline = true;
    } else if (req.query.online === "false") {
      filter.isOnline = false;
    }

    if (req.query.available === "true") {
      filter.isAvailable = true;
    } else if (req.query.available === "false") {
      filter.isAvailable = false;
    }

    const [partners, total] = await Promise.all([
      DeliveryPartner.find(filter)
        .populate(
          "user",
          "name email phone profileImage role isActive"
        )
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      DeliveryPartner.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: partners.map(getSafePartner),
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
 * PATCH /api/delivery/admin/partners/:id/status
 * Admin update partner onboarding/status.
 */
const updatePartnerStatus = async (req, res, next) => {
  try {
    if (!isAdmin(req)) {
      return res.status(403).json({
        success: false,
        message: "Admin access required.",
      });
    }

    const partner = await DeliveryPartner.findById(req.params.id);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Delivery partner not found.",
      });
    }

    const allowedFields = [
      "onboardingStatus",
      "isActive",
      "isOnline",
      "isAvailable",
      "verificationStatus",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        partner[field] = req.body[field];
      }
    }

    if (partner.isOnline === false) {
      partner.isAvailable = false;
    }

    await partner.save();

    return res.status(200).json({
      success: true,
      message: "Delivery partner status updated successfully.",
      data: getSafePartner(partner),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/delivery/admin/partners
 * Create a delivery partner profile for an existing user.
 */
const createDeliveryPartner = async (req, res, next) => {
  try {
    if (!isAdmin(req)) {
      return res.status(403).json({
        success: false,
        message: "Admin access required.",
      });
    }

    const {
      userId,
      name,
      phone,
      vehicle,
      serviceAreas,
    } = req.body;

    if (!userId || !name || !phone) {
      return res.status(400).json({
        success: false,
        message: "userId, name, and phone are required.",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const existing = await DeliveryPartner.findOne({
      user: userId,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A delivery partner profile already exists for this user.",
      });
    }

    const partner = await DeliveryPartner.create({
      user: userId,
      name: String(name).trim(),
      phone: String(phone).trim(),
      vehicle,
      serviceAreas,
      onboardingStatus: "pending",
      isActive: true,
      isOnline: false,
      isAvailable: false,
    });

    return res.status(201).json({
      success: true,
      message: "Delivery partner created successfully.",
      data: getSafePartner(partner),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update an order status while preserving history.
 */
const updateOrderStatus = (order, status, note) => {
  if (typeof order.addStatusHistory === "function") {
    order.addStatusHistory(status, note);
    return;
  }

  order.status = status;

  if (!Array.isArray(order.statusHistory)) {
    order.statusHistory = [];
  }

  order.statusHistory.push({
    status,
    timestamp: new Date(),
    note,
  });
};

module.exports = {
  getProfile,
  updateProfile,
  updateAvailability,
  updateLocation,
  getCurrentOrder,
  getAvailableOrders,
  acceptOrder,
  pickupOrder,
  startDelivery,
  deliverOrder,
  markDeliveryFailed,
  getDeliveryHistory,
  getEarnings,
  getDeliveryPartners,
  updatePartnerStatus,
  createDeliveryPartner,
};