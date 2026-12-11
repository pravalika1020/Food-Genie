const mongoose = require("mongoose");

/*
|--------------------------------------------------------------------------
| Offer Schema
|--------------------------------------------------------------------------
|
| Offers are promotional campaigns displayed to customers.
|
| Difference between Offer and Coupon:
|
| Offer  -> visible promotion shown in the app
| Coupon -> redeemable code/rule applied during checkout
|
| Example:
|
| Offer:
| "20% OFF on Biryani"
|
| Coupon:
| "BIRYANI20"
|
*/

const offerSchema = new mongoose.Schema(
  {
    /*
    |--------------------------------------------------------------------------
    | Basic Information
    |--------------------------------------------------------------------------
    */

    title: {
      type: String,
      required: [true, "Offer title is required"],
      trim: true,
      minlength: [
        2,
        "Offer title must contain at least 2 characters",
      ],
      maxlength: [
        150,
        "Offer title cannot exceed 150 characters",
      ],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [
        500,
        "Offer description cannot exceed 500 characters",
      ],
      default: "",
    },

    code: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 50,
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | Offer Type
    |--------------------------------------------------------------------------
    */

    offerType: {
      type: String,
      enum: {
        values: [
          "percentage",
          "flat",
          "free_delivery",
          "buy_one_get_one",
          "combo",
        ],
        message: "Invalid offer type",
      },
      required: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Discount Configuration
    |--------------------------------------------------------------------------
    */

    discountValue: {
      type: Number,
      default: 0,
      min: [
        0,
        "Discount value cannot be negative",
      ],
    },

    maximumDiscount: {
      type: Number,
      default: null,
      min: [
        0,
        "Maximum discount cannot be negative",
      ],
    },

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
    | Scope
    |--------------------------------------------------------------------------
    */

    scope: {
      type: String,
      enum: {
        values: [
          "global",
          "restaurant",
          "food",
          "category",
        ],
        message: "Invalid offer scope",
      },
      default: "global",
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Applicable Restaurants
    |--------------------------------------------------------------------------
    */

    restaurants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Restaurant",
      },
    ],

    /*
    |--------------------------------------------------------------------------
    | Applicable Foods
    |--------------------------------------------------------------------------
    */

    foods: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Food",
      },
    ],

    /*
    |--------------------------------------------------------------------------
    | Applicable Categories
    |--------------------------------------------------------------------------
    */

    categories: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
      },
    ],

    /*
    |--------------------------------------------------------------------------
    | Validity
    |--------------------------------------------------------------------------
    */

    startsAt: {
      type: Date,
      required: [true, "Offer start date is required"],
      index: true,
    },

    expiresAt: {
      type: Date,
      required: [true, "Offer expiry date is required"],
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Usage Configuration
    |--------------------------------------------------------------------------
    */

    usageLimit: {
      type: Number,
      default: null,
      min: 1,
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
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Used count must be a whole number",
      },
    },

    perUserLimit: {
      type: Number,
      default: null,
      min: 1,
      validate: {
        validator: (value) =>
          value === null ||
          Number.isInteger(value),
        message: "Per-user limit must be a whole number",
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Customer Eligibility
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
    | Display Information
    |--------------------------------------------------------------------------
    */

    bannerImage: {
      type: String,
      trim: true,
      default: null,
    },

    thumbnailImage: {
      type: String,
      trim: true,
      default: null,
    },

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
    | Priority
    |--------------------------------------------------------------------------
    |
    | Higher priority offers can be displayed first.
    | This is not a recommendation or quality score.
    |
    */

    priority: {
      type: Number,
      default: 0,
      min: 0,
      max: 1000,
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

    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Audit
    |--------------------------------------------------------------------------
    */

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Offer creator is required"],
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

offerSchema.index({
  isActive: 1,
  startsAt: 1,
  expiresAt: 1,
});

offerSchema.index({
  scope: 1,
  isActive: 1,
});

offerSchema.index({
  restaurants: 1,
  isActive: 1,
});

offerSchema.index({
  foods: 1,
  isActive: 1,
});

offerSchema.index({
  categories: 1,
  isActive: 1,
});

offerSchema.index({
  isFeatured: 1,
  priority: -1,
});

/*
|--------------------------------------------------------------------------
| Validate Offer Configuration
|--------------------------------------------------------------------------
*/

offerSchema.pre("validate", function (next) {
  /*
  |--------------------------------------------------------------------------
  | Percentage
  |--------------------------------------------------------------------------
  */

  if (this.offerType === "percentage") {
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

  if (this.offerType === "flat") {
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

  if (
    this.offerType ===
    "free_delivery"
  ) {
    this.discountValue = 0;
    this.maximumDiscount = null;
  }

  /*
  |--------------------------------------------------------------------------
  | BOGO
  |--------------------------------------------------------------------------
  */

  if (
    this.offerType ===
    "buy_one_get_one"
  ) {
    this.discountValue = 0;
    this.maximumDiscount = null;
  }

  /*
  |--------------------------------------------------------------------------
  | Combo
  |--------------------------------------------------------------------------
  */

  if (this.offerType === "combo") {
    if (
      !this.foods ||
      this.foods.length < 2
    ) {
      return next(
        new Error(
          "Combo offers must contain at least two food items."
        )
      );
    }
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Validate Date Range
|--------------------------------------------------------------------------
*/

offerSchema.pre("validate", function (next) {
  if (
    this.startsAt &&
    this.expiresAt &&
    this.expiresAt <= this.startsAt
  ) {
    return next(
      new Error(
        "Offer expiry date must be after the start date."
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

offerSchema.pre("validate", function (next) {
  if (
    this.usageLimit !== null &&
    this.usedCount > this.usageLimit
  ) {
    return next(
      new Error(
        "Used count cannot exceed the usage limit."
      )
    );
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Validate Scope
|--------------------------------------------------------------------------
*/

offerSchema.pre("validate", function (next) {
  const hasRestaurants =
    this.restaurants &&
    this.restaurants.length > 0;

  const hasFoods =
    this.foods &&
    this.foods.length > 0;

  const hasCategories =
    this.categories &&
    this.categories.length > 0;

  if (
    this.scope === "restaurant" &&
    !hasRestaurants
  ) {
    return next(
      new Error(
        "Restaurant-scoped offers must specify at least one restaurant."
      )
    );
  }

  if (
    this.scope === "food" &&
    !hasFoods
  ) {
    return next(
      new Error(
        "Food-scoped offers must specify at least one food item."
      )
    );
  }

  if (
    this.scope === "category" &&
    !hasCategories
  ) {
    return next(
      new Error(
        "Category-scoped offers must specify at least one category."
      )
    );
  }

  if (this.scope === "global") {
    this.restaurants = [];
    this.foods = [];
    this.categories = [];
  }

  if (this.scope === "restaurant") {
    this.foods = [];
    this.categories = [];
  }

  if (this.scope === "food") {
    this.restaurants = [];
    this.categories = [];
  }

  if (this.scope === "category") {
    this.restaurants = [];
    this.foods = [];
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Remove Duplicate References
|--------------------------------------------------------------------------
*/

offerSchema.pre("validate", function (next) {
  if (this.restaurants) {
    this.restaurants = [
      ...new Map(
        this.restaurants.map(
          (id) => [id.toString(), id]
        )
      ).values(),
    ];
  }

  if (this.foods) {
    this.foods = [
      ...new Map(
        this.foods.map(
          (id) => [id.toString(), id]
        )
      ).values(),
    ];
  }

  if (this.categories) {
    this.categories = [
      ...new Map(
        this.categories.map(
          (id) => [id.toString(), id]
        )
      ).values(),
    ];
  }

  if (this.paymentMethods) {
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
| Check Current Availability
|--------------------------------------------------------------------------
*/

offerSchema.methods.isCurrentlyValid =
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

offerSchema.methods.isRestaurantEligible =
  function (restaurantId) {
    if (this.scope === "global") {
      return true;
    }

    if (
      this.scope !== "restaurant"
    ) {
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
*/

offerSchema.methods.calculateDiscount =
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
      this.offerType ===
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
      this.offerType ===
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
      this.offerType === "flat"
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

offerSchema.methods.hasUsageRemaining =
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

offerSchema.methods.toSafeObject =
  function () {
    const offer = this.toObject();

    delete offer.__v;
    delete offer.createdBy;
    delete offer.updatedBy;

    return offer;
  };

/*
|--------------------------------------------------------------------------
| Model
|--------------------------------------------------------------------------
*/

const Offer = mongoose.model(
  "Offer",
  offerSchema
);

module.exports = Offer;