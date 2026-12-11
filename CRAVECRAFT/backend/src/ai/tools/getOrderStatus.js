const mongoose = require("mongoose");

const Order = require("../../models/Order");
const DeliveryPartner = require("../../models/DeliveryPartner");

const STATUS_LABELS = {
  pending: "Order placed",
  confirmed: "Order confirmed",
  accepted: "Restaurant accepted the order",
  preparing: "Food is being prepared",
  ready: "Food is ready for pickup",
  assigned: "Delivery partner assigned",
  picked_up: "Order picked up",
  out_for_delivery: "Out for delivery",
  delivered: "Order delivered",
  cancelled: "Order cancelled",
  failed: "Delivery failed",
};

const ACTIVE_STATUSES = [
  "pending",
  "confirmed",
  "accepted",
  "preparing",
  "ready",
  "assigned",
  "picked_up",
  "out_for_delivery",
];

const TERMINAL_STATUSES = [
  "delivered",
  "cancelled",
  "failed",
];

const validateObjectId = (value) => {
  return mongoose.Types.ObjectId.isValid(value);
};

const normalizeOrderNumber = (value) => {
  if (!value) return "";

  return String(value).trim().toUpperCase();
};

const normalizeStatus = (status) => {
  if (!status) return "unknown";

  return String(status)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/-/g, "_");
};

const getStatusLabel = (status) => {
  const normalized = normalizeStatus(status);

  return (
    STATUS_LABELS[normalized] ||
    String(status || "Unknown")
      .replace(/_/g, " ")
      .replace(/\b\w/g, (character) =>
        character.toUpperCase()
      )
  );
};

const getUserId = (user) => {
  if (!user) return null;

  const id = user._id || user.id || user.userId;

  return validateObjectId(id) ? id : null;
};

const isOrderOwnedByUser = (order, userId) => {
  if (!order || !userId) return false;

  const orderUserId =
    order.user?._id ||
    order.user?.id ||
    order.user;

  if (!orderUserId) return false;

  return String(orderUserId) === String(userId);
};

const getEstimatedDeliveryTime = (order) => {
  if (!order) return null;

  const candidates = [
    order.estimatedDeliveryTime,
    order.delivery?.estimatedDeliveryTime,
    order.deliveryAddress?.estimatedDeliveryTime,
    order.pricing?.estimatedDeliveryTime,
  ];

  for (const value of candidates) {
    if (value === undefined || value === null) {
      continue;
    }

    if (value instanceof Date) {
      return value;
    }

    const date = new Date(value);

    if (!Number.isNaN(date.getTime())) {
      return date;
    }

    const minutes = Number(value);

    if (Number.isFinite(minutes) && minutes > 0) {
      return new Date(
        Date.now() + minutes * 60 * 1000
      );
    }
  }

  return null;
};

const getDeliveryPartnerInfo = (order) => {
  const partner = order?.deliveryPartner;

  if (!partner) {
    return null;
  }

  return {
    id: partner._id || partner.id || partner,
    name:
      partner.name ||
      partner.user?.name ||
      null,
    phone:
      partner.phone ||
      partner.user?.phone ||
      null,
    vehicleType:
      partner.vehicleType ||
      partner.vehicle?.type ||
      null,
    vehicleNumber:
      partner.vehicleNumber ||
      partner.vehicle?.number ||
      null,
  };
};

const getLatestStatusHistory = (order) => {
  if (
    !order ||
    !Array.isArray(order.statusHistory) ||
    order.statusHistory.length === 0
  ) {
    return null;
  }

  const history = [...order.statusHistory].sort(
    (a, b) =>
      new Date(b.createdAt || b.timestamp || 0) -
      new Date(a.createdAt || a.timestamp || 0)
  );

  const latest = history[0];

  if (!latest) {
    return null;
  }

  return {
    status: normalizeStatus(
      latest.status || latest.orderStatus
    ),
    label: getStatusLabel(
      latest.status || latest.orderStatus
    ),
    message:
      latest.message ||
      latest.note ||
      null,
    timestamp:
      latest.createdAt ||
      latest.timestamp ||
      null,
  };
};

const getOrderSummary = (order) => {
  if (!order) return null;

  const status = normalizeStatus(order.status);

  const restaurant = order.restaurant;

  const items = Array.isArray(order.items)
    ? order.items
    : [];

  const itemCount = items.reduce(
    (total, item) =>
      total + (Number(item.quantity) || 0),
    0
  );

  const estimatedDeliveryTime =
    getEstimatedDeliveryTime(order);

  return {
    id: order._id,
    orderId: order._id,
    orderNumber: order.orderNumber || null,

    status,
    statusLabel: getStatusLabel(status),
    active: ACTIVE_STATUSES.includes(status),
    terminal: TERMINAL_STATUSES.includes(status),

    restaurant: restaurant
      ? {
          id:
            restaurant._id ||
            restaurant.id ||
            restaurant,
          name:
            restaurant.name ||
            null,
        }
      : null,

    itemCount,

    pricing: order.pricing
      ? {
          subtotal:
            Number(order.pricing.subtotal) || 0,
          discount:
            Number(order.pricing.discount) || 0,
          deliveryFee:
            Number(order.pricing.deliveryFee) || 0,
          platformFee:
            Number(order.pricing.platformFee) || 0,
          tax:
            Number(order.pricing.tax) || 0,
          tip:
            Number(order.pricing.tip) || 0,
          grandTotal:
            Number(order.pricing.grandTotal) || 0,
        }
      : null,

    payment: order.payment
      ? {
          status:
            order.payment.status || null,
          method:
            order.payment.method || null,
        }
      : null,

    deliveryPartner:
      getDeliveryPartnerInfo(order),

    estimatedDeliveryTime,

    latestUpdate:
      getLatestStatusHistory(order),

    createdAt:
      order.createdAt || null,

    updatedAt:
      order.updatedAt || null,

    deliveredAt:
      order.deliveredAt ||
      order.delivery?.deliveredAt ||
      null,

    cancelledAt:
      order.cancelledAt ||
      null,

    cancellationReason:
      order.cancellationReason ||
      order.cancellation?.reason ||
      null,
  };
};

const findOrderByIdentifier = async ({
  orderId,
  orderNumber,
  userId,
} = {}) => {
  if (orderId) {
    if (!validateObjectId(orderId)) {
      return null;
    }

    return Order.findOne({
      _id: orderId,
      user: userId,
    })
      .populate("restaurant", "name slug")
      .populate(
        "deliveryPartner",
        "user vehicleType vehicleNumber"
      );
  }

  if (orderNumber) {
    const normalizedOrderNumber =
      normalizeOrderNumber(orderNumber);

    if (!normalizedOrderNumber) {
      return null;
    }

    return Order.findOne({
      orderNumber: normalizedOrderNumber,
      user: userId,
    })
      .populate("restaurant", "name slug")
      .populate(
        "deliveryPartner",
        "user vehicleType vehicleNumber"
      );
  }

  return null;
};

const getOrderStatus = async ({
  user,
  orderId,
  orderNumber,
} = {}) => {
  const userId = getUserId(user);

  if (!userId) {
    return {
      success: false,
      message: "Authenticated user is required.",
      order: null,
    };
  }

  if (!orderId && !orderNumber) {
    return {
      success: false,
      message:
        "Order ID or order number is required.",
      order: null,
    };
  }

  const order = await findOrderByIdentifier({
    orderId,
    orderNumber,
    userId,
  });

  if (!order) {
    return {
      success: false,
      message: "Order not found.",
      order: null,
    };
  }

  if (!isOrderOwnedByUser(order, userId)) {
    return {
      success: false,
      message: "Order does not belong to this user.",
      order: null,
    };
  }

  const summary = getOrderSummary(order);

  return {
    success: true,
    message: `Order ${summary.orderNumber || ""} is ${summary.statusLabel.toLowerCase()}.`,
    order: summary,
  };
};

const getActiveOrders = async ({
  user,
  limit = 10,
} = {}) => {
  const userId = getUserId(user);

  if (!userId) {
    return {
      success: false,
      message: "Authenticated user is required.",
      orders: [],
    };
  }

  const safeLimit = Math.min(
    Math.max(Number.parseInt(limit, 10) || 10, 1),
    20
  );

  const orders = await Order.find({
    user: userId,
    status: {
      $in: ACTIVE_STATUSES,
    },
  })
    .sort({ createdAt: -1 })
    .limit(safeLimit)
    .populate("restaurant", "name slug")
    .populate(
      "deliveryPartner",
      "user vehicleType vehicleNumber"
    );

  return {
    success: true,
    count: orders.length,
    orders: orders.map(getOrderSummary),
  };
};

const getRecentOrders = async ({
  user,
  limit = 10,
} = {}) => {
  const userId = getUserId(user);

  if (!userId) {
    return {
      success: false,
      message: "Authenticated user is required.",
      orders: [],
    };
  }

  const safeLimit = Math.min(
    Math.max(Number.parseInt(limit, 10) || 10, 1),
    20
  );

  const orders = await Order.find({
    user: userId,
  })
    .sort({ createdAt: -1 })
    .limit(safeLimit)
    .populate("restaurant", "name slug")
    .populate(
      "deliveryPartner",
      "user vehicleType vehicleNumber"
    );

  return {
    success: true,
    count: orders.length,
    orders: orders.map(getOrderSummary),
  };
};

const getOrderStatusHistory = async ({
  user,
  orderId,
  orderNumber,
} = {}) => {
  const userId = getUserId(user);

  if (!userId) {
    return {
      success: false,
      message: "Authenticated user is required.",
      history: [],
    };
  }

  const order = await findOrderByIdentifier({
    orderId,
    orderNumber,
    userId,
  });

  if (!order) {
    return {
      success: false,
      message: "Order not found.",
      history: [],
    };
  }

  const history = Array.isArray(order.statusHistory)
    ? [...order.statusHistory]
        .sort(
          (a, b) =>
            new Date(
              a.createdAt || a.timestamp || 0
            ) -
            new Date(
              b.createdAt || b.timestamp || 0
            )
        )
        .map((entry) => ({
          status: normalizeStatus(
            entry.status || entry.orderStatus
          ),
          label: getStatusLabel(
            entry.status || entry.orderStatus
          ),
          message:
            entry.message ||
            entry.note ||
            null,
          timestamp:
            entry.createdAt ||
            entry.timestamp ||
            null,
        }))
    : [];

  return {
    success: true,
    orderNumber:
      order.orderNumber || null,
    currentStatus: normalizeStatus(order.status),
    currentStatusLabel: getStatusLabel(order.status),
    history,
  };
};

const getDeliveryPartnerLocation = async ({
  user,
  orderId,
  orderNumber,
} = {}) => {
  const userId = getUserId(user);

  if (!userId) {
    return {
      success: false,
      message: "Authenticated user is required.",
      location: null,
    };
  }

  const order = await findOrderByIdentifier({
    orderId,
    orderNumber,
    userId,
  });

  if (!order) {
    return {
      success: false,
      message: "Order not found.",
      location: null,
    };
  }

  const partnerId =
    order.deliveryPartner?._id ||
    order.deliveryPartner;

  if (!partnerId || !validateObjectId(partnerId)) {
    return {
      success: true,
      message:
        "A delivery partner has not been assigned yet.",
      location: null,
    };
  }

  const partner =
    await DeliveryPartner.findById(partnerId).select(
      "location currentLocation isOnline available"
    );

  if (!partner) {
    return {
      success: true,
      message:
        "Delivery partner location is currently unavailable.",
      location: null,
    };
  }

  const location =
    partner.location ||
    partner.currentLocation ||
    null;

  if (!location) {
    return {
      success: true,
      message:
        "Delivery partner location is currently unavailable.",
      location: null,
    };
  }

  return {
    success: true,
    location,
    isOnline:
      partner.isOnline !== false,
    available:
      partner.available !== false,
  };
};

const getOrderStatusForAI = async ({
  user,
  orderId,
  orderNumber,
} = {}) => {
  const result = await getOrderStatus({
    user,
    orderId,
    orderNumber,
  });

  if (!result.success || !result.order) {
    return result;
  }

  return {
    success: true,
    order: result.order,
    assistantContext: {
      orderNumber: result.order.orderNumber,
      status: result.order.status,
      statusLabel: result.order.statusLabel,
      active: result.order.active,
      estimatedDeliveryTime:
        result.order.estimatedDeliveryTime,
      restaurant:
        result.order.restaurant?.name || null,
      deliveryPartnerAssigned:
        Boolean(result.order.deliveryPartner),
      paymentStatus:
        result.order.payment?.status || null,
    },
  };
};

module.exports = {
  validateObjectId,
  normalizeOrderNumber,
  normalizeStatus,
  getStatusLabel,
  getOrderSummary,
  getOrderStatus,
  getActiveOrders,
  getRecentOrders,
  getOrderStatusHistory,
  getDeliveryPartnerLocation,
  getOrderStatusForAI,
};