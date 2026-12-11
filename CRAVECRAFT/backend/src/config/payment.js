const Razorpay = require("razorpay");
const environment = require("./environment");

/*
|--------------------------------------------------------------------------
| CraveCraft Payment Configuration
|--------------------------------------------------------------------------
*/

const paymentConfig = {
  provider: "razorpay",

  currency: "INR",

  keyId: environment.razorpayKeyId || null,

  keySecret: environment.razorpayKeySecret || null,

  enabled: Boolean(
    environment.razorpayKeyId &&
      environment.razorpayKeySecret
  ),

  /*
  |--------------------------------------------------------------------------
  | Order Configuration
  |--------------------------------------------------------------------------
  */

  capturePaymentsAutomatically: true,

  /*
  |--------------------------------------------------------------------------
  | Payment Limits
  |--------------------------------------------------------------------------
  */

  minimumOrderAmount: 1,

  maximumOrderAmount: 500000,

  /*
  |--------------------------------------------------------------------------
  | Supported Payment Methods
  |--------------------------------------------------------------------------
  */

  methods: {
    upi: true,
    card: true,
    netbanking: true,
    wallet: true,
  },
};

/*
|--------------------------------------------------------------------------
| Razorpay Client
|--------------------------------------------------------------------------
*/

let razorpay = null;

if (paymentConfig.enabled) {
  razorpay = new Razorpay({
    key_id: paymentConfig.keyId,
    key_secret: paymentConfig.keySecret,
  });

  console.log("Razorpay payment gateway initialized.");
} else {
  console.warn(
    "Razorpay is disabled because payment credentials are not configured."
  );
}

/*
|--------------------------------------------------------------------------
| Payment Configuration Validation
|--------------------------------------------------------------------------
*/

const validatePaymentConfig = () => {
  if (!paymentConfig.enabled) {
    return;
  }

  if (!paymentConfig.keyId) {
    throw new Error(
      "RAZORPAY_KEY_ID is required when Razorpay is enabled."
    );
  }

  if (!paymentConfig.keySecret) {
    throw new Error(
      "RAZORPAY_KEY_SECRET is required when Razorpay is enabled."
    );
  }

  if (paymentConfig.minimumOrderAmount <= 0) {
    throw new Error(
      "Minimum order amount must be greater than zero."
    );
  }

  if (
    paymentConfig.maximumOrderAmount <
    paymentConfig.minimumOrderAmount
  ) {
    throw new Error(
      "Maximum order amount cannot be less than minimum order amount."
    );
  }
};

validatePaymentConfig();

/*
|--------------------------------------------------------------------------
| Create Razorpay Order
|--------------------------------------------------------------------------
*/

const createPaymentOrder = async ({
  amount,
  receipt,
  notes = {},
}) => {
  if (!paymentConfig.enabled || !razorpay) {
    throw new Error(
      "Payment gateway is not configured."
    );
  }

  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount)
  ) {
    throw new Error(
      "Payment amount must be a valid number."
    );
  }

  if (
    amount < paymentConfig.minimumOrderAmount ||
    amount > paymentConfig.maximumOrderAmount
  ) {
    throw new Error(
      `Payment amount must be between ₹${paymentConfig.minimumOrderAmount} and ₹${paymentConfig.maximumOrderAmount}.`
    );
  }

  const amountInPaise = Math.round(amount * 100);

  return razorpay.orders.create({
    amount: amountInPaise,
    currency: paymentConfig.currency,
    receipt,
    notes,
  });
};

module.exports = {
  paymentConfig,
  razorpay,
  createPaymentOrder,
};