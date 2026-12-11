const express = require("express");

const {
  getOffers,
  getOfferById,
  getOfferByCode,
  validateOffer,
  createOffer,
  updateOffer,
  deleteOffer,
  updateOfferStatus,
  updateFeaturedStatus,
  getAdminOffers,
  getOfferStats,
} = require("../controllers/offerController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Customer Offer Routes
|--------------------------------------------------------------------------
*/

// Get active offers
router.get(
  "/",
  protect,
  getOffers
);

// Get offer by ID
router.get(
  "/:id",
  protect,
  getOfferById
);

// Get offer by code
router.get(
  "/code/:code",
  protect,
  getOfferByCode
);

// Validate offer
router.post(
  "/validate",
  protect,
  validateOffer
);

/*
|--------------------------------------------------------------------------
| Admin Offer Routes
|--------------------------------------------------------------------------
*/

// Get all offers
router.get(
  "/admin/all",
  protect,
  adminOnly,
  getAdminOffers
);

// Offer statistics
router.get(
  "/admin/stats",
  protect,
  adminOnly,
  getOfferStats
);

// Create offer
router.post(
  "/admin",
  protect,
  adminOnly,
  createOffer
);

// Update offer
router.patch(
  "/admin/:id",
  protect,
  adminOnly,
  updateOffer
);

// Delete offer
router.delete(
  "/admin/:id",
  protect,
  adminOnly,
  deleteOffer
);

// Activate/deactivate offer
router.patch(
  "/admin/:id/status",
  protect,
  adminOnly,
  updateOfferStatus
);

// Update featured status
router.patch(
  "/admin/:id/featured",
  protect,
  adminOnly,
  updateFeaturedStatus
);

module.exports = router;