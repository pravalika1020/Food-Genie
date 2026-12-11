const express = require("express");

const {
  getPayments,
  getPaymentById,
  getPaymentByOrder,
  createPaymentOrder,
  verifyPayment,
  createCODPayment,
  refundPayment,
  handleWebhook,
} = require("../controllers/paymentController");

const {
  protect,
} = require("../middleware/authMiddleware");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Razorpay Webhook
|--------------------------------------------------------------------------
| Keep this route before JSON parsing if your app uses the raw
| request body for Razorpay signature verification.
|
| The final app.js integration should use express.raw() for
| this specific endpoint.
*/
router.post(
  "/webhook",
  handleWebhook
);

/*
|--------------------------------------------------------------------------
| Customer Payment Routes
|--------------------------------------------------------------------------
*/

// Get authenticated user's payments
router.get(
  "/",
  protect,
  getPayments
);

// Get payment by payment ID
router.get(
  "/:id",
  protect,
  getPaymentById
);

// Get payment for a specific order
router.get(
  "/order/:orderId",
  protect,
  getPaymentByOrder
);

// Create Razorpay payment order
router.post(
  "/create-order",
  protect,
  createPaymentOrder
);

// Verify Razorpay payment
router.post(
  "/verify",
  protect,
  verifyPayment
);

// Select Cash on Delivery
router.post(
  "/cod",
  protect,
  createCODPayment
);

// Request payment refund
router.post(
  "/:id/refund",
  protect,
  refundPayment
);

module.exports = router;