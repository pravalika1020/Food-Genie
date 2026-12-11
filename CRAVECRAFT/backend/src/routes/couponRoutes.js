const express = require("express");

const {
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
} = require("../controllers/couponController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Customer Coupon Routes
|--------------------------------------------------------------------------
*/

// Get available coupons
router.get(
  "/",
  protect,
  getCoupons
);

// Get coupon by ID
router.get(
  "/:id",
  protect,
  getCouponById
);

// Get coupon by code
router.get(
  "/code/:code",
  protect,
  getCouponByCode
);

// Validate coupon against current cart
router.post(
  "/validate",
  protect,
  validateCoupon
);

// Apply coupon to current cart
router.post(
  "/apply",
  protect,
  applyCoupon
);

// Remove coupon from current cart
router.delete(
  "/remove",
  protect,
  removeCoupon
);

/*
|--------------------------------------------------------------------------
| Admin Coupon Routes
|--------------------------------------------------------------------------
*/

// Get all coupons
router.get(
  "/admin/all",
  protect,
  adminOnly,
  getAdminCoupons
);

// Coupon statistics
router.get(
  "/admin/stats",
  protect,
  adminOnly,
  getCouponStats
);

// Create coupon
router.post(
  "/admin",
  protect,
  adminOnly,
  createCoupon
);

// Update coupon
router.patch(
  "/admin/:id",
  protect,
  adminOnly,
  updateCoupon
);

// Delete coupon
router.delete(
  "/admin/:id",
  protect,
  adminOnly,
  deleteCoupon
);

// Activate/deactivate coupon
router.patch(
  "/admin/:id/status",
  protect,
  adminOnly,
  updateCouponStatus
);

module.exports = router;