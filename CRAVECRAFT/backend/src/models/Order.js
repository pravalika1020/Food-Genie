const mongoose = require("mongoose");

/*
|--------------------------------------------------------------------------
| Order Item Snapshot Schema
|--------------------------------------------------------------------------
|
| Order items intentionally store historical snapshots.
| If a restaurant later changes a food name, price, image, or category,
| the customer's completed order must remain unchanged.
|
*/

const orderItemSchema = new mongoose.Schema(
  {
    food: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Food",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    image: {
      type: String,
      default: null,
    },

    foodType: {
      type: String,
      enum: ["veg", "egg", "non_veg"],
      default: "veg",
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
      max: 50,
    },

    originalUnitPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    itemDiscount: {
      type: Number,
      default: 0,
      min: 0,
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },

    customization: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    specialInstructions: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  {
    _id: false,
  }
);

/*
|--------------------------------------------------------------------------
| Delivery Address Snapshot
|--------------------------------------------------------------------------
|
| The address is copied into the order.
|
| This is important because a customer may edit/delete their address
| after placing an order.
|
*/

const deliveryAddressSchema = new mongoose.Schema(
  {
    addressId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Address",
      default: null,
    },

    recipientName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    recipientPhone: {
      type: String,
      required: true,
      trim: true,
    },

    house: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },

    street: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },

    area: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },

    landmark: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },

    city: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    state: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    pincode: {
      type: String,
      required: true,
      trim: true,
      match: [
        /^[1-9][0-9]{5}$/,
        "Invalid Indian pincode",
      ],
    },

    country: {
      type: String,
      default: "India",
      trim: true,
    },

    coordinates: {
      latitude: {
        type: Number,
        min: -90,
        max: 90,
        default: null,
      },

      longitude: {
        type: Number,
        min: -180,
        max: 180,
        default: null,
      },
    },

    deliveryInstructions: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  {
    _id: false,
  }
);

/*
|--------------------------------------------------------------------------
| Order Status History
|--------------------------------------------------------------------------
*/

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: [
        "placed",
        "confirmed",
        "preparing",
        "ready",
        "picked_up",
        "out_for_delivery",
        "delivered",
        "cancelled",
        "rejected",
      ],
      required: true,
    },

    changedAt: {
      type: Date,
      default: Date.now,
    },

    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    note: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  {
    _id: false,
  }
);

/*
|--------------------------------------------------------------------------
| Pricing Schema
|--------------------------------------------------------------------------
*/

const pricingSchema = new mongoose.Schema(
  {
    subtotal: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    itemDiscount: {
      type: Number,
      default: 0,
      min: 0,
    },

    couponDiscount: {
      type: Number,
      default: 0,
      min: 0,
    },

    offerDiscount: {
      type: Number,
      default: 0,
      min: 0,
    },

    deliveryFee: {
      type: Number,
      default: 0,
      min: 0,
    },

    platformFee: {
      type: Number,
      default: 10,
      min: 0,
    },

    tax: {
      type: Number,
      default: 0,
      min: 0,
    },

    tip: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalDiscount: {
      type: Number,
      default: 0,
      min: 0,
    },

    grandTotal: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
  },
  {
    _id: false,
  }
);

/*
|--------------------------------------------------------------------------
| Order Schema
|--------------------------------------------------------------------------
*/

const orderSchema = new mongoose.Schema(
  {
    /*
    |--------------------------------------------------------------------------
    | Order Identity
    |--------------------------------------------------------------------------
    */

    orderNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
      uppercase: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Customer
    |--------------------------------------------------------------------------
    */

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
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
      required: true,
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Delivery Partner
    |--------------------------------------------------------------------------
    */

    deliveryPartner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DeliveryPartner",
      default: null,
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Items
    |--------------------------------------------------------------------------
    */

    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (items) =>
          Array.isArray(items) &&
          items.length > 0 &&
          items.length <= 100,

        message:
          "An order must contain between 1 and 100 items.",
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Delivery Address
    |--------------------------------------------------------------------------
    */

    deliveryAddress: {
      type: deliveryAddressSchema,
      default: null,
    },

    orderType: {
      type: String,
      enum: ["delivery", "takeaway"],
      default: "delivery",
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Pricing
    |--------------------------------------------------------------------------
    */

    pricing: {
      type: pricingSchema,
      required: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Coupon
    |--------------------------------------------------------------------------
    */

    coupon: {
      code: {
        type: String,
        trim: true,
        uppercase: true,
        default: null,
      },

      couponId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Coupon",
        default: null,
      },

      discount: {
        type: Number,
        default: 0,
        min: 0,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Offer
    |--------------------------------------------------------------------------
    */

    offer: {
      offerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Offer",
        default: null,
      },

      discount: {
        type: Number,
        default: 0,
        min: 0,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Payment
    |--------------------------------------------------------------------------
    */

    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
      default: null,
      index: true,
    },

    paymentMethod: {
      type: String,
      enum: [
        "cod",
        "upi",
        "card",
        "netbanking",
        "wallet",
        "razorpay",
      ],
      required: true,
    },

    paymentStatus: {
      type: String,
      enum: [
        "pending",
        "authorized",
        "paid",
        "failed",
        "cancelled",
        "refunded",
        "partially_refunded",
      ],
      default: "pending",
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Order Status
    |--------------------------------------------------------------------------
    */

    status: {
      type: String,
      enum: [
        "placed",
        "confirmed",
        "preparing",
        "ready",
        "picked_up",
        "out_for_delivery",
        "delivered",
        "cancelled",
        "rejected",
      ],
      default: "placed",
      index: true,
    },

    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },

    /*
    |--------------------------------------------------------------------------
    | Delivery Information
    |--------------------------------------------------------------------------
    */

    delivery: {
      distanceKm: {
        type: Number,
        default: 0,
        min: 0,
      },

      estimatedMinutes: {
        type: Number,
        default: 0,
        min: 0,
      },

      actualMinutes: {
        type: Number,
        default: null,
        min: 0,
      },

      assignedAt: {
        type: Date,
        default: null,
      },

      pickedUpAt: {
        type: Date,
        default: null,
      },

      deliveredAt: {
        type: Date,
        default: null,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Cancellation
    |--------------------------------------------------------------------------
    */

    cancellation: {
      cancelledAt: {
        type: Date,
        default: null,
      },

      cancelledBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },

      cancelledByRole: {
        type: String,
        enum: [
          "customer",
          "restaurant",
          "delivery_partner",
          "admin",
          "system",
        ],
        default: null,
      },

      reason: {
        type: String,
        trim: true,
        maxlength: 500,
        default: "",
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Notes
    |--------------------------------------------------------------------------
    */

    customerNote: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    restaurantNote: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    /*
    |--------------------------------------------------------------------------
    | Rating
    |--------------------------------------------------------------------------
    */

    rating: {
      restaurant: {
        type: Number,
        min: 1,
        max: 5,
        default: null,
      },

      food: {
        type: Number,
        min: 1,
        max: 5,
        default: null,
      },

      delivery: {
        type: Number,
        min: 1,
        max: 5,
        default: null,
      },

      ratedAt: {
        type: Date,
        default: null,
      },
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

orderSchema.index({
  user: 1,
  createdAt: -1,
});

orderSchema.index({
  restaurant: 1,
  createdAt: -1,
});

orderSchema.index({
  deliveryPartner: 1,
  status: 1,
});

orderSchema.index({
  status: 1,
  createdAt: -1,
});

orderSchema.index({
  paymentStatus: 1,
  createdAt: -1,
});

orderSchema.index({
  orderType: 1,
  status: 1,
});

orderSchema.index({
  "delivery.deliveredAt": -1,
});

/*
|--------------------------------------------------------------------------
| Generate Order Number
|--------------------------------------------------------------------------
*/

function generateOrderNumber() {
  const timestamp = Date.now()
    .toString(36)
    .toUpperCase();

  const random = Math.floor(
    1000 + Math.random() * 9000
  );

  return `CC-${timestamp}-${random}`;
}

/*
|--------------------------------------------------------------------------
| Pre-validation
|--------------------------------------------------------------------------
*/

orderSchema.pre("validate", function (next) {
  /*
  |--------------------------------------------------------------------------
  | Generate order number
  |--------------------------------------------------------------------------
  */

  if (!this.orderNumber) {
    this.orderNumber =
      generateOrderNumber();
  }

  /*
  |--------------------------------------------------------------------------
  | Delivery address requirement
  |--------------------------------------------------------------------------
  */

  if (
    this.orderType === "delivery" &&
    !this.deliveryAddress
  ) {
    return next(
      new Error(
        "Delivery address is required for delivery orders."
      )
    );
  }

  /*
  |--------------------------------------------------------------------------
  | Takeaway should not require delivery partner
  |--------------------------------------------------------------------------
  */

  if (
    this.orderType === "takeaway" &&
    this.deliveryPartner
  ) {
    this.deliveryPartner = null;
  }

  /*
  |--------------------------------------------------------------------------
  | Calculate total discount
  |--------------------------------------------------------------------------
  */

  const itemDiscount =
    this.pricing?.itemDiscount || 0;

  const couponDiscount =
    this.pricing?.couponDiscount || 0;

  const offerDiscount =
    this.pricing?.offerDiscount || 0;

  if (this.pricing) {
    this.pricing.totalDiscount =
      Number(
        (
          itemDiscount +
          couponDiscount +
          offerDiscount
        ).toFixed(2)
      );
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Validate Pricing
|--------------------------------------------------------------------------
*/

orderSchema.pre("validate", function (next) {
  if (!this.pricing) {
    return next(
      new Error("Order pricing is required.")
    );
  }

  const values = [
    "subtotal",
    "itemDiscount",
    "couponDiscount",
    "offerDiscount",
    "deliveryFee",
    "platformFee",
    "tax",
    "tip",
    "totalDiscount",
    "grandTotal",
  ];

  for (const field of values) {
    const value = this.pricing[field];

    if (
      typeof value !== "number" ||
      !Number.isFinite(value) ||
      value < 0
    ) {
      return next(
        new Error(
          `Invalid order pricing field: ${field}`
        )
      );
    }

    this.pricing[field] = Number(
      value.toFixed(2)
    );
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Validate Item Totals
|--------------------------------------------------------------------------
*/

orderSchema.pre("validate", function (next) {
  if (!this.items || this.items.length === 0) {
    return next(
      new Error(
        "Order must contain at least one item."
      )
    );
  }

  for (const item of this.items) {
    const expectedSubtotal =
      item.unitPrice *
      item.quantity;

    if (
      Math.abs(
        expectedSubtotal -
          item.subtotal
      ) > 0.01
    ) {
      return next(
        new Error(
          `Invalid subtotal for item: ${item.name}`
        )
      );
    }

    if (
      item.unitPrice >
      item.originalUnitPrice
    ) {
      return next(
        new Error(
          `Selling price cannot exceed original price for item: ${item.name}`
        )
      );
    }
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Add Status History
|--------------------------------------------------------------------------
*/

orderSchema.methods.addStatusHistory =
  function ({
    status,
    changedBy = null,
    note = "",
  }) {
    if (!status) {
      throw new Error(
        "Order status is required."
      );
    }

    this.status = status;

    this.statusHistory.push({
      status,
      changedAt: new Date(),
      changedBy,
      note,
    });

    /*
    |--------------------------------------------------------------------------
    | Automatically maintain delivery timestamps
    |--------------------------------------------------------------------------
    */

    if (status === "picked_up") {
      this.delivery.pickedUpAt =
        new Date();
    }

    if (
      status ===
      "out_for_delivery"
    ) {
      if (
        !this.delivery.pickedUpAt
      ) {
        this.delivery.pickedUpAt =
          new Date();
      }
    }

    if (status === "delivered") {
      this.delivery.deliveredAt =
        new Date();
    }

    return this;
  };

/*
|--------------------------------------------------------------------------
| Calculate Total
|--------------------------------------------------------------------------
*/

orderSchema.methods.getTotal =
  function () {
    return Number(
      (
        this.pricing?.grandTotal ||
        0
      ).toFixed(2)
    );
  };

/*
|--------------------------------------------------------------------------
| Get Item Count
|--------------------------------------------------------------------------
*/

orderSchema.methods.getItemCount =
  function () {
    return this.items.reduce(
      (total, item) =>
        total + item.quantity,
      0
    );
  };

/*
|--------------------------------------------------------------------------
| Free Delivery
|--------------------------------------------------------------------------
|
| CraveCraft business rule:
| Orders with eligible order value >= ₹99 receive free delivery.
|
| This method checks the stored order after pricing has been finalized.
|
*/

orderSchema.methods.isFreeDelivery =
  function () {
    return (
      this.pricing &&
      this.pricing.deliveryFee === 0
    );
  };

/*
|--------------------------------------------------------------------------
| Cancellation
|--------------------------------------------------------------------------
*/

orderSchema.methods.cancel = function ({
  cancelledBy,
  cancelledByRole,
  reason = "",
}) {
  const cancellableStatuses = [
    "placed",
    "confirmed",
    "preparing",
  ];

  if (
    !cancellableStatuses.includes(
      this.status
    )
  ) {
    throw new Error(
      "This order can no longer be cancelled."
    );
  }

  this.status = "cancelled";

  this.cancellation = {
    cancelledAt: new Date(),
    cancelledBy:
      cancelledBy || null,
    cancelledByRole:
      cancelledByRole || "system",
    reason,
  };

  this.statusHistory.push({
    status: "cancelled",
    changedAt: new Date(),
    changedBy:
      cancelledBy || null,
    note: reason,
  });

  return this;
};

/*
|--------------------------------------------------------------------------
| Check Whether Order Is Completed
|--------------------------------------------------------------------------
*/

orderSchema.methods.isCompleted =
  function () {
    return (
      this.status === "delivered"
    );
  };

/*
|--------------------------------------------------------------------------
| Check Whether Order Is Cancelled
|--------------------------------------------------------------------------
*/

orderSchema.methods.isCancelled =
  function () {
    return (
      this.status === "cancelled" ||
      this.status === "rejected"
    );
  };

/*
|--------------------------------------------------------------------------
| Check Whether Customer Can Review
|--------------------------------------------------------------------------
*/

orderSchema.methods.canBeReviewed =
  function () {
    return (
      this.status === "delivered"
    );
  };

/*
|--------------------------------------------------------------------------
| Safe Object
|--------------------------------------------------------------------------
*/

orderSchema.methods.toSafeObject =
  function () {
    const order = this.toObject();

    delete order.__v;

    return order;
  };

/*
|--------------------------------------------------------------------------
| Model
|--------------------------------------------------------------------------
*/

const Order = mongoose.model(
  "Order",
  orderSchema
);

module.exports = Order;