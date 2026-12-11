const mongoose = require("mongoose");

const Notification = require("../models/Notification");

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

const getSafeNotification = (notification) => {
  if (!notification) return null;

  return typeof notification.toSafeObject === "function"
    ? notification.toSafeObject()
    : notification;
};

/**
 * GET /api/notifications
 * Get notifications for the authenticated user.
 */
const getNotifications = async (req, res, next) => {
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
    };

    if (req.query.read !== undefined) {
      if (
        req.query.read !== "true" &&
        req.query.read !== "false"
      ) {
        return res.status(400).json({
          success: false,
          message: "read must be true or false.",
        });
      }

      filter.read = req.query.read === "true";
    }

    if (req.query.type) {
      filter.type = String(req.query.type).trim();
    }

    if (req.query.priority) {
      filter.priority = String(
        req.query.priority
      ).trim();
    }

    const now = new Date();

    filter.$or = [
      {
        expiresAt: null,
      },
      {
        expiresAt: {
          $exists: false,
        },
      },
      {
        expiresAt: {
          $gt: now,
        },
      },
    ];

    const [notifications, total, unreadCount] =
      await Promise.all([
        Notification.find(filter)
          .sort({
            createdAt: -1,
          })
          .skip(skip)
          .limit(limit),

        Notification.countDocuments(filter),

        Notification.countDocuments({
          user: userId,
          read: false,
          $or: [
            { expiresAt: null },
            { expiresAt: { $exists: false } },
            { expiresAt: { $gt: now } },
          ],
        }),
      ]);

    return res.status(200).json({
      success: true,
      data: notifications.map(
        getSafeNotification
      ),
      unreadCount,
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
 * GET /api/notifications/:id
 * Get one notification belonging to the current user.
 */
const getNotificationById = async (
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
        message: "Invalid notification ID.",
      });
    }

    const notification =
      await Notification.findOne({
        _id: req.params.id,
        user: userId,
      });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: getSafeNotification(notification),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/notifications/:id/read
 * Mark one notification as read.
 */
const markAsRead = async (req, res, next) => {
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
        message: "Invalid notification ID.",
      });
    }

    const notification =
      await Notification.findOne({
        _id: req.params.id,
        user: userId,
      });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    if (
      typeof notification.markAsRead ===
      "function"
    ) {
      notification.markAsRead();
    } else {
      notification.read = true;
      notification.readAt = new Date();
    }

    await notification.save();

    return res.status(200).json({
      success: true,
      message: "Notification marked as read.",
      data: getSafeNotification(notification),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/notifications/:id/unread
 * Mark one notification as unread.
 */
const markAsUnread = async (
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
        message: "Invalid notification ID.",
      });
    }

    const notification =
      await Notification.findOne({
        _id: req.params.id,
        user: userId,
      });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    if (
      typeof notification.markAsUnread ===
      "function"
    ) {
      notification.markAsUnread();
    } else {
      notification.read = false;
      notification.readAt = null;
    }

    await notification.save();

    return res.status(200).json({
      success: true,
      message: "Notification marked as unread.",
      data: getSafeNotification(notification),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/notifications/read-all
 * Mark all notifications as read.
 */
const markAllAsRead = async (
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

    const result =
      await Notification.updateMany(
        {
          user: userId,
          read: false,
        },
        {
          $set: {
            read: true,
            readAt: new Date(),
          },
        }
      );

    return res.status(200).json({
      success: true,
      message:
        "All notifications marked as read.",
      modifiedCount:
        result.modifiedCount || 0,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/notifications/:id
 * Soft-delete a notification.
 */
const deleteNotification = async (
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
        message: "Invalid notification ID.",
      });
    }

    const notification =
      await Notification.findOne({
        _id: req.params.id,
        user: userId,
      });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    if (
      notification.isDeleted !== undefined
    ) {
      notification.isDeleted = true;
      notification.deletedAt = new Date();
    } else {
      notification.expiresAt = new Date();
    }

    await notification.save();

    return res.status(200).json({
      success: true,
      message:
        "Notification removed successfully.",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/notifications
 * Remove all notifications for the current user.
 */
const clearNotifications = async (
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

    const now = new Date();

    const result =
      await Notification.updateMany(
        {
          user: userId,
          $or: [
            { expiresAt: null },
            { expiresAt: { $exists: false } },
            { expiresAt: { $gt: now } },
          ],
        },
        {
          $set: {
            expiresAt: now,
          },
        }
      );

    return res.status(200).json({
      success: true,
      message:
        "All notifications cleared successfully.",
      modifiedCount:
        result.modifiedCount || 0,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/notifications/unread-count
 * Get unread notification count.
 */
const getUnreadCount = async (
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

    const now = new Date();

    const count =
      await Notification.countDocuments({
        user: userId,
        read: false,
        $or: [
          { expiresAt: null },
          { expiresAt: { $exists: false } },
          { expiresAt: { $gt: now } },
        ],
      });

    return res.status(200).json({
      success: true,
      unreadCount: count,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/notifications
 * Create a notification.
 *
 * This should normally be restricted to trusted
 * backend/admin/service callers, not customers.
 */
const createNotification = async (
  req,
  res,
  next
) => {
  try {
    const {
      user,
      type,
      title,
      message,
      priority,
      relatedOrder,
      relatedRestaurant,
      relatedFood,
      action,
      metadata,
      expiresAt,
      source,
    } = req.body;

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User ID is required.",
      });
    }

    if (!isValidObjectId(user)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message:
          "Notification title and message are required.",
      });
    }

    const notification =
      await Notification.create({
        user,
        type,
        title: String(title).trim(),
        message: String(message).trim(),
        priority,
        relatedOrder,
        relatedRestaurant,
        relatedFood,
        action,
        metadata,
        expiresAt,
        source,
      });

    return res.status(201).json({
      success: true,
      message: "Notification created successfully.",
      data: getSafeNotification(notification),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/notifications/cleanup
 * Remove expired notifications.
 *
 * This should normally be an admin/internal job.
 */
const cleanupExpiredNotifications = async (
  req,
  res,
  next
) => {
  try {
    const now = new Date();

    const result =
      await Notification.deleteMany({
        expiresAt: {
          $ne: null,
          $lte: now,
        },
      });

    return res.status(200).json({
      success: true,
      message:
        "Expired notifications cleaned up successfully.",
      deletedCount:
        result.deletedCount || 0,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotifications,
  getNotificationById,
  markAsRead,
  markAsUnread,
  markAllAsRead,
  deleteNotification,
  clearNotifications,
  getUnreadCount,
  createNotification,
  cleanupExpiredNotifications,
};