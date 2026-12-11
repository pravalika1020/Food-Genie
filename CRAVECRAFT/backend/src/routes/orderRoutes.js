const express = require("express");

const {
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
} = require("../controllers/orderController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Customer Order Routes
|--------------------------------------------------------------------------
*/

// Get logged-in user's orders
router.get(
  "/",
  protect,
  getOrders
);

// Get order history
router.get(
  "/history",
  protect,
  getOrderHistory
);

// Get order by order number
router.get(
  "/number/:orderNumber",
  protect,
  getOrderByNumber
);

// Get order by ID
router.get(
  "/:id",
  protect,
  getOrderById
);

// Get current order status
router.get(
  "/:id/status",
  protect,
  getOrderStatus
);

// Track active order
router.get(
  "/:id/track",
  protect,
  trackOrder
);

// Create order from cart
router.post(
  "/",
  protect,
  createOrder
);

// Cancel order
router.patch(
  "/:id/cancel",
  protect,
  cancelOrder
);

// Reorder a previous order
router.post(
  "/:id/reorder",
  protect,
  reorder
);

/*
|--------------------------------------------------------------------------
| Admin Order Routes
|--------------------------------------------------------------------------
*/

// Get all orders
router.get(
  "/admin/all",
  protect,
  adminOnly,
  getAdminOrders
);

// Get order statistics
router.get(
  "/admin/stats",
  protect,
  adminOnly,
  getOrderStats
);

// Update order status
router.patch(
  "/admin/:id/status",
  protect,
  adminOnly,
  updateOrderStatus
);

// Assign delivery partner
router.patch(
  "/admin/:id/assign-delivery",
  protect,
  adminOnly,
  assignDeliveryPartner
);

module.exports = router;