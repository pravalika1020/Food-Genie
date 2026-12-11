const mongoose = require("mongoose");

/*
|--------------------------------------------------------------------------
| Order Item Schema
|--------------------------------------------------------------------------
|
| OrderItem stores a permanent snapshot of a food item at checkout.
|
| This is intentionally separate from Food.js.
|
| Food can change later:
| - price
| - name
| - description
| - availability
| - discount
|
| Historical orders must NOT change when the menu changes.
|
*/

const orderItemSchema = new mongoose.Schema(
  {
    /*
    |--------------------------------------------------------------------------
    | Parent Order
    |--------------------------------------------------------------------------
    */

    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: [true, "Order is required"],
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Food Reference
    |--------------------------------------------------------------------------
    |
    | This points to the original Food document.
    | The snapshot fields below remain authoritative for the order history.
    |
    */

    food: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Food",
      required: [true, "Food item is required"],
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Restaurant Reference
    |--------------------------------------------------------------------------
    */

    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: [true, "Restaurant is required"],
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Food Snapshot
    |--------------------------------------------------------------------------
    */

    name: {
      type: String,
      required: [true, "Food name is required"],
      trim: true,
      maxlength: 150,
    },

    image: {
      type: String,
      trim: true,
      default: null,
    },

    foodType: {
      type: String,
      enum: {
        values: [
          "veg",
          "egg",
          "non_veg",
        ],
        message: "Invalid food type",
      },
      required: true,
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | Quantity
    |--------------------------------------------------------------------------
    */

    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [1, "Quantity must be at least 1"],
      max: [50, "Quantity cannot exceed 50"],
      validate: {
        validator: Number.isInteger,
        message: "Quantity must be a whole number",
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Price Snapshot
    |--------------------------------------------------------------------------
    */

    originalUnitPrice: {
      type: Number,
      required: [true, "Original unit price is required"],
      min: [0, "Original unit price cannot be negative"],
    },

    unitPrice: {
      type: Number,
      required: [true, "Unit price is required"],
      min: [0, "Unit price cannot be negative"],
    },

    unitDiscount: {
      type: Number,
      default: 0,
      min: [0, "Unit discount cannot be negative"],
    },

    itemSubtotal: {
      type: Number,
      required: [true, "Item subtotal is required"],
      min: [0, "Item subtotal cannot be negative"],
    },

    itemDiscount: {
      type: Number,
      default: 0,
      min: [0, "Item discount cannot be negative"],
    },

    taxPercentage: {
      type: Number,
      default: 0,
      min: [0, "Tax percentage cannot be negative"],
      max: [100, "Tax percentage cannot exceed 100"],
    },

    taxAmount: {
      type: Number,
      default: 0,
      min: [0, "Tax amount cannot be negative"],
    },

    totalPrice: {
      type: Number,
      required: [true, "Total item price is required"],
      min: [0, "Total item price cannot be negative"],
    },

    /*
    |--------------------------------------------------------------------------
    | Customization Snapshot
    |--------------------------------------------------------------------------
    |
    | Stored as a snapshot so later menu changes cannot alter the
    | customer's historical order.
    |
    */

    customization: {
      selections: [
        {
          groupName: {
            type: String,
            trim: true,
            maxlength: 100,
          },

          optionName: {
            type: String,
            trim: true,
            maxlength: 100,
          },

          additionalPrice: {
            type: Number,
            default: 0,
            min: 0,
          },
        },
      ],

      note: {
        type: String,
        trim: true,
        maxlength: 500,
        default: null,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Special Instructions
    |--------------------------------------------------------------------------
    */

    specialInstructions: {
      type: String,
      trim: true,
      maxlength: 500,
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

orderItemSchema.index({
  order: 1,
});

orderItemSchema.index({
  food: 1,
  createdAt: -1,
});

orderItemSchema.index({
  restaurant: 1,
  createdAt: -1,
});

/*
|--------------------------------------------------------------------------
| Validate Price Relationships
|--------------------------------------------------------------------------
*/

orderItemSchema.pre("validate", function (next) {
  /*
  |--------------------------------------------------------------------------
  | Selling Price Cannot Exceed Original Price
  |--------------------------------------------------------------------------
  */

  if (
    this.unitPrice >
    this.originalUnitPrice
  ) {
    return next(
      new Error(
        `Selling price cannot exceed original price for "${this.name}".`
      )
    );
  }

  /*
  |--------------------------------------------------------------------------
  | Unit Discount
  |--------------------------------------------------------------------------
  */

  const calculatedUnitDiscount =
    Math.max(
      0,
      this.originalUnitPrice -
        this.unitPrice
    );

  if (
    Math.abs(
      this.unitDiscount -
        calculatedUnitDiscount
    ) > 0.01
  ) {
    this.unitDiscount =
      Number(
        calculatedUnitDiscount.toFixed(2)
      );
  }

  /*
  |--------------------------------------------------------------------------
  | Item Subtotal
  |--------------------------------------------------------------------------
  */

  const expectedSubtotal =
    this.unitPrice *
    this.quantity;

  if (
    Math.abs(
      this.itemSubtotal -
        expectedSubtotal
    ) > 0.01
  ) {
    this.itemSubtotal =
      Number(
        expectedSubtotal.toFixed(2)
      );
  }

  /*
  |--------------------------------------------------------------------------
  | Item Discount
  |--------------------------------------------------------------------------
  */

  const expectedItemDiscount =
    this.unitDiscount *
    this.quantity;

  if (
    Math.abs(
      this.itemDiscount -
        expectedItemDiscount
    ) > 0.01
  ) {
    this.itemDiscount =
      Number(
        expectedItemDiscount.toFixed(2)
      );
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Calculate Tax
|--------------------------------------------------------------------------
*/

orderItemSchema.methods.calculateTax =
  function () {
    const tax =
      (this.itemSubtotal *
        this.taxPercentage) /
      100;

    this.taxAmount = Number(
      Math.max(0, tax).toFixed(2)
    );

    return this.taxAmount;
  };

/*
|--------------------------------------------------------------------------
| Calculate Final Price
|--------------------------------------------------------------------------
*/

orderItemSchema.methods.calculateTotal =
  function () {
    const tax =
      this.taxAmount || 0;

    this.totalPrice = Number(
      (
        this.itemSubtotal +
        tax
      ).toFixed(2)
    );

    return this.totalPrice;
  };

/*
|--------------------------------------------------------------------------
| Get Total Discount
|--------------------------------------------------------------------------
*/

orderItemSchema.methods.getTotalDiscount =
  function () {
    return Number(
      Math.max(
        0,
        this.itemDiscount
      ).toFixed(2)
    );
  };

/*
|--------------------------------------------------------------------------
| Safe Object
|--------------------------------------------------------------------------
*/

orderItemSchema.methods.toSafeObject =
  function () {
    const item = this.toObject();

    delete item.__v;

    return item;
  };

/*
|--------------------------------------------------------------------------
| Model
|--------------------------------------------------------------------------
*/

const OrderItem = mongoose.model(
  "OrderItem",
  orderItemSchema
);

module.exports = OrderItem;