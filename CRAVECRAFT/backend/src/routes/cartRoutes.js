const express = require("express");

const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  applyCoupon,
  removeCoupon,
  setDeliveryAddress,
  setTip,
  recalculateCartPricing,
} = require("../controllers/cartController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Cart Routes
|--------------------------------------------------------------------------
*/

// Get current user's cart
router.get(
  "/",
  protect,
  getCart
);

// Add food item to cart
router.post(
  "/items",
  protect,
  addToCart
);

// Update cart item quantity/customization
router.patch(
  "/items/:foodId",
  protect,
  updateCartItem
);

// Remove food item from cart
router.delete(
  "/items/:foodId",
  protect,
  removeCartItem
);

// Clear entire cart
router.delete(
  "/",
  protect,
  clearCart
);

/*
|--------------------------------------------------------------------------
| Coupon
|--------------------------------------------------------------------------
*/

// Apply coupon
router.post(
  "/coupon",
  protect,
  applyCoupon
);

// Remove applied coupon
router.delete(
  "/coupon",
  protect,
  removeCoupon
);

/*
|--------------------------------------------------------------------------
| Delivery Address
|--------------------------------------------------------------------------
*/

// Set delivery address
router.patch(
  "/address",
  protect,
  setDeliveryAddress
);

/*
|--------------------------------------------------------------------------
| Tip
|--------------------------------------------------------------------------
*/

// Set delivery partner tip
router.patch(
  "/tip",
  protect,
  setTip
);

/*
|--------------------------------------------------------------------------
| Pricing
|--------------------------------------------------------------------------
*/

// Recalculate cart pricing
router.post(
  "/recalculate",
  protect,
  recalculateCartPricing
);

module.exports = router;