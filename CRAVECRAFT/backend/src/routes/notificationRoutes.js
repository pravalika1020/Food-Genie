const express = require("express");

const {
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
} = require("../controllers/notificationController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Customer Notification Routes
|--------------------------------------------------------------------------
*/

// Get notifications
router.get(
  "/",
  protect,
  getNotifications
);

// Get unread notification count
router.get(
  "/unread-count",
  protect,
  getUnreadCount
);

// Get notification by ID
router.get(
  "/:id",
  protect,
  getNotificationById
);

// Mark notification as read
router.patch(
  "/:id/read",
  protect,
  markAsRead
);

// Mark notification as unread
router.patch(
  "/:id/unread",
  protect,
  markAsUnread
);

// Mark all notifications as read
router.patch(
  "/read-all",
  protect,
  markAllAsRead
);

// Delete notification
router.delete(
  "/:id",
  protect,
  deleteNotification
);

// Clear all notifications
router.delete(
  "/clear",
  protect,
  clearNotifications
);

/*
|--------------------------------------------------------------------------
| Internal/Admin Notification Routes
|--------------------------------------------------------------------------
*/

// Create notification
router.post(
  "/admin/create",
  protect,
  adminOnly,
  createNotification
);

// Remove expired notifications
router.post(
  "/admin/cleanup",
  protect,
  adminOnly,
  cleanupExpiredNotifications
);

module.exports = router;