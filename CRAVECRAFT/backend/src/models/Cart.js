const mongoose = require("mongoose");

/*
|--------------------------------------------------------------------------
| Cart Item Schema
|--------------------------------------------------------------------------
|
| Stores a snapshot of the food item at the time it is added to the cart.
|
| The actual Food document remains the source of truth for availability
| and current pricing during checkout.
|
*/

const cartItemSchema = new mongoose.Schema(
  {
    food: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Food",
      required: [true, "Food item is required"],
    },

    name: {
      type: String,
      required: [true, "Food name is required"],
      trim: true,
      maxlength: 150,
    },

    quantity: {
      type: Number,
      required: true,
      min: [1, "Quantity must be at least 1"],
      max: [50, "Quantity cannot exceed 50"],
    },

    unitPrice: {
      type: Number,
      required: true,
      min: [0, "Unit price cannot be negative"],
    },

    originalPrice: {
      type: Number,
      required: true,
      min: [0, "Original price cannot be negative"],
    },

    discountAmount: {
      type: Number,
      default: 0,
      min: [0, "Discount amount cannot be negative"],
    },

    totalPrice: {
      type: Number,
      required: true,
      min: [0, "Total price cannot be negative"],
    },

    customization: {
      type: String,
      trim: true,
      maxlength: [
        500,
        "Customization cannot exceed 500 characters",
      ],
      default: null,
    },
  },
  {
    _id: true,
  }
);

/*
|--------------------------------------------------------------------------
| Cart Schema
|--------------------------------------------------------------------------
*/

const cartSchema = new mongoose.Schema(
  {
    /*
    |--------------------------------------------------------------------------
    | Customer
    |--------------------------------------------------------------------------
    */

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Customer is required"],
      unique: true,
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Restaurant
    |--------------------------------------------------------------------------
    |
    | A cart belongs to one restaurant.
    |
    | This prevents mixing items from multiple restaurants in the
    | same checkout.
    |
    */

    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      default: null,
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Items
    |--------------------------------------------------------------------------
    */

    items: {
      type: [cartItemSchema],
      default: [],
      validate: {
        validator: function (items) {
          return items.length <= 100;
        },
        message: "Cart cannot contain more than 100 item lines",
      },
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
        maxlength: 50,
        default: null,
      },

      couponId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Coupon",
        default: null,
      },

      discountAmount: {
        type: Number,
        default: 0,
        min: [0, "Coupon discount cannot be negative"],
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Delivery Address
    |--------------------------------------------------------------------------
    |
    | The actual address snapshot is created during checkout/order creation.
    | The cart stores only the selected address reference.
    |
    */

    deliveryAddress: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Address",
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | Pricing Snapshot
    |--------------------------------------------------------------------------
    |
    | These values are recalculated by the pricing service.
    | They should never be trusted directly from the client.
    |
    */

    pricing: {
      subtotal: {
        type: Number,
        default: 0,
        min: 0,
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
        default: 0,
        min: 0,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Cart State
    |--------------------------------------------------------------------------
    */

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    lastCalculatedAt: {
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

cartSchema.index({
  user: 1,
  isActive: 1,
});

cartSchema.index({
  restaurant: 1,
  isActive: 1,
});

/*
|--------------------------------------------------------------------------
| Validate Cart Items
|--------------------------------------------------------------------------
*/

cartSchema.pre("validate", function (next) {
  /*
  |--------------------------------------------------------------------------
  | Empty Cart
  |--------------------------------------------------------------------------
  |
  | An empty cart should not have a restaurant assigned.
  |
  */

  if (this.items.length === 0) {
    this.restaurant = null;

    this.coupon = {
      code: null,
      couponId: null,
      discountAmount: 0,
    };

    this.deliveryAddress = null;

    this.pricing = {
      subtotal: 0,
      itemDiscount: 0,
      couponDiscount: 0,
      deliveryFee: 0,
      platformFee: 10,
      tax: 0,
      tip: 0,
      totalDiscount: 0,
      grandTotal: 0,
    };

    return next();
  }

  /*
  |--------------------------------------------------------------------------
  | Restaurant Required
  |--------------------------------------------------------------------------
  */

  if (!this.restaurant) {
    return next(
      new Error(
        "Restaurant is required when the cart contains items."
      )
    );
  }

  /*
  |--------------------------------------------------------------------------
  | Validate Individual Item Math
  |--------------------------------------------------------------------------
  */

  for (const item of this.items) {
    const expectedTotal =
      item.unitPrice * item.quantity;

    if (
      Math.abs(
        item.totalPrice - expectedTotal
      ) > 0.01
    ) {
      return next(
        new Error(
          `Invalid total price for cart item "${item.name}".`
        )
      );
    }

    if (
      item.unitPrice >
      item.originalPrice
    ) {
      return next(
        new Error(
          `Selling price cannot exceed original price for "${item.name}".`
        )
      );
    }

    const expectedDiscount =
      Math.max(
        0,
        item.originalPrice -
          item.unitPrice
      );

    if (
      Math.abs(
        item.discountAmount -
          expectedDiscount
      ) > 0.01
    ) {
      return next(
        new Error(
          `Invalid discount amount for "${item.name}".`
        )
      );
    }
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Calculate Item Totals
|--------------------------------------------------------------------------
*/

cartSchema.methods.calculateItemTotals =
  function () {
    let subtotal = 0;
    let itemDiscount = 0;

    for (const item of this.items) {
      subtotal +=
        item.originalPrice *
        item.quantity;

      itemDiscount +=
        item.discountAmount *
        item.quantity;
    }

    return {
      subtotal: Number(
        subtotal.toFixed(2)
      ),

      itemDiscount: Number(
        itemDiscount.toFixed(2)
      ),
    };
  };

/*
|--------------------------------------------------------------------------
| Calculate Cart Total
|--------------------------------------------------------------------------
|
| The actual pricing service should be the authoritative calculator.
| This method provides a safe model-level calculation for basic totals.
|
*/

cartSchema.methods.calculateBasicTotal =
  function () {
    let itemTotal = 0;

    for (const item of this.items) {
      itemTotal += item.totalPrice;
    }

    const couponDiscount =
      Math.min(
        this.coupon?.discountAmount || 0,
        itemTotal
      );

    const deliveryFee =
      Math.max(
        0,
        this.pricing?.deliveryFee || 0
      );

    const platformFee =
      Math.max(
        0,
        this.pricing?.platformFee ?? 10
      );

    const tax =
      Math.max(
        0,
        this.pricing?.tax || 0
      );

    const tip =
      Math.max(
        0,
        this.pricing?.tip || 0
      );

    const grandTotal =
      itemTotal -
      couponDiscount +
      deliveryFee +
      platformFee +
      tax +
      tip;

    return Number(
      Math.max(0, grandTotal).toFixed(2)
    );
  };

/*
|--------------------------------------------------------------------------
| Check Empty Cart
|--------------------------------------------------------------------------
*/

cartSchema.methods.isEmpty =
  function () {
    return this.items.length === 0;
  };

/*
|--------------------------------------------------------------------------
| Get Item Count
|--------------------------------------------------------------------------
*/

cartSchema.methods.getItemCount =
  function () {
    return this.items.reduce(
      (total, item) =>
        total + item.quantity,
      0
    );
  };

/*
|--------------------------------------------------------------------------
| Clear Cart
|--------------------------------------------------------------------------
*/

cartSchema.methods.clear =
  function () {
    this.items = [];

    this.restaurant = null;

    this.coupon = {
      code: null,
      couponId: null,
      discountAmount: 0,
    };

    this.deliveryAddress = null;

    this.pricing = {
      subtotal: 0,
      itemDiscount: 0,
      couponDiscount: 0,
      deliveryFee: 0,
      platformFee: 10,
      tax: 0,
      tip: 0,
      totalDiscount: 0,
      grandTotal: 0,
    };

    this.lastCalculatedAt = new Date();

    return this;
  };

/*
|--------------------------------------------------------------------------
| Safe Object
|--------------------------------------------------------------------------
*/

cartSchema.methods.toSafeObject =
  function () {
    const cart = this.toObject();

    delete cart.__v;

    return cart;
  };

/*
|--------------------------------------------------------------------------
| Model
|--------------------------------------------------------------------------
*/

const Cart = mongoose.model(
  "Cart",
  cartSchema
);

module.exports = Cart;