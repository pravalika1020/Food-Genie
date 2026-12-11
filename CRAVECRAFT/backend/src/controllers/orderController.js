const mongoose = require("mongoose");

const Order = require("../models/Order");
const Food = require("../models/Food");
const Restaurant = require("../models/Restaurant");
const Address = require("../models/Address");
const Cart = require("../models/Cart");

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

const getSafeOrder = (order) => {
  if (!order) return null;

  return typeof order.toSafeObject === "function"
    ? order.toSafeObject()
    : order;
};

const normalizeStatus = (status) =>
  String(status || "")
    .trim()
    .toLowerCase();

const isFinalStatus = (status) =>
  [
    "delivered",
    "cancelled",
    "canceled",
    "delivery_failed",
    "failed",
  ].includes(normalizeStatus(status));

const canCustomerCancel = (status) =>
  [
    "pending",
    "confirmed",
    "preparing",
    "ready_for_pickup",
  ].includes(normalizeStatus(status));

const getOrderStatusFilter = (status) => {
  if (!status) return {};

  return {
    status: normalizeStatus(status),
  };
};

/**
 * GET /api/orders
 * Get authenticated customer's orders.
 */
const getOrders = async (req, res, next) => {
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
      ...getOrderStatusFilter(req.query.status),
    };

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate(
          "restaurant",
          "name logo images rating isOpen isActive deliveryTime"
        )
        .populate(
          "deliveryPartner",
          "name phone profileImage vehicle rating"
        )
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: orders.map(getSafeOrder),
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
 * GET /api/orders/:id
 * Get one order belonging to the authenticated user.
 */
const getOrderById = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      user: userId,
    })
      .populate(
        "restaurant",
        "name logo images rating isOpen isActive deliveryTime address"
      )
      .populate(
        "deliveryPartner",
        "name phone profileImage vehicle rating currentLocation"
      );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: getSafeOrder(order),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/orders/number/:orderNumber
 * Find an order by public order number.
 */
const getOrderByNumber = async (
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

    const orderNumber = String(
      req.params.orderNumber || ""
    ).trim();

    if (!orderNumber) {
      return res.status(400).json({
        success: false,
        message: "Order number is required.",
      });
    }

    const order = await Order.findOne({
      orderNumber,
      user: userId,
    })
      .populate(
        "restaurant",
        "name logo images rating isOpen isActive deliveryTime"
      )
      .populate(
        "deliveryPartner",
        "name phone profileImage vehicle rating currentLocation"
      );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: getSafeOrder(order),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/orders
 * Create an order from the authenticated user's cart.
 *
 * Final pricing should ultimately come from pricingService/orderService.
 */
const createOrder = async (req, res, next) => {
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

    if (!cart || cart.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    if (!cart.restaurant) {
      return res.status(400).json({
        success: false,
        message:
          "Restaurant information is missing from the cart.",
      });
    }

    const restaurant =
      await Restaurant.findById(cart.restaurant);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
    }

    if (
      typeof restaurant.canAcceptOrders ===
        "function" &&
      !restaurant.canAcceptOrders()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "This restaurant is currently not accepting orders.",
      });
    }

    const addressId =
      req.body.deliveryAddressId ||
      cart.deliveryAddress;

    if (!addressId) {
      return res.status(400).json({
        success: false,
        message:
          "Please select a delivery address.",
      });
    }

    if (!isValidObjectId(addressId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery address ID.",
      });
    }

    const address = await Address.findOne({
      _id: addressId,
      user: userId,
      active: true,
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message:
          "Delivery address not found or inactive.",
      });
    }

    const foodIds = cart.items.map(
      (item) => item.food
    );

    const foods = await Food.find({
      _id: {
        $in: foodIds,
      },
      restaurant: restaurant._id,
    });

    if (foods.length !== foodIds.length) {
      return res.status(400).json({
        success: false,
        message:
          "One or more food items are no longer available.",
      });
    }

    const foodMap = new Map(
      foods.map((food) => [
        food._id.toString(),
        food,
      ])
    );

    for (const item of cart.items) {
      const food = foodMap.get(
        item.food.toString()
      );

      if (!food) {
        return res.status(400).json({
          success: false,
          message:
            "A food item in your cart is unavailable.",
        });
      }

      if (
        typeof food.isOrderable === "function" &&
        !food.isOrderable()
      ) {
        return res.status(400).json({
          success: false,
          message: `${food.name} is currently unavailable.`,
        });
      }
    }

    const orderItems = cart.items.map((item) => {
      const food = foodMap.get(
        item.food.toString()
      );

      const quantity = Number(item.quantity);

      if (
        !Number.isInteger(quantity) ||
        quantity <= 0
      ) {
        throw new Error(
          `Invalid quantity for ${food.name}.`
        );
      }

      const unitPrice = Number(
        food.pricing?.finalPrice ??
          food.pricing?.basePrice ??
          item.unitPrice ??
          0
      );

      const originalPrice = Number(
        food.pricing?.originalPrice ??
          food.pricing?.basePrice ??
          unitPrice
      );

      const discountAmount = Math.max(
        0,
        originalPrice - unitPrice
      );

      const totalPrice =
        unitPrice * quantity;

      return {
        food: food._id,
        name: food.name,
        quantity,
        unitPrice,
        originalPrice,
        discountAmount,
        totalPrice,
        customization:
          item.customization || [],
      };
    });

    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.totalPrice,
      0
    );

    const itemDiscount = orderItems.reduce(
      (sum, item) =>
        sum +
        item.discountAmount * item.quantity,
      0
    );

    const freeDeliveryThreshold = Number(
      process.env.FREE_DELIVERY_THRESHOLD || 99
    );

    const defaultDeliveryFee = Number(
      process.env.DEFAULT_DELIVERY_FEE || 30
    );

    const platformFee = Number(
      process.env.CRAVECRAFT_PLATFORM_FEE || 10
    );

    const deliveryFee =
      subtotal >= freeDeliveryThreshold
        ? 0
        : defaultDeliveryFee;

    const tax = Number(
      req.body.tax || cart.tax || 0
    );

    const tip = Number(
      req.body.tip || cart.tip || 0
    );

    if (
      !Number.isFinite(tax) ||
      tax < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid tax amount.",
      });
    }

    if (
      !Number.isFinite(tip) ||
      tip < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid tip amount.",
      });
    }

    const couponDiscount = Number(
      cart.couponDiscount || 0
    );

    const totalDiscount =
      itemDiscount + Math.max(0, couponDiscount);

    const grandTotal = Math.max(
      0,
      subtotal -
        Math.max(0, couponDiscount) +
        deliveryFee +
        platformFee +
        tax +
        tip
    );

    const deliveryAddress = {
      recipientName:
        address.recipientName,
      recipientPhone:
        address.recipientPhone,
      addressType:
        address.addressType,
      houseBuilding:
        address.houseBuilding,
      street:
        address.street,
      area:
        address.area,
      landmark:
        address.landmark,
      city:
        address.city,
      state:
        address.state,
      pincode:
        address.pincode,
      country:
        address.country,
      coordinates:
        address.coordinates,
      deliveryInstructions:
        address.deliveryInstructions,
    };

    const orderData = {
      user: userId,
      restaurant: restaurant._id,
      items: orderItems,
      deliveryAddress,
      orderType:
        req.body.orderType || "delivery",

      pricing: {
        subtotal,
        itemDiscount,
        couponDiscount:
          Math.max(0, couponDiscount),
        deliveryFee,
        platformFee,
        tax,
        tip,
        totalDiscount,
        grandTotal,
      },

      coupon:
        cart.coupon || undefined,

      notes:
        req.body.notes ||
        req.body.deliveryInstructions ||
        undefined,

      status: "pending",
    };

    const order = await Order.create(
      orderData
    );

    cart.clear();

    cart.deliveryAddress = undefined;
    cart.coupon = undefined;
    cart.couponDiscount = 0;
    cart.itemDiscount = 0;
    cart.subtotal = 0;
    cart.deliveryFee = 0;
    cart.platformFee = platformFee;
    cart.tax = 0;
    cart.tip = 0;
    cart.totalDiscount = 0;
    cart.grandTotal = 0;

    await cart.save();

    const populatedOrder =
      await Order.findById(order._id)
        .populate(
          "restaurant",
          "name logo images rating isOpen isActive deliveryTime"
        );

    return res.status(201).json({
      success: true,
      message:
        "Order created successfully.",
      data: getSafeOrder(
        populatedOrder || order
      ),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/orders/:id/cancel
 * Customer cancellation.
 */
const cancelOrder = async (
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

    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      user: userId,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (
      isFinalStatus(order.status)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "This order can no longer be cancelled.",
      });
    }

    if (
      !canCustomerCancel(order.status)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "This order cannot be cancelled at its current stage.",
      });
    }

    const reason =
      String(
        req.body.reason ||
          "Cancelled by customer"
      ).trim();

    if (
      typeof order.cancel === "function"
    ) {
      order.cancel({
        cancelledBy: "customer",
        reason,
      });
    } else {
      order.status = "cancelled";
      order.cancelledAt = new Date();
      order.cancelledBy = "customer";
      order.cancellationReason = reason;
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message:
        "Order cancelled successfully.",
      data: getSafeOrder(order),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/orders/:id/status
 * Get current order status.
 */
const getOrderStatus = async (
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

    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      user: userId,
    }).select(
      "orderNumber status statusHistory restaurant deliveryPartner pricing createdAt updatedAt"
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        orderId: order._id,
        orderNumber: order.orderNumber,
        status: order.status,
        statusHistory:
          order.statusHistory || [],
        restaurant:
          order.restaurant,
        deliveryPartner:
          order.deliveryPartner,
        pricing:
          order.pricing,
        createdAt:
          order.createdAt,
        updatedAt:
          order.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/orders/:id/tracking
 * Get order tracking information.
 */
const trackOrder = async (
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

    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      user: userId,
    })
      .select(
        "orderNumber status statusHistory restaurant deliveryPartner deliveryAddress createdAt updatedAt"
      )
      .populate(
        "restaurant",
        "name logo phone address location"
      )
      .populate(
        "deliveryPartner",
        "name phone profileImage vehicle currentLocation online available rating"
      );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        orderNumber:
          order.orderNumber,
        status:
          order.status,
        statusHistory:
          order.statusHistory || [],
        restaurant:
          order.restaurant,
        deliveryPartner:
          order.deliveryPartner,
        deliveryAddress:
          order.deliveryAddress,
        createdAt:
          order.createdAt,
        updatedAt:
          order.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/orders/:id/reorder
 * Add a previous order's available food items
 * back into the user's cart.
 */
const reorder = async (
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

    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      user: userId,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const foodIds = order.items
      .map((item) => item.food)
      .filter(Boolean);

    if (!foodIds.length) {
      return res.status(400).json({
        success: false,
        message:
          "This order has no reusable food items.",
      });
    }

    const foods = await Food.find({
      _id: {
        $in: foodIds,
      },
      active: true,
    });

    const foodMap = new Map(
      foods.map((food) => [
        food._id.toString(),
        food,
      ])
    );

    const availableItems = order.items.filter(
      (item) =>
        item.food &&
        foodMap.has(item.food.toString())
    );

    if (!availableItems.length) {
      return res.status(400).json({
        success: false,
        message:
          "None of the items from this order are currently available.",
      });
    }

    const restaurantIds = [
      ...new Set(
        availableItems.map((item) =>
          foodMap
            .get(item.food.toString())
            .restaurant.toString()
        )
      ),
    ];

    if (restaurantIds.length > 1) {
      return res.status(400).json({
        success: false,
        message:
          "The original order contains items from multiple restaurants.",
      });
    }

    const restaurantId =
      restaurantIds[0];

    const restaurant =
      await Restaurant.findById(
        restaurantId
      );

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message:
          "The restaurant for these items could not be found.",
      });
    }

    if (
      typeof restaurant.canAcceptOrders ===
        "function" &&
      !restaurant.canAcceptOrders()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "The restaurant is currently not accepting orders.",
      });
    }

    let cart = await Cart.findOne({
      user: userId,
      isActive: true,
    });

    if (!cart) {
      cart = new Cart({
        user: userId,
        restaurant: restaurantId,
        items: [],
        isActive: true,
      });
    }

    if (
      cart.restaurant &&
      cart.restaurant.toString() !==
        restaurantId
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Your current cart belongs to another restaurant. Clear it before reordering.",
      });
    }

    cart.restaurant = restaurantId;

    for (const oldItem of availableItems) {
      const food = foodMap.get(
        oldItem.food.toString()
      );

      if (
        typeof food.isOrderable === "function" &&
        !food.isOrderable()
      ) {
        continue;
      }

      const existingItem =
        cart.items.find(
          (item) =>
            item.food.toString() ===
            food._id.toString()
        );

      const quantity = Math.max(
        1,
        Number(oldItem.quantity) || 1
      );

      const unitPrice = Number(
        food.pricing?.finalPrice ??
          food.pricing?.basePrice ??
          0
      );

      const originalPrice = Number(
        food.pricing?.originalPrice ??
          food.pricing?.basePrice ??
          unitPrice
      );

      const discountAmount = Math.max(
        0,
        originalPrice - unitPrice
      );

      if (existingItem) {
        existingItem.quantity += quantity;
        existingItem.unitPrice = unitPrice;
        existingItem.originalPrice =
          originalPrice;
        existingItem.discountAmount =
          discountAmount;
        existingItem.totalPrice =
          unitPrice *
          existingItem.quantity;
      } else {
        cart.items.push({
          food: food._id,
          name: food.name,
          quantity,
          unitPrice,
          originalPrice,
          discountAmount,
          totalPrice:
            unitPrice * quantity,
          customization:
            oldItem.customization || [],
        });
      }
    }

    if (!cart.items.length) {
      return res.status(400).json({
        success: false,
        message:
          "No items from the previous order are currently available.",
      });
    }

    if (
      typeof cart.calculateBasicTotal ===
      "function"
    ) {
      cart.calculateBasicTotal();
    }

    cart.coupon = undefined;
    cart.couponDiscount = 0;

    await cart.save();

    return res.status(200).json({
      success: true,
      message:
        "Available items added to your cart.",
      data: cart.toSafeObject
        ? cart.toSafeObject()
        : cart,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/orders/history
 * Alias for customer order history.
 */
const getOrderHistory = async (
  req,
  res,
  next
) => {
  return getOrders(req, res, next);
};

/**
 * GET /api/admin/orders
 * Admin order listing.
 */
const getAdminOrders = async (
  req,
  res,
  next
) => {
  try {
    const { page, limit, skip } = getPagination(req);

    const filter = {};

    if (req.query.status) {
      filter.status = normalizeStatus(
        req.query.status
      );
    }

    if (req.query.restaurantId) {
      if (
        !isValidObjectId(
          req.query.restaurantId
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid restaurant ID.",
        });
      }

      filter.restaurant =
        req.query.restaurantId;
    }

    if (req.query.userId) {
      if (
        !isValidObjectId(
          req.query.userId
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid user ID.",
        });
      }

      filter.user = req.query.userId;
    }

    if (req.query.deliveryPartnerId) {
      if (
        !isValidObjectId(
          req.query.deliveryPartnerId
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid delivery partner ID.",
        });
      }

      filter.deliveryPartner =
        req.query.deliveryPartnerId;
    }

    if (req.query.orderNumber) {
      filter.orderNumber = String(
        req.query.orderNumber
      ).trim();
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate(
          "user",
          "name email phone"
        )
        .populate(
          "restaurant",
          "name logo"
        )
        .populate(
          "deliveryPartner",
          "name phone vehicle"
        )
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: orders.map(getSafeOrder),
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
 * PATCH /api/orders/:id/status
 * Update order status.
 *
 * This endpoint should be restricted to the appropriate
 * admin/restaurant/delivery middleware.
 */
const updateOrderStatus = async (
  req,
  res,
  next
) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const status = normalizeStatus(
      req.body.status
    );

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Order status is required.",
      });
    }

    const order =
      await Order.findById(
        req.params.id
      );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (
      isFinalStatus(order.status)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "A completed or cancelled order cannot be moved to another status.",
      });
    }

    if (
      typeof order.addStatusHistory ===
      "function"
    ) {
      order.addStatusHistory(
        status,
        req.body.note
      );
    } else {
      order.status = status;
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message:
        "Order status updated successfully.",
      data: getSafeOrder(order),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/orders/:id/assign-delivery
 * Assign a delivery partner to an order.
 *
 * Authorization and partner availability checks should
 * be enforced by the delivery/admin service layer.
 */
const assignDeliveryPartner = async (
  req,
  res,
  next
) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const {
      deliveryPartnerId,
    } = req.body;

    if (
      !deliveryPartnerId ||
      !isValidObjectId(
        deliveryPartnerId
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Valid delivery partner ID is required.",
      });
    }

    const order =
      await Order.findByIdAndUpdate(
        req.params.id,
        {
          $set: {
            deliveryPartner:
              deliveryPartnerId,
          },
        },
        {
          new: true,
          runValidators: true,
        }
      )
        .populate(
          "deliveryPartner",
          "name phone profileImage vehicle rating"
        )
        .populate(
          "restaurant",
          "name logo"
        );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Delivery partner assigned successfully.",
      data: getSafeOrder(order),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/orders/stats
 * Basic order statistics.
 */
const getOrderStats = async (
  req,
  res,
  next
) => {
  try {
    const [
      total,
      pending,
      confirmed,
      preparing,
      ready,
      outForDelivery,
      delivered,
      cancelled,
    ] = await Promise.all([
      Order.countDocuments({}),

      Order.countDocuments({
        status: "pending",
      }),

      Order.countDocuments({
        status: "confirmed",
      }),

      Order.countDocuments({
        status: "preparing",
      }),

      Order.countDocuments({
        status: "ready_for_pickup",
      }),

      Order.countDocuments({
        status: "out_for_delivery",
      }),

      Order.countDocuments({
        status: "delivered",
      }),

      Order.countDocuments({
        status: "cancelled",
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        total,
        pending,
        confirmed,
        preparing,
        ready,
        outForDelivery,
        delivered,
        cancelled,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOrders,
  getOrderById,
  getOrderByNumber,
  createOrder,
  cancelOrder,
  getOrderStatus,
  trackOrder,
  reorder,
  getOrderHistory,
  getAdminOrders,
  updateOrderStatus,
  assignDeliveryPartner,
  getOrderStats,
};