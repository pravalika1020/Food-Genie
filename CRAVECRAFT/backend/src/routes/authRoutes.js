const express = require("express");

const {
  register,
  login,
  refreshToken,
  logout,
  getProfile,
  forgotPassword,
  resetPassword,
  changePassword,
  updateProfile,
  verifyAccessToken,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Public Authentication Routes
|--------------------------------------------------------------------------
*/

// Register a new customer
router.post(
  "/register",
  register
);

// Login
router.post(
  "/login",
  login
);

// Refresh access token
router.post(
  "/refresh-token",
  refreshToken
);

// Forgot password
router.post(
  "/forgot-password",
  forgotPassword
);

// Reset password
router.post(
  "/reset-password",
  resetPassword
);

/*
|--------------------------------------------------------------------------
| Protected Authentication Routes
|--------------------------------------------------------------------------
*/

// Logout
router.post(
  "/logout",
  protect,
  logout
);

// Get current authenticated profile
router.get(
  "/profile",
  protect,
  getProfile
);

// Change password
router.patch(
  "/change-password",
  protect,
  changePassword
);

// Update profile through authentication controller
router.patch(
  "/profile",
  protect,
  updateProfile
);

// Verify current access token
router.get(
  "/verify",
  protect,
  verifyAccessToken
);

module.exports = router;