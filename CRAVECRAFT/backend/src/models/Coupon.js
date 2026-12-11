const mongoose = require("mongoose");

/*
|--------------------------------------------------------------------------
| Coupon Schema
|--------------------------------------------------------------------------
|
| Stores promotional coupon rules for CraveCraft.
|
| IMPORTANT:
| Coupon validation must always be performed again on the server
| during checkout. The client must never be trusted for discounts.
|
*/

const couponSchema = new mongoose.Schema(
  {
    /*
    |--------------------------------------------------------------------------
    | Coupon Code
    |--------------------------------------------------------------------------
    */

    code: {
      type: String,
      required: [true, "Coupon code is required"],
      unique: true,
      trim: true,
      uppercase: true,
      minlength: [3, "Coupon code must contain at least 3 characters"],
      maxlength: [50, "Coupon code cannot exceed 50 characters"],
      match: [
        /^[A-Z0-9_-]+$/,
        "Coupon code can contain only letters, numbers, underscores, and hyphens",
      ],
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Description
    |--------------------------------------------------------------------------
    */

    title: {
      type: String,
      required: [true, "Coupon title is required"],
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    /*
    |--------------------------------------------------------------------------
    | Discount Type
    |--------------------------------------------------------------------------
    */

    discountType: {
      type: String,
      enum: {
        values: [
          "percentage",
          "flat",
          "free_delivery",
        ],
        message: "Invalid coupon discount type",
      },
      required: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Discount Value
    |--------------------------------------------------------------------------
    |
    | percentage:
    |   20 means 20%
    |
    | flat:
    |   100 means ₹100
    |
    | free_delivery:
    |   value should normally be 0
    |
    */

    discountValue: {
      type: Number,
      required: true,
      min: [0, "Discount value cannot be negative"],
    },

    /*
    |--------------------------------------------------------------------------
    | Maximum Discount
    |--------------------------------------------------------------------------
    |
    | Relevant for percentage coupons.
    |
    | Example:
    |
    | 20% OFF
    | Maximum discount ₹100
    |
    */

    maximumDiscount: {
      type: Number,
      default: null,
      min: [0, "Maximum discount cannot be negative"],
    },

    /*
    |--------------------------------------------------------------------------
    | Minimum Order
    |--------------------------------------------------------------------------
    */

    minimumOrderValue: {
      type: Number,
      default: 0,
      min: [
        0,
        "Minimum order value cannot be negative",
      ],
    },

    /*
    |--------------------------------------------------------------------------
    | Usage Limits
    |--------------------------------------------------------------------------
    */

    usageLimit: {
      type: Number,
      default: null,
      min: [
        1,
        "Usage limit must be at least 1",
      ],
      validate: {
        validator: (value) =>
          value === null ||
          Number.isInteger(value),
        message: "Usage limit must be a whole number",
      },
    },

    usedCount: {
      type: Number,
      default: 0,
      min: [
        0,
        "Used count cannot be negative",
      ],
      validate: {
        validator: Number.isInteger,
        message: "Used count must be a whole number",
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Per User Usage
    |--------------------------------------------------------------------------
    */

    perUserLimit: {
      type: Number,
      default: 1,
      min: [
        1,
        "Per-user limit must be at least 1",
      ],
      validate: {
        validator: Number.isInteger,
        message: "Per-user limit must be a whole number",
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Validity Period
    |--------------------------------------------------------------------------
    */

    startsAt: {
      type: Date,
      required: [true, "Coupon start date is required"],
      index: true,
    },

    expiresAt: {
      type: Date,
      required: [true, "Coupon expiry date is required"],
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Scope
    |--------------------------------------------------------------------------
    |
    | global:
    |   Works across CraveCraft.
    |
    | restaurant:
    |   Works only for selected restaurants.
    |
    */

    scope: {
      type: String,
      enum: {
        values: [
          "global",
          "restaurant",
        ],
        message: "Invalid coupon scope",
      },
      default: "global",
      index: true,
    },

    restaurants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Restaurant",
      },
    ],

    /*
    |--------------------------------------------------------------------------
    | Food / Category Restrictions
    |--------------------------------------------------------------------------
    */

    applicableCategories: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
      },
    ],

    applicableFoods: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Food",
      },
    ],

    /*
    |--------------------------------------------------------------------------
    | Customer Restrictions
    |--------------------------------------------------------------------------
    */

    customerEligibility: {
      type: String,
      enum: {
        values: [
          "all",
          "new_users",
          "existing_users",
        ],
        message: "Invalid customer eligibility",
      },
      default: "all",
    },

    /*
    |--------------------------------------------------------------------------
    | Payment Restrictions
    |--------------------------------------------------------------------------
    */

    paymentMethods: [
      {
        type: String,
        enum: [
          "cod",
          "upi",
          "card",
          "netbanking",
          "wallet",
          "razorpay",
        ],
      },
    ],

    /*
    |--------------------------------------------------------------------------
    | Stacking
    |--------------------------------------------------------------------------
    |
    | Whether another coupon can be applied together with this coupon.
    |
    */

    allowStacking: {
      type: Boolean,
      default: false,
    },

    /*
    |--------------------------------------------------------------------------
    | Status
    |--------------------------------------------------------------------------
    */

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Marketing Information
    |--------------------------------------------------------------------------
    */

    badgeText: {
      type: String,
      trim: true,
      maxlength: 50,
      default: null,
    },

    termsAndConditions: [
      {
        type: String,
        trim: true,
        maxlength: 300,
      },
    ],

    /*
    |--------------------------------------------------------------------------
    | Audit
    |--------------------------------------------------------------------------
    */

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Coupon creator is required"],
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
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

couponSchema.index({
  code: 1,
  isActive: 1,
});

couponSchema.index({
  startsAt: 1,
  expiresAt: 1,
  isActive: 1,
});

couponSchema.index({
  scope: 1,
  isActive: 1,
});

couponSchema.index({
  restaurants: 1,
  isActive: 1,
});

couponSchema.index({
  customerEligibility: 1,
  isActive: 1,
});

/*
|--------------------------------------------------------------------------
| Validate Discount Configuration
|--------------------------------------------------------------------------
*/

couponSchema.pre("validate", function (next) {
  /*
  |--------------------------------------------------------------------------
  | Percentage Discount
  |--------------------------------------------------------------------------
  */

  if (this.discountType === "percentage") {
    if (
      this.discountValue <= 0 ||
      this.discountValue > 100
    ) {
      return next(
        new Error(
          "Percentage discount must be greater than 0 and cannot exceed 100."
        )
      );
    }

    if (
      this.maximumDiscount !== null &&
      this.maximumDiscount <= 0
    ) {
      return next(
        new Error(
          "Maximum discount must be greater than zero."
        )
      );
    }
  }

  /*
  |--------------------------------------------------------------------------
  | Flat Discount
  |--------------------------------------------------------------------------
  */

  if (this.discountType === "flat") {
    if (this.discountValue <= 0) {
      return next(
        new Error(
          "Flat discount must be greater than zero."
        )
      );
    }
  }

  /*
  |--------------------------------------------------------------------------
  | Free Delivery
  |--------------------------------------------------------------------------
  */

  if (this.discountType === "free_delivery") {
    this.discountValue = 0;
    this.maximumDiscount = null;
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Validate Date Range
|--------------------------------------------------------------------------
*/

couponSchema.pre("validate", function (next) {
  if (
    this.startsAt &&
    this.expiresAt &&
    this.expiresAt <= this.startsAt
  ) {
    return next(
      new Error(
        "Coupon expiry date must be after the start date."
      )
    );
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Validate Usage
|--------------------------------------------------------------------------
*/

couponSchema.pre("validate", function (next) {
  if (
    this.usageLimit !== null &&
    this.usedCount > this.usageLimit
  ) {
    return next(
      new Error(
        "Used coupon count cannot exceed the usage limit."
      )
    );
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Validate Restaurant Scope
|--------------------------------------------------------------------------
*/

couponSchema.pre("validate", function (next) {
  if (
    this.scope === "restaurant" &&
    (!this.restaurants ||
      this.restaurants.length === 0)
  ) {
    return next(
      new Error(
        "Restaurant-scoped coupons must specify at least one restaurant."
      )
    );
  }

  if (
    this.scope === "global" &&
    this.restaurants &&
    this.restaurants.length > 0
  ) {
    this.restaurants = [];
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Validate Payment Methods
|--------------------------------------------------------------------------
*/

couponSchema.pre("validate", function (next) {
  if (
    this.paymentMethods &&
    this.paymentMethods.length > 0
  ) {
    this.paymentMethods = [
      ...new Set(
        this.paymentMethods
      ),
    ];
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Check Coupon Validity
|--------------------------------------------------------------------------
*/

couponSchema.methods.isCurrentlyValid =
  function (date = new Date()) {
    if (!this.isActive) {
      return false;
    }

    if (
      date < this.startsAt ||
      date > this.expiresAt
    ) {
      return false;
    }

    if (
      this.usageLimit !== null &&
      this.usedCount >=
        this.usageLimit
    ) {
      return false;
    }

    return true;
  };

/*
|--------------------------------------------------------------------------
| Check Restaurant Eligibility
|--------------------------------------------------------------------------
*/

couponSchema.methods.isRestaurantEligible =
  function (restaurantId) {
    if (this.scope === "global") {
      return true;
    }

    if (!restaurantId) {
      return false;
    }

    return this.restaurants.some(
      (id) =>
        id.toString() ===
        restaurantId.toString()
    );
  };

/*
|--------------------------------------------------------------------------
| Calculate Discount
|--------------------------------------------------------------------------
|
| This performs basic coupon mathematics.
| Final eligibility must still be checked by couponService/orderService.
|
*/

couponSchema.methods.calculateDiscount =
  function ({
    orderValue,
    deliveryFee = 0,
  }) {
    if (
      typeof orderValue !== "number" ||
      !Number.isFinite(orderValue) ||
      orderValue < 0
    ) {
      return 0;
    }

    if (
      orderValue <
      this.minimumOrderValue
    ) {
      return 0;
    }

    if (
      this.discountType ===
      "free_delivery"
    ) {
      return Number(
        Math.max(
          0,
          deliveryFee
        ).toFixed(2)
      );
    }

    if (
      this.discountType ===
      "percentage"
    ) {
      let discount =
        (orderValue *
          this.discountValue) /
        100;

      if (
        this.maximumDiscount !==
          null &&
        Number.isFinite(
          this.maximumDiscount
        )
      ) {
        discount = Math.min(
          discount,
          this.maximumDiscount
        );
      }

      return Number(
        Math.max(
          0,
          Math.min(
            discount,
            orderValue
          )
        ).toFixed(2)
      );
    }

    if (
      this.discountType === "flat"
    ) {
      return Number(
        Math.max(
          0,
          Math.min(
            this.discountValue,
            orderValue
          )
        ).toFixed(2)
      );
    }

    return 0;
  };

/*
|--------------------------------------------------------------------------
| Usage Availability
|--------------------------------------------------------------------------
*/

couponSchema.methods.hasUsageRemaining =
  function () {
    if (this.usageLimit === null) {
      return true;
    }

    return (
      this.usedCount <
      this.usageLimit
    );
  };

/*
|--------------------------------------------------------------------------
| Safe Object
|--------------------------------------------------------------------------
*/

couponSchema.methods.toSafeObject =
  function () {
    const coupon = this.toObject();

    delete coupon.__v;
    delete coupon.createdBy;
    delete coupon.updatedBy;

    return coupon;
  };

/*
|--------------------------------------------------------------------------
| Model
|--------------------------------------------------------------------------
*/

const Coupon = mongoose.model(
  "Coupon",
  couponSchema
);

module.exports = Coupon;