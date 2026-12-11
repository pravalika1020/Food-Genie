const express = require("express");

const {
  addFavorite,
  removeFavorite,
  toggleFavorite,
  getFavorites,
  getFavoriteRestaurants,
  getFavoriteFoods,
  checkFavorite,
  updateFavorite,
  deleteFavorite,
  clearFavorites,
} = require("../controllers/favoriteController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Favorite Routes
|--------------------------------------------------------------------------
*/

// Get all favorites
router.get(
  "/",
  protect,
  getFavorites
);

// Get favorite restaurants
router.get(
  "/restaurants",
  protect,
  getFavoriteRestaurants
);

// Get favorite foods
router.get(
  "/foods",
  protect,
  getFavoriteFoods
);

// Check whether an item is favorited
router.get(
  "/check",
  protect,
  checkFavorite
);

// Add favorite
router.post(
  "/",
  protect,
  addFavorite
);

// Toggle favorite
router.post(
  "/toggle",
  protect,
  toggleFavorite
);

// Remove favorite
router.delete(
  "/",
  protect,
  removeFavorite
);

// Update favorite note
router.patch(
  "/:id",
  protect,
  updateFavorite
);

// Delete a favorite by ID
router.delete(
  "/:id",
  protect,
  deleteFavorite
);

// Clear all favorites
router.delete(
  "/clear",
  protect,
  clearFavorites
);

module.exports = router;