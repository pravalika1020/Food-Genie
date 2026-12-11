const mongoose = require("mongoose");

const Notification = require("../models/Notification");

const {
  normalizeMoney,
} = require("../utils/response");

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

const validateObjectId = (
  id,
  fieldName = "ID"
) => {
  if (
    !mongoose.Types.ObjectId.isValid(id)
  ) {
    throw new Error(
      `Invalid ${fieldName}.`
    );
  }

  return id;
};

const normalizeNotificationData = ({
  type,
  title,
  message,
  priority = "normal",
  userId,
  relatedOrder,
  relatedRestaurant,
  relatedFood,
  action,
  metadata = {},
  source = "system",
  expiresAt,
} = {}) => {
  if (!userId) {
    throw new Error(
      "User ID is required."
    );
  }

  validateObjectId(
    userId,
    "user ID"
  );

  if (!title) {
    throw new Error(
      "Notification title is required."
    );
  }

  if (!message) {
    throw new Error(
      "Notification message is required."
    );
  }

  return {
    user: userId,
    type,
    title:
      String(title).trim(),
    message:
      String(message).trim(),
    priority,
    relatedOrder,
    relatedRestaurant,
    relatedFood,
    action,
    metadata,
    source,
    expiresAt,
  };
};

/*
|--------------------------------------------------------------------------
| Create Notification
|--------------------------------------------------------------------------
*/

const createNotification = async (
  data
) => {
  const notificationData =
    normalizeNotificationData(
      data
    );

  const notification =
    await Notification.create(
      notificationData
    );

  return notification;
};

/*
|--------------------------------------------------------------------------
| Create Many Notifications
|--------------------------------------------------------------------------
*/

const createNotifications = async (
  notifications = []
) => {
  if (
    !Array.isArray(
      notifications
    ) ||
    notifications.length === 0
  ) {
    return [];
  }

  const normalized =
    notifications.map(
      (notification) =>
        normalizeNotificationData(
          notification
        )
    );

  return Notification.insertMany(
    normalized
  );
};

/*
|--------------------------------------------------------------------------
| Order Notifications
|--------------------------------------------------------------------------
*/

const notifyOrderCreated = async ({
  userId,
  order,
} = {}) => {
  if (!order) {
    throw new Error(
      "Order is required."
    );
  }

  return createNotification({
    userId,
    type: "order",
    title:
      "Order placed successfully",
    message: `Your order ${order.orderNumber || ""} has been placed successfully.`,
    priority: "normal",
    relatedOrder:
      order._id,
    action: {
      type: "view_order",
      route:
        `/orders/${order._id}`,
    },
    metadata: {
      status:
        order.status,
    },
  });
};

const notifyOrderStatus = async ({
  userId,
  order,
  status,
} = {}) => {
  if (!order) {
    throw new Error(
      "Order is required."
    );
  }

  const statusMessages = {
    confirmed:
      "Your order has been confirmed by the restaurant.",
    preparing:
      "Your food is being prepared.",
    ready_for_pickup:
      "Your order is ready for pickup.",
    assigned:
      "A delivery partner has been assigned to your order.",
    picked_up:
      "Your order has been picked up.",
    out_for_delivery:
      "Your order is on the way.",
    delivered:
      "Your order has been delivered.",
    cancelled:
      "Your order has been cancelled.",
    delivery_failed:
      "Your delivery could not be completed.",
  };

  return createNotification({
    userId,
    type: "order",
    title:
      "Order update",
    message:
      statusMessages[status] ||
      `Your order status is now ${status}.`,
    priority:
      [
        "cancelled",
        "delivery_failed",
      ].includes(status)
        ? "high"
        : "normal",
    relatedOrder:
      order._id,
    action: {
      type: "view_order",
      route:
        `/orders/${order._id}`,
    },
    metadata: {
      status,
    },
  });
};

/*
|--------------------------------------------------------------------------
| Payment Notifications
|--------------------------------------------------------------------------
*/

const notifyPaymentSuccess = async ({
  userId,
  order,
  payment,
} = {}) => {
  return createNotification({
    userId,
    type: "payment",
    title:
      "Payment successful",
    message: `Payment for order ${order?.orderNumber || ""} was successful.`,
    priority: "normal",
    relatedOrder:
      order?._id,
    metadata: {
      paymentId:
        payment?._id,
      amount:
        payment?.amount,
      status:
        payment?.status,
    },
  });
};

const notifyPaymentFailed = async ({
  userId,
  order,
  payment,
  reason,
} = {}) => {
  return createNotification({
    userId,
    type: "payment",
    title:
      "Payment failed",
    message:
      reason ||
      `Payment for order ${order?.orderNumber || ""} could not be completed.`,
    priority: "high",
    relatedOrder:
      order?._id,
    metadata: {
      paymentId:
        payment?._id,
      status:
        payment?.status,
    },
  });
};

/*
|--------------------------------------------------------------------------
| Delivery Notifications
|--------------------------------------------------------------------------
*/

const notifyDeliveryAssigned =
  async ({
    userId,
    order,
    deliveryPartner,
  } = {}) => {
    return createNotification({
      userId,
      type: "delivery",
      title:
        "Delivery partner assigned",
      message:
        `${deliveryPartner?.name || "A delivery partner"} has been assigned to your order.`,
      priority: "normal",
      relatedOrder:
        order?._id,
      metadata: {
        deliveryPartnerId:
          deliveryPartner?._id,
      },
    });
  };

const notifyDeliveryCompleted =
  async ({
    userId,
    order,
  } = {}) => {
    return createNotification({
      userId,
      type: "delivery",
      title:
        "Order delivered",
      message:
        `Your order ${order?.orderNumber || ""} has been delivered.`,
      priority: "normal",
      relatedOrder:
        order?._id,
      metadata: {
        deliveredAt:
          new Date(),
      },
    });
  };

/*
|--------------------------------------------------------------------------
| Coupon / Offer Notifications
|--------------------------------------------------------------------------
*/

const notifyCouponAvailable =
  async ({
    userId,
    coupon,
  } = {}) => {
    return createNotification({
      userId,
      type: "promotion",
      title:
        coupon?.title ||
        "New coupon available",
      message:
        coupon?.description ||
        "A new coupon is available for your next order.",
      priority: "normal",
      metadata: {
        couponCode:
          coupon?.code,
      },
    });
  };

const notifyOfferAvailable =
  async ({
    userId,
    offer,
  } = {}) => {
    return createNotification({
      userId,
      type: "promotion",
      title:
        offer?.title ||
        "New offer available",
      message:
        offer?.description ||
        "A new offer is available on CraveCraft.",
      priority: "normal",
      metadata: {
        offerCode:
          offer?.code,
      },
    });
  };

/*
|--------------------------------------------------------------------------
| Support Notifications
|--------------------------------------------------------------------------
*/

const notifySupportUpdate =
  async ({
    userId,
    ticket,
    message,
  } = {}) => {
    return createNotification({
      userId,
      type: "support",
      title:
        "Support ticket updated",
      message:
        message ||
        `Your support ticket ${ticket?.ticketNumber || ""} has been updated.`,
      priority: "normal",
      metadata: {
        ticketId:
          ticket?._id,
        ticketNumber:
          ticket?.ticketNumber,
      },
    });
  };

/*
|--------------------------------------------------------------------------
| AI Notifications
|--------------------------------------------------------------------------
*/

const notifyAIRecommendation =
  async ({
    userId,
    title,
    message,
    metadata = {},
  } = {}) => {
    return createNotification({
      userId,
      type: "ai",
      title:
        title ||
        "CraveCraft AI recommendation",
      message:
        message ||
        "CraveCraft AI found something you may like.",
      priority: "low",
      metadata,
    });
  };

/*
|--------------------------------------------------------------------------
| Get User Notifications
|--------------------------------------------------------------------------
*/

const getUserNotifications = async ({
  userId,
  page = 1,
  limit = 20,
  unreadOnly = false,
} = {}) => {
  validateObjectId(
    userId,
    "user ID"
  );

  const currentPage = Math.max(
    1,
    Number(page) || 1
  );

  const pageSize = Math.min(
    100,
    Math.max(
      1,
      Number(limit) || 20
    )
  );

  const filter = {
    user: userId,
  };

  if (unreadOnly) {
    filter.read = false;
  }

  const skip =
    (currentPage - 1) *
    pageSize;

  const [
    notifications,
    total,
    unreadCount,
  ] = await Promise.all([
    Notification.find(filter)
      .sort({
        createdAt: -1,
      })
      .skip(skip)
      .limit(pageSize),

    Notification.countDocuments(
      filter
    ),

    Notification.countDocuments({
      user: userId,
      read: false,
    }),
  ]);

  return {
    notifications,
    unreadCount,
    pagination: {
      page:
        currentPage,
      limit:
        pageSize,
      total,
      totalPages:
        Math.ceil(
          total / pageSize
        ),
      hasNextPage:
        currentPage *
          pageSize <
        total,
    },
  };
};

/*
|--------------------------------------------------------------------------
| Get Notification
|--------------------------------------------------------------------------
*/

const getNotification = async ({
  userId,
  notificationId,
} = {}) => {
  validateObjectId(
    userId,
    "user ID"
  );

  validateObjectId(
    notificationId,
    "notification ID"
  );

  const notification =
    await Notification.findOne({
      _id: notificationId,
      user: userId,
    });

  if (!notification) {
    throw new Error(
      "Notification not found."
    );
  }

  return notification;
};

/*
|--------------------------------------------------------------------------
| Mark As Read
|--------------------------------------------------------------------------
*/

const markAsRead = async ({
  userId,
  notificationId,
} = {}) => {
  const notification =
    await getNotification({
      userId,
      notificationId,
    });

  if (
    typeof notification.markAsRead ===
    "function"
  ) {
    notification.markAsRead();
  } else {
    notification.read =
      true;

    notification.readAt =
      new Date();
  }

  await notification.save();

  return notification;
};

/*
|--------------------------------------------------------------------------
| Mark As Unread
|--------------------------------------------------------------------------
*/

const markAsUnread = async ({
  userId,
  notificationId,
} = {}) => {
  const notification =
    await getNotification({
      userId,
      notificationId,
    });

  if (
    typeof notification.markAsUnread ===
    "function"
  ) {
    notification.markAsUnread();
  } else {
    notification.read =
      false;

    notification.readAt =
      null;
  }

  await notification.save();

  return notification;
};

/*
|--------------------------------------------------------------------------
| Mark All As Read
|--------------------------------------------------------------------------
*/

const markAllAsRead = async (
  userId
) => {
  validateObjectId(
    userId,
    "user ID"
  );

  const result =
    await Notification.updateMany(
      {
        user: userId,
        read: false,
      },
      {
        $set: {
          read: true,
          readAt:
            new Date(),
        },
      }
    );

  return {
    modifiedCount:
      result.modifiedCount || 0,
  };
};

/*
|--------------------------------------------------------------------------
| Delete Notification
|--------------------------------------------------------------------------
*/

const deleteNotification = async ({
  userId,
  notificationId,
} = {}) => {
  const notification =
    await getNotification({
      userId,
      notificationId,
    });

  if (
    "isDeleted" in
    notification
  ) {
    notification.isDeleted =
      true;

    await notification.save();

    return notification;
  }

  await Notification.deleteOne({
    _id: notificationId,
    user: userId,
  });

  return {
    deleted: true,
  };
};

/*
|--------------------------------------------------------------------------
| Unread Count
|--------------------------------------------------------------------------
*/

const getUnreadCount = async (
  userId
) => {
  validateObjectId(
    userId,
    "user ID"
  );

  return Notification.countDocuments({
    user: userId,
    read: false,
  });
};

/*
|--------------------------------------------------------------------------
| Cleanup Expired Notifications
|--------------------------------------------------------------------------
*/

const cleanupExpiredNotifications =
  async () => {
    const now =
      new Date();

    const result =
      await Notification.deleteMany(
        {
          expiresAt: {
            $ne: null,
            $lte: now,
          },
        }
      );

    return {
      deletedCount:
        result.deletedCount || 0,
    };
  };

module.exports = {
  createNotification,
  createNotifications,
  notifyOrderCreated,
  notifyOrderStatus,
  notifyPaymentSuccess,
  notifyPaymentFailed,
  notifyDeliveryAssigned,
  notifyDeliveryCompleted,
  notifyCouponAvailable,
  notifyOfferAvailable,
  notifySupportUpdate,
  notifyAIRecommendation,
  getUserNotifications,
  getNotification,
  markAsRead,
  markAsUnread,
  markAllAsRead,
  deleteNotification,
  getUnreadCount,
  cleanupExpiredNotifications,
};