const express = require("express");

const {
  getFoods,
  getFoodById,
  getRestaurantFoods,
  createFood,
  updateFood,
  deleteFood,
  updateAvailability,
  updateFeatured,
  updatePricing,
  searchFoods,
  getFeaturedFoods,
  incrementOrderCount,
} = require("../controllers/foodController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");
const { restaurantOnly } = require("../middleware/restaurantMiddleware");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Public Food Routes
|--------------------------------------------------------------------------
*/

// Get foods with filters
router.get("/", getFoods);

// Search foods
router.get("/search", searchFoods);

// Get featured foods
router.get("/featured", getFeaturedFoods);

// Get food by ID
router.get("/:id", getFoodById);

// Get foods belonging to a restaurant
router.get("/restaurant/:restaurantId", getRestaurantFoods);

/*
|--------------------------------------------------------------------------
| Restaurant Owner Routes
|--------------------------------------------------------------------------
*/

// Create food item
router.post(
  "/",
  protect,
  restaurantOnly,
  createFood
);

// Update food item
router.patch(
  "/:id",
  protect,
  restaurantOnly,
  updateFood
);

// Delete food item
router.delete(
  "/:id",
  protect,
  restaurantOnly,
  deleteFood
);

// Update food availability
router.patch(
  "/:id/availability",
  protect,
  restaurantOnly,
  updateAvailability
);

// Update featured status
router.patch(
  "/:id/featured",
  protect,
  restaurantOnly,
  updateFeatured
);

// Update food pricing
router.patch(
  "/:id/pricing",
  protect,
  restaurantOnly,
  updatePricing
);

/*
|--------------------------------------------------------------------------
| Internal/Admin Food Operations
|--------------------------------------------------------------------------
*/

// Increment food order count
router.post(
  "/:id/order-count",
  protect,
  adminOnly,
  incrementOrderCount
);

module.exports = router;