const express = require("express");

const {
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
} = require("../controllers/adminController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Admin Authentication
|--------------------------------------------------------------------------
|
| Every route in this file requires:
| 1. Valid authentication token
| 2. Admin role
|
*/

router.use(protect);
router.use(adminOnly);

/*
|--------------------------------------------------------------------------
| Dashboard
|--------------------------------------------------------------------------
*/

// Main dashboard statistics
router.get(
  "/dashboard",
  getDashboardStats
);

// Pending actions requiring admin attention
router.get(
  "/pending-actions",
  getPendingActions
);

// Recent platform activity
router.get(
  "/recent-activity",
  getRecentActivity
);

/*
|--------------------------------------------------------------------------
| User Management
|--------------------------------------------------------------------------
*/

// Get users
router.get(
  "/users",
  getUsers
);

// Get user by ID
router.get(
  "/users/:id",
  getUserById
);

// Activate/deactivate user
router.patch(
  "/users/:id/status",
  updateUserStatus
);

/*
|--------------------------------------------------------------------------
| Restaurant Management
|--------------------------------------------------------------------------
*/

// Get restaurants
router.get(
  "/restaurants",
  getRestaurants
);

// Approve/reject restaurant
router.patch(
  "/restaurants/:id/approval",
  updateRestaurantApproval
);

// Activate/deactivate restaurant
router.patch(
  "/restaurants/:id/status",
  updateRestaurantStatus
);

/*
|--------------------------------------------------------------------------
| Order Management
|--------------------------------------------------------------------------
*/

// Get platform orders
router.get(
  "/orders",
  getOrders
);

/*
|--------------------------------------------------------------------------
| Payment Management
|--------------------------------------------------------------------------
*/

// Get platform payments
router.get(
  "/payments",
  getPayments
);

/*
|--------------------------------------------------------------------------
| Delivery Partner Management
|--------------------------------------------------------------------------
*/

// Get delivery partners
router.get(
  "/delivery-partners",
  getDeliveryPartners
);

// Update delivery partner status
router.patch(
  "/delivery-partners/:id/status",
  updateDeliveryPartnerStatus
);

/*
|--------------------------------------------------------------------------
| Revenue & Analytics
|--------------------------------------------------------------------------
*/

// Revenue report
router.get(
  "/revenue",
  getRevenue
);

// Platform analytics
router.get(
  "/analytics",
  getAnalytics
);

/*
|--------------------------------------------------------------------------
| Coupon & Offer Statistics
|--------------------------------------------------------------------------
*/

// Coupon statistics
router.get(
  "/coupons/stats",
  getCouponStats
);

// Offer statistics
router.get(
  "/offers/stats",
  getOfferStats
);

/*
|--------------------------------------------------------------------------
| Global Search
|--------------------------------------------------------------------------
*/

// Search users, restaurants, orders, etc.
router.get(
  "/search",
  globalSearch
);

module.exports = router;