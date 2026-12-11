const express = require("express");

const {
  getCurrentUser,
  updateProfile,
  updatePhone,
  updateNotificationPreferences,
  updateDietaryPreferences,
  addFavoriteFood,
  removeFavoriteFood,
  deactivateAccount,
} = require("../controllers/userController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| User Profile
|--------------------------------------------------------------------------
*/

// Get current logged-in user
router.get(
  "/me",
  protect,
  getCurrentUser
);

// Update profile
router.patch(
  "/me",
  protect,
  updateProfile
);

// Update phone number
router.patch(
  "/me/phone",
  protect,
  updatePhone
);

/*
|--------------------------------------------------------------------------
| User Preferences
|--------------------------------------------------------------------------
*/

// Update notification preferences
router.patch(
  "/me/notifications",
  protect,
  updateNotificationPreferences
);

// Update dietary preferences
router.patch(
  "/me/dietary-preferences",
  protect,
  updateDietaryPreferences
);

/*
|--------------------------------------------------------------------------
| Favorite Foods
|--------------------------------------------------------------------------
*/

// Add food to favorites
router.post(
  "/me/favorites/foods/:foodId",
  protect,
  addFavoriteFood
);

// Remove food from favorites
router.delete(
  "/me/favorites/foods/:foodId",
  protect,
  removeFavoriteFood
);

/*
|--------------------------------------------------------------------------
| Account
|--------------------------------------------------------------------------
*/

// Deactivate account
router.patch(
  "/me/deactivate",
  protect,
  deactivateAccount
);

module.exports = router;