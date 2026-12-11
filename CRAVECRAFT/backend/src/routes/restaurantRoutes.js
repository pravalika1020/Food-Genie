const express = require("express");

const {
  getRestaurants,
  getRestaurantById,
  getRestaurantBySlug,
  getRestaurantMenu,
  getRestaurantFoods,
  getRestaurantCategories,
  getNearbyRestaurants,
  getRestaurantAvailability,
  createRestaurant,
  updateRestaurant,
  updateRestaurantStatus,
  updateRestaurantApproval,
  getOwnerProfile,
  getOwnerRestaurant,
  getAdminRestaurants,
  getRestaurantStats,
} = require("../controllers/restaurantController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");
const { restaurantOnly } = require("../middleware/restaurantMiddleware");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Public Restaurant Routes
|--------------------------------------------------------------------------
*/

// Get restaurants with filters and pagination
router.get("/", getRestaurants);

// Get nearby restaurants
router.get("/nearby", getNearbyRestaurants);

// Get restaurant by slug
router.get("/slug/:slug", getRestaurantBySlug);

// Get restaurant by ID
router.get("/:id", getRestaurantById);

// Get restaurant menu
router.get("/:id/menu", getRestaurantMenu);

// Get restaurant foods
router.get("/:id/foods", getRestaurantFoods);

// Get restaurant categories
router.get("/:id/categories", getRestaurantCategories);

// Get restaurant availability
router.get("/:id/availability", getRestaurantAvailability);

/*
|--------------------------------------------------------------------------
| Restaurant Owner Routes
|--------------------------------------------------------------------------
*/

// Get logged-in restaurant owner profile
router.get(
  "/owner/profile",
  protect,
  restaurantOnly,
  getOwnerProfile
);

// Get restaurant owned by logged-in owner
router.get(
  "/owner/restaurant",
  protect,
  restaurantOnly,
  getOwnerRestaurant
);

// Create restaurant
router.post(
  "/",
  protect,
  restaurantOnly,
  createRestaurant
);

// Update restaurant
router.patch(
  "/:id",
  protect,
  restaurantOnly,
  updateRestaurant
);

// Update restaurant open/active status
router.patch(
  "/:id/status",
  protect,
  restaurantOnly,
  updateRestaurantStatus
);

/*
|--------------------------------------------------------------------------
| Admin Routes
|--------------------------------------------------------------------------
*/

// Get all restaurants for admin
router.get(
  "/admin/all",
  protect,
  adminOnly,
  getAdminRestaurants
);

// Approve/reject restaurant
router.patch(
  "/admin/:id/approval",
  protect,
  adminOnly,
  updateRestaurantApproval
);

// Restaurant statistics
router.get(
  "/admin/:id/stats",
  protect,
  adminOnly,
  getRestaurantStats
);

module.exports = router;