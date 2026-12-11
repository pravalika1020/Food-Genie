const mongoose = require("mongoose");

/*
|--------------------------------------------------------------------------
| Review Schema
|--------------------------------------------------------------------------
|
| Stores customer reviews for:
| - Restaurants
| - Food items
| - Orders
|
| A review is linked to a completed order so CraveCraft can verify
| that the customer actually purchased the item/restaurant.
|
*/

const reviewSchema = new mongoose.Schema(
  {
    /*
    |--------------------------------------------------------------------------
    | Customer
    |--------------------------------------------------------------------------
    */

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Review user is required"],
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Order Reference
    |--------------------------------------------------------------------------
    |
    | This allows the backend to verify that the review belongs to
    | a genuine completed order.
    |
    */

    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: [true, "Order reference is required"],
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Restaurant
    |--------------------------------------------------------------------------
    */

    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: [true, "Restaurant reference is required"],
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Food Item
    |--------------------------------------------------------------------------
    |
    | Optional because a customer may review the restaurant/order
    | without reviewing one particular food item.
    |
    */

    food: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Food",
      default: null,
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Ratings
    |--------------------------------------------------------------------------
    */

    restaurantRating: {
      type: Number,
      required: [true, "Restaurant rating is required"],
      min: [1, "Restaurant rating must be at least 1"],
      max: [5, "Restaurant rating cannot exceed 5"],
    },

    foodRating: {
      type: Number,
      default: null,
      min: [1, "Food rating must be at least 1"],
      max: [5, "Food rating cannot exceed 5"],
    },

    deliveryRating: {
      type: Number,
      default: null,
      min: [1, "Delivery rating must be at least 1"],
      max: [5, "Delivery rating cannot exceed 5"],
    },

    /*
    |--------------------------------------------------------------------------
    | Written Review
    |--------------------------------------------------------------------------
    */

    title: {
      type: String,
      trim: true,
      maxlength: [
        120,
        "Review title cannot exceed 120 characters",
      ],
      default: "",
    },

    comment: {
      type: String,
      trim: true,
      maxlength: [
        2000,
        "Review cannot exceed 2000 characters",
      ],
      default: "",
    },

    /*
    |--------------------------------------------------------------------------
    | Review Images
    |--------------------------------------------------------------------------
    */

    images: [
      {
        type: String,
        trim: true,
        maxlength: 1000,
      },
    ],

    /*
    |--------------------------------------------------------------------------
    | Review Tags
    |--------------------------------------------------------------------------
    |
    | Structured tags make reviews easier to analyze without
    | relying entirely on AI or free-text interpretation.
    |
    */

    tags: [
      {
        type: String,
        enum: [
          "tasty",
          "fresh",
          "good_quantity",
          "value_for_money",
          "fast_delivery",
          "late_delivery",
          "good_packaging",
          "poor_packaging",
          "friendly_delivery",
          "cold_food",
          "spicy",
          "less_spicy",
          "good_service",
          "poor_service",
        ],
      },
    ],

    /*
    |--------------------------------------------------------------------------
    | Verification
    |--------------------------------------------------------------------------
    */

    isVerifiedPurchase: {
      type: Boolean,
      default: true,
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Moderation
    |--------------------------------------------------------------------------
    */

    moderationStatus: {
      type: String,
      enum: {
        values: [
          "pending",
          "approved",
          "rejected",
          "flagged",
        ],
        message: "Invalid moderation status",
      },
      default: "pending",
      index: true,
    },

    moderationReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    moderatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    moderatedAt: {
      type: Date,
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | Restaurant Response
    |--------------------------------------------------------------------------
    */

    restaurantResponse: {
      comment: {
        type: String,
        trim: true,
        maxlength: [
          1000,
          "Restaurant response cannot exceed 1000 characters",
        ],
        default: "",
      },

      respondedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "RestaurantOwner",
        default: null,
      },

      respondedAt: {
        type: Date,
        default: null,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Helpful Votes
    |--------------------------------------------------------------------------
    */

    helpfulCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    /*
    |--------------------------------------------------------------------------
    | Status
    |--------------------------------------------------------------------------
    */

    isVisible: {
      type: Boolean,
      default: true,
      index: true,
    },

    isEdited: {
      type: Boolean,
      default: false,
    },

    editedAt: {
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

reviewSchema.index({
  restaurant: 1,
  moderationStatus: 1,
  isVisible: 1,
  createdAt: -1,
});

reviewSchema.index({
  food: 1,
  moderationStatus: 1,
  isVisible: 1,
  createdAt: -1,
});

reviewSchema.index({
  user: 1,
  createdAt: -1,
});

reviewSchema.index({
  order: 1,
});

reviewSchema.index({
  moderationStatus: 1,
  createdAt: -1,
});

/*
|--------------------------------------------------------------------------
| Prevent Duplicate Restaurant Review Per Order
|--------------------------------------------------------------------------
|
| A customer should not be able to create multiple restaurant reviews
| for the same order.
|
*/

reviewSchema.index(
  {
    user: 1,
    order: 1,
    restaurant: 1,
  },
  {
    unique: true,
  }
);

/*
|--------------------------------------------------------------------------
| Validate Ratings
|--------------------------------------------------------------------------
*/

reviewSchema.pre("validate", function (next) {
  /*
  |--------------------------------------------------------------------------
  | Food Review Validation
  |--------------------------------------------------------------------------
  |
  | If a food rating is provided, a food must also be specified.
  |
  */

  if (
    this.foodRating !== null &&
    this.foodRating !== undefined &&
    !this.food
  ) {
    return next(
      new Error(
        "Food reference is required when a food rating is provided."
      )
    );
  }

  /*
  |--------------------------------------------------------------------------
  | Delivery Rating
  |--------------------------------------------------------------------------
  |
  | Delivery rating is optional because some orders may be takeaway.
  |
  */

  next();
});

/*
|--------------------------------------------------------------------------
| Normalize Tags
|--------------------------------------------------------------------------
*/

reviewSchema.pre("validate", function (next) {
  if (this.tags && this.tags.length > 0) {
    this.tags = [
      ...new Set(
        this.tags.map((tag) =>
          String(tag)
            .trim()
            .toLowerCase()
        )
      ),
    ];
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Limit Images
|--------------------------------------------------------------------------
*/

reviewSchema.pre("validate", function (next) {
  if (
    this.images &&
    this.images.length > 10
  ) {
    return next(
      new Error(
        "A review can contain a maximum of 10 images."
      )
    );
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Rating Helpers
|--------------------------------------------------------------------------
*/

reviewSchema.methods.getAverageRating =
  function () {
    const ratings = [
      this.restaurantRating,
      this.foodRating,
      this.deliveryRating,
    ].filter(
      (rating) =>
        typeof rating === "number" &&
        Number.isFinite(rating)
    );

    if (ratings.length === 0) {
      return 0;
    }

    const total = ratings.reduce(
      (sum, rating) =>
        sum + rating,
      0
    );

    return Number(
      (total / ratings.length).toFixed(2)
    );
  };

/*
|--------------------------------------------------------------------------
| Check Whether Review Is Public
|--------------------------------------------------------------------------
*/

reviewSchema.methods.isPublic =
  function () {
    return (
      this.isVisible === true &&
      this.moderationStatus ===
        "approved"
    );
  };

/*
|--------------------------------------------------------------------------
| Mark As Moderated
|--------------------------------------------------------------------------
*/

reviewSchema.methods.markModerated =
  function ({
    status,
    moderatorId,
    reason = "",
  }) {
    const allowedStatuses = [
      "approved",
      "rejected",
      "flagged",
      "pending",
    ];

    if (
      !allowedStatuses.includes(status)
    ) {
      throw new Error(
        "Invalid review moderation status."
      );
    }

    this.moderationStatus = status;
    this.moderatedBy =
      moderatorId || null;
    this.moderatedAt = new Date();
    this.moderationReason = reason;

    this.isVisible =
      status === "approved";

    return this;
  };

/*
|--------------------------------------------------------------------------
| Restaurant Response
|--------------------------------------------------------------------------
*/

reviewSchema.methods.addRestaurantResponse =
  function ({
    comment,
    restaurantOwnerId,
  }) {
    if (
      !comment ||
      !String(comment).trim()
    ) {
      throw new Error(
        "Restaurant response cannot be empty."
      );
    }

    this.restaurantResponse.comment =
      String(comment).trim();

    this.restaurantResponse.respondedBy =
      restaurantOwnerId;

    this.restaurantResponse.respondedAt =
      new Date();

    return this;
  };

/*
|--------------------------------------------------------------------------
| Safe Object
|--------------------------------------------------------------------------
*/

reviewSchema.methods.toSafeObject =
  function () {
    const review = this.toObject();

    delete review.__v;

    /*
    |--------------------------------------------------------------------------
    | Hide moderation/audit information from normal customer responses.
    |--------------------------------------------------------------------------
    */

    if (
      review.moderationStatus ===
      "approved"
    ) {
      delete review.moderatedBy;
      delete review.moderatedAt;
      delete review.moderationReason;
    }

    return review;
  };

/*
|--------------------------------------------------------------------------
| Model
|--------------------------------------------------------------------------
*/

const Review = mongoose.model(
  "Review",
  reviewSchema
);

module.exports = Review;