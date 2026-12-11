const mongoose = require("mongoose");

/*
|--------------------------------------------------------------------------
| Payment Schema
|--------------------------------------------------------------------------
|
| Stores payment lifecycle information for CraveCraft orders.
|
| IMPORTANT:
| Never store raw card numbers, CVV, UPI PINs, passwords,
| or other sensitive payment credentials in this collection.
|
| Razorpay/payment-provider references are stored instead.
|
*/

const paymentSchema = new mongoose.Schema(
  {
    /*
    |--------------------------------------------------------------------------
    | Order
    |--------------------------------------------------------------------------
    */

    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: [true, "Order is required"],
      unique: true,
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Customer
    |--------------------------------------------------------------------------
    */

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Customer is required"],
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Payment Provider
    |--------------------------------------------------------------------------
    */

    provider: {
      type: String,
      enum: {
        values: [
          "razorpay",
          "cash",
          "manual",
        ],
        message: "Invalid payment provider",
      },
      required: true,
      default: "razorpay",
    },

    /*
    |--------------------------------------------------------------------------
    | Payment Method
    |--------------------------------------------------------------------------
    */

    method: {
      type: String,
      enum: {
        values: [
          "cod",
          "upi",
          "card",
          "netbanking",
          "wallet",
          "razorpay",
        ],
        message: "Invalid payment method",
      },
      required: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Amount
    |--------------------------------------------------------------------------
    */

    amount: {
      type: Number,
      required: [true, "Payment amount is required"],
      min: [0, "Payment amount cannot be negative"],
    },

    currency: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      enum: {
        values: ["INR"],
        message: "Only INR payments are currently supported",
      },
      default: "INR",
    },

    /*
    |--------------------------------------------------------------------------
    | Payment Status
    |--------------------------------------------------------------------------
    */

    status: {
      type: String,
      enum: {
        values: [
          "created",
          "pending",
          "authorized",
          "paid",
          "failed",
          "cancelled",
          "refunded",
          "partially_refunded",
        ],
        message: "Invalid payment status",
      },
      default: "created",
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Razorpay References
    |--------------------------------------------------------------------------
    |
    | These are provider IDs, not sensitive payment credentials.
    |
    */

    razorpay: {
      orderId: {
        type: String,
        trim: true,
        sparse: true,
        index: true,
        default: null,
      },

      paymentId: {
        type: String,
        trim: true,
        sparse: true,
        index: true,
        default: null,
      },

      signature: {
        type: String,
        trim: true,
        select: false,
        default: null,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Payment Attempts
    |--------------------------------------------------------------------------
    */

    attempts: {
      type: Number,
      default: 0,
      min: 0,
      max: 20,
    },

    /*
    |--------------------------------------------------------------------------
    | Failure Information
    |--------------------------------------------------------------------------
    */

    failure: {
      code: {
        type: String,
        trim: true,
        maxlength: 100,
        default: null,
      },

      reason: {
        type: String,
        trim: true,
        maxlength: 500,
        default: null,
      },

      failedAt: {
        type: Date,
        default: null,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Refund Information
    |--------------------------------------------------------------------------
    */

    refund: {
      amount: {
        type: Number,
        default: 0,
        min: 0,
      },

      refundId: {
        type: String,
        trim: true,
        default: null,
      },

      reason: {
        type: String,
        trim: true,
        maxlength: 500,
        default: null,
      },

      refundedAt: {
        type: Date,
        default: null,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Provider Response
    |--------------------------------------------------------------------------
    |
    | Keep this limited and sanitized.
    | Do not store sensitive payment credentials.
    |
    */

    providerResponse: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | Payment Timestamps
    |--------------------------------------------------------------------------
    */

    paidAt: {
      type: Date,
      default: null,
      index: true,
    },

    authorizedAt: {
      type: Date,
      default: null,
    },

    cancelledAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

/*
|--------------------------------------------------------------------------
| Indexes
|--------------------------------------------------------------------------
*/

paymentSchema.index({
  user: 1,
  createdAt: -1,
});

paymentSchema.index({
  status: 1,
  createdAt: -1,
});

paymentSchema.index({
  provider: 1,
  status: 1,
});

paymentSchema.index({
  "razorpay.orderId": 1,
});

paymentSchema.index({
  "razorpay.paymentId": 1,
});

/*
|--------------------------------------------------------------------------
| Validate Amount
|--------------------------------------------------------------------------
*/

paymentSchema.pre("validate", function (next) {
  if (
    typeof this.amount !== "number" ||
    !Number.isFinite(this.amount)
  ) {
    return next(
      new Error(
        "Payment amount must be a valid number."
      )
    );
  }

  this.amount = Number(
    Math.max(0, this.amount).toFixed(2)
  );

  next();
});

/*
|--------------------------------------------------------------------------
| Validate Refund
|--------------------------------------------------------------------------
*/

paymentSchema.pre("validate", function (next) {
  const refundAmount =
    this.refund?.amount || 0;

  if (refundAmount > this.amount) {
    return next(
      new Error(
        "Refund amount cannot exceed payment amount."
      )
    );
  }

  if (
    refundAmount > 0 &&
    !this.refund.refundedAt
  ) {
    this.refund.refundedAt =
      new Date();
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Validate Payment Status
|--------------------------------------------------------------------------
*/

paymentSchema.pre("validate", function (next) {
  if (
    this.status === "paid" &&
    !this.paidAt
  ) {
    this.paidAt = new Date();
  }

  if (
    this.status === "authorized" &&
    !this.authorizedAt
  ) {
    this.authorizedAt = new Date();
  }

  if (
    this.status === "cancelled" &&
    !this.cancelledAt
  ) {
    this.cancelledAt = new Date();
  }

  if (
    this.status === "failed" &&
    !this.failure?.failedAt
  ) {
    this.failure.failedAt =
      new Date();
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Payment State Helpers
|--------------------------------------------------------------------------
*/

paymentSchema.methods.isSuccessful =
  function () {
    return this.status === "paid";
  };

paymentSchema.methods.isPending =
  function () {
    return [
      "created",
      "pending",
      "authorized",
    ].includes(this.status);
  };

paymentSchema.methods.isFailed =
  function () {
    return [
      "failed",
      "cancelled",
    ].includes(this.status);
  };

paymentSchema.methods.isRefunded =
  function () {
    return [
      "refunded",
      "partially_refunded",
    ].includes(this.status);
  };

/*
|--------------------------------------------------------------------------
| Remaining Refundable Amount
|--------------------------------------------------------------------------
*/

paymentSchema.methods.getRefundableAmount =
  function () {
    const refunded =
      this.refund?.amount || 0;

    return Number(
      Math.max(
        0,
        this.amount - refunded
      ).toFixed(2)
    );
  };

/*
|--------------------------------------------------------------------------
| Safe Object
|--------------------------------------------------------------------------
*/

paymentSchema.methods.toSafeObject =
  function () {
    const payment = this.toObject();

    delete payment.__v;

    if (payment.razorpay) {
      delete payment.razorpay.signature;
    }

    delete payment.providerResponse;

    return payment;
  };

/*
|--------------------------------------------------------------------------
| Model
|--------------------------------------------------------------------------
*/

const Payment = mongoose.model(
  "Payment",
  paymentSchema
);

module.exports = Payment;