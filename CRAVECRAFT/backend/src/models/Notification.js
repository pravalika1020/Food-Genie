const mongoose = require("mongoose");

/*
|--------------------------------------------------------------------------
| Notification Schema
|--------------------------------------------------------------------------
|
| Stores in-app notifications for CraveCraft users.
|
| Notifications can be related to:
| - Orders
| - Payments
| - Offers
| - Restaurants
| - Promotions
| - Support
| - Account activity
| - System messages
|
*/

const notificationSchema = new mongoose.Schema(
  {
    /*
    |--------------------------------------------------------------------------
    | Recipient
    |--------------------------------------------------------------------------
    */

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Notification user is required"],
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Notification Type
    |--------------------------------------------------------------------------
    */

    type: {
      type: String,
      enum: {
        values: [
          "order",
          "payment",
          "delivery",
          "restaurant",
          "offer",
          "coupon",
          "promotion",
          "review",
          "support",
          "account",
          "system",
        ],
        message: "Invalid notification type",
      },
      required: true,
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Title
    |--------------------------------------------------------------------------
    */

    title: {
      type: String,
      required: [true, "Notification title is required"],
      trim: true,
      maxlength: [
        150,
        "Notification title cannot exceed 150 characters",
      ],
    },

    /*
    |--------------------------------------------------------------------------
    | Message
    |--------------------------------------------------------------------------
    */

    message: {
      type: String,
      required: [true, "Notification message is required"],
      trim: true,
      maxlength: [
        1000,
        "Notification message cannot exceed 1000 characters",
      ],
    },

    /*
    |--------------------------------------------------------------------------
    | Related Resources
    |--------------------------------------------------------------------------
    |
    | These references allow the frontend to open the relevant screen.
    |
    */

    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      default: null,
      index: true,
    },

    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      default: null,
    },

    food: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Food",
      default: null,
    },

    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
      default: null,
    },

    offer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Offer",
      default: null,
    },

    coupon: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Coupon",
      default: null,
    },

    supportTicket: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SupportTicket",
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | Deep Link
    |--------------------------------------------------------------------------
    |
    | Example:
    |
    | cravecraft://orders/123
    | cravecraft://offers/456
    |
    */

    actionUrl: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: null,
    },

    actionType: {
      type: String,
      enum: [
        "none",
        "order",
        "restaurant",
        "food",
        "payment",
        "offer",
        "coupon",
        "support",
        "profile",
        "external",
      ],
      default: "none",
    },

    /*
    |--------------------------------------------------------------------------
    | Priority
    |--------------------------------------------------------------------------
    */

    priority: {
      type: String,
      enum: [
        "low",
        "normal",
        "high",
        "urgent",
      ],
      default: "normal",
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Read Status
    |--------------------------------------------------------------------------
    */

    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },

    readAt: {
      type: Date,
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | Push Notification
    |--------------------------------------------------------------------------
    */

    push: {
      sent: {
        type: Boolean,
        default: false,
      },

      sentAt: {
        type: Date,
        default: null,
      },

      failureReason: {
        type: String,
        trim: true,
        maxlength: 500,
        default: "",
      },

      messageId: {
        type: String,
        trim: true,
        maxlength: 500,
        default: null,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Expiry
    |--------------------------------------------------------------------------
    |
    | Old promotional/system notifications can automatically expire.
    |
    */

    expiresAt: {
      type: Date,
      default: null,
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Metadata
    |--------------------------------------------------------------------------
    |
    | Small non-sensitive extra information for frontend rendering.
    |
    */

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    /*
    |--------------------------------------------------------------------------
    | Creation Source
    |--------------------------------------------------------------------------
    */

    source: {
      type: String,
      enum: [
        "system",
        "admin",
        "restaurant",
        "delivery",
        "automation",
        "user_action",
      ],
      default: "system",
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

notificationSchema.index({
  user: 1,
  isRead: 1,
  createdAt: -1,
});

notificationSchema.index({
  user: 1,
  type: 1,
  createdAt: -1,
});

notificationSchema.index({
  user: 1,
  priority: 1,
  createdAt: -1,
});

notificationSchema.index({
  expiresAt: 1,
});

/*
|--------------------------------------------------------------------------
| Automatically Set Read Timestamp
|--------------------------------------------------------------------------
*/

notificationSchema.pre(
  "validate",
  function (next) {
    if (
      this.isRead &&
      !this.readAt
    ) {
      this.readAt = new Date();
    }

    if (
      !this.isRead &&
      this.readAt
    ) {
      this.readAt = null;
    }

    next();
  }
);

/*
|--------------------------------------------------------------------------
| Validate Expiry
|--------------------------------------------------------------------------
*/

notificationSchema.pre(
  "validate",
  function (next) {
    if (
      this.expiresAt &&
      this.createdAt &&
      this.expiresAt <=
        this.createdAt
    ) {
      return next(
        new Error(
          "Notification expiry must be after creation time."
        )
      );
    }

    next();
  }
);

/*
|--------------------------------------------------------------------------
| Mark As Read
|--------------------------------------------------------------------------
*/

notificationSchema.methods.markAsRead =
  function () {
    this.isRead = true;
    this.readAt = new Date();

    return this;
  };

/*
|--------------------------------------------------------------------------
| Mark As Unread
|--------------------------------------------------------------------------
*/

notificationSchema.methods.markAsUnread =
  function () {
    this.isRead = false;
    this.readAt = null;

    return this;
  };

/*
|--------------------------------------------------------------------------
| Check Expiry
|--------------------------------------------------------------------------
*/

notificationSchema.methods.isExpired =
  function (date = new Date()) {
    if (!this.expiresAt) {
      return false;
    }

    return date >= this.expiresAt;
  };

/*
|--------------------------------------------------------------------------
| Check Whether Notification Is Actionable
|--------------------------------------------------------------------------
*/

notificationSchema.methods.isActionable =
  function () {
    return (
      this.actionType !== "none" &&
      Boolean(this.actionUrl)
    );
  };

/*
|--------------------------------------------------------------------------
| Safe Object
|--------------------------------------------------------------------------
*/

notificationSchema.methods.toSafeObject =
  function () {
    const notification =
      this.toObject();

    delete notification.__v;

    return notification;
  };

/*
|--------------------------------------------------------------------------
| Model
|--------------------------------------------------------------------------
*/

const Notification =
  mongoose.model(
    "Notification",
    notificationSchema
  );

module.exports = Notification;