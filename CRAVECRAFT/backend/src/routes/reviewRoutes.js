const express = require("express");

const {
  getReviews,
  getReviewById,
  getRestaurantReviews,
  getFoodReviews,
  createReview,
  updateReview,
  deleteReview,
  markReviewHelpful,
  respondToReview,
  getMyReviews,
  getRestaurantReviewStats,
  moderateReview,
} = require("../controllers/reviewController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");
const { restaurantOnly } = require("../middleware/restaurantMiddleware");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Public Review Routes
|--------------------------------------------------------------------------
*/

// Get reviews with filters
router.get(
  "/",
  getReviews
);

// Get restaurant reviews
router.get(
  "/restaurant/:restaurantId",
  getRestaurantReviews
);

// Get restaurant review statistics
router.get(
  "/restaurant/:restaurantId/stats",
  getRestaurantReviewStats
);

// Get food reviews
router.get(
  "/food/:foodId",
  getFoodReviews
);

/*
|--------------------------------------------------------------------------
| Customer Review Routes
|--------------------------------------------------------------------------
*/

// Get logged-in user's reviews
router.get(
  "/my/reviews",
  protect,
  getMyReviews
);

// Create a review
router.post(
  "/",
  protect,
  createReview
);

// Get a specific review
router.get(
  "/:id",
  getReviewById
);

// Update own review
router.patch(
  "/:id",
  protect,
  updateReview
);

// Delete own review
router.delete(
  "/:id",
  protect,
  deleteReview
);

// Mark review as helpful
router.post(
  "/:id/helpful",
  protect,
  markReviewHelpful
);

/*
|--------------------------------------------------------------------------
| Restaurant Owner Routes
|--------------------------------------------------------------------------
*/

// Respond to a customer review
router.post(
  "/:id/respond",
  protect,
  restaurantOnly,
  respondToReview
);

/*
|--------------------------------------------------------------------------
| Admin Routes
|--------------------------------------------------------------------------
*/

// Moderate a review
router.patch(
  "/admin/:id/moderate",
  protect,
  adminOnly,
  moderateReview
);

module.exports = router;