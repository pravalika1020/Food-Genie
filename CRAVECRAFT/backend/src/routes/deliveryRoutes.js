const express = require("express");

const {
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
} = require("../controllers/deliveryController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");
const { deliveryOnly } = require("../middleware/deliveryMiddleware");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Delivery Partner Routes
|--------------------------------------------------------------------------
*/

// Get delivery partner profile
router.get(
  "/profile",
  protect,
  deliveryOnly,
  getProfile
);

// Update delivery partner profile
router.patch(
  "/profile",
  protect,
  deliveryOnly,
  updateProfile
);

// Go online/offline and update availability
router.patch(
  "/availability",
  protect,
  deliveryOnly,
  updateAvailability
);

// Update live delivery partner location
router.patch(
  "/location",
  protect,
  deliveryOnly,
  updateLocation
);

// Get currently assigned order
router.get(
  "/current-order",
  protect,
  deliveryOnly,
  getCurrentOrder
);

// Get available orders for pickup
router.get(
  "/available-orders",
  protect,
  deliveryOnly,
  getAvailableOrders
);

// Accept an available order
router.post(
  "/orders/:orderId/accept",
  protect,
  deliveryOnly,
  acceptOrder
);

// Mark order as picked up
router.patch(
  "/orders/:orderId/pickup",
  protect,
  deliveryOnly,
  pickupOrder
);

// Start delivery
router.patch(
  "/orders/:orderId/start",
  protect,
  deliveryOnly,
  startDelivery
);

// Mark order as delivered
router.patch(
  "/orders/:orderId/deliver",
  protect,
  deliveryOnly,
  deliverOrder
);

// Mark delivery as failed
router.patch(
  "/orders/:orderId/failed",
  protect,
  deliveryOnly,
  markDeliveryFailed
);

// Delivery history
router.get(
  "/history",
  protect,
  deliveryOnly,
  getDeliveryHistory
);

// Delivery earnings
router.get(
  "/earnings",
  protect,
  deliveryOnly,
  getEarnings
);

/*
|--------------------------------------------------------------------------
| Admin Delivery Partner Routes
|--------------------------------------------------------------------------
*/

// Get all delivery partners
router.get(
  "/admin/partners",
  protect,
  adminOnly,
  getDeliveryPartners
);

// Update delivery partner status
router.patch(
  "/admin/partners/:id/status",
  protect,
  adminOnly,
  updatePartnerStatus
);

// Create delivery partner
router.post(
  "/admin/partners",
  protect,
  adminOnly,
  createDeliveryPartner
);

module.exports = router;