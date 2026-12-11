const mongoose = require("mongoose");

/*
|--------------------------------------------------------------------------
| Food Schema
|--------------------------------------------------------------------------
|
| Stores individual food/menu items offered by restaurants.
|
*/

const foodSchema = new mongoose.Schema(
  {
    /*
    |--------------------------------------------------------------------------
    | Restaurant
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
    | Basic Food Information
    |--------------------------------------------------------------------------
    */

    name: {
      type: String,
      required: [true, "Food name is required"],
      trim: true,
      minlength: [2, "Food name must contain at least 2 characters"],
      maxlength: [150, "Food name cannot exceed 150 characters"],
    },

    slug: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 180,
      index: true,
    },

    description: {
      type: String,
      trim: true,
      maxlength: [
        1000,
        "Food description cannot exceed 1000 characters",
      ],
      default: "",
    },

    /*
    |--------------------------------------------------------------------------
    | Category
    |--------------------------------------------------------------------------
    */

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Food category is required"],
      index: true,
    },

    subCategory: {
      type: String,
      trim: true,
      maxlength: 100,
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | Images
    |--------------------------------------------------------------------------
    */

    image: {
      type: String,
      trim: true,
      default: null,
    },

    images: [
      {
        type: String,
        trim: true,
      },
    ],

    /*
    |--------------------------------------------------------------------------
    | Pricing
    |--------------------------------------------------------------------------
    */

    pricing: {
      originalPrice: {
        type: Number,
        required: [true, "Original price is required"],
        min: [0, "Original price cannot be negative"],
      },

      sellingPrice: {
        type: Number,
        required: [true, "Selling price is required"],
        min: [0, "Selling price cannot be negative"],
      },

      discountPercentage: {
        type: Number,
        default: 0,
        min: [0, "Discount cannot be negative"],
        max: [100, "Discount cannot exceed 100"],
      },

      taxPercentage: {
        type: Number,
        default: 0,
        min: [0, "Tax percentage cannot be negative"],
        max: [100, "Tax percentage cannot exceed 100"],
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Food Type
    |--------------------------------------------------------------------------
    */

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
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Dietary Information
    |--------------------------------------------------------------------------
    */

    dietaryTags: [
      {
        type: String,
        trim: true,
        lowercase: true,
        maxlength: 50,
      },
    ],

    allergens: [
      {
        type: String,
        trim: true,
        lowercase: true,
        maxlength: 50,
      },
    ],

    /*
    |--------------------------------------------------------------------------
    | Availability
    |--------------------------------------------------------------------------
    */

    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Preparation
    |--------------------------------------------------------------------------
    */

    preparationTimeMinutes: {
      type: Number,
      default: 20,
      min: [1, "Preparation time must be at least 1 minute"],
      max: [
        600,
        "Preparation time cannot exceed 600 minutes",
      ],
    },

    /*
    |--------------------------------------------------------------------------
    | Customization
    |--------------------------------------------------------------------------
    */

    customizable: {
      type: Boolean,
      default: false,
    },

    customizationOptions: [
      {
        name: {
          type: String,
          required: true,
          trim: true,
          maxlength: 100,
        },

        options: [
          {
            name: {
              type: String,
              required: true,
              trim: true,
              maxlength: 100,
            },

            additionalPrice: {
              type: Number,
              default: 0,
              min: 0,
            },

            isAvailable: {
              type: Boolean,
              default: true,
            },
          },
        ],
      },
    ],

    /*
    |--------------------------------------------------------------------------
    | Portion Information
    |--------------------------------------------------------------------------
    */

    portion: {
      type: String,
      trim: true,
      maxlength: 100,
      default: null,
    },

    servingSize: {
      type: Number,
      min: 0,
      default: null,
    },

    servingUnit: {
      type: String,
      enum: [
        "g",
        "kg",
        "ml",
        "l",
        "piece",
        "plate",
        "box",
        "serving",
      ],
      default: "serving",
    },

    /*
    |--------------------------------------------------------------------------
    | Nutrition
    |--------------------------------------------------------------------------
    */

    nutrition: {
      calories: {
        type: Number,
        min: 0,
        default: null,
      },

      protein: {
        type: Number,
        min: 0,
        default: null,
      },

      carbohydrates: {
        type: Number,
        min: 0,
        default: null,
      },

      fat: {
        type: Number,
        min: 0,
        default: null,
      },

      fiber: {
        type: Number,
        min: 0,
        default: null,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Rating
    |--------------------------------------------------------------------------
    */

    rating: {
      average: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
      },

      count: {
        type: Number,
        default: 0,
        min: 0,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Popularity
    |--------------------------------------------------------------------------
    */

    statistics: {
      totalOrders: {
        type: Number,
        default: 0,
        min: 0,
      },

      totalQuantitySold: {
        type: Number,
        default: 0,
        min: 0,
      },

      favoriteCount: {
        type: Number,
        default: 0,
        min: 0,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Search / AI Tags
    |--------------------------------------------------------------------------
    */

    tags: [
      {
        type: String,
        trim: true,
        lowercase: true,
        maxlength: 50,
      },
    ],

    /*
    |--------------------------------------------------------------------------
    | Display Settings
    |--------------------------------------------------------------------------
    */

    isFeatured: {
      type: Boolean,
      default: false,
    },

    displayOrder: {
      type: Number,
      default: 0,
      min: 0,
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

foodSchema.index({
  restaurant: 1,
  category: 1,
  isActive: 1,
});

foodSchema.index({
  restaurant: 1,
  isAvailable: 1,
});

foodSchema.index({
  foodType: 1,
});

foodSchema.index({
  "pricing.sellingPrice": 1,
});

foodSchema.index({
  "rating.average": -1,
});

foodSchema.index({
  isFeatured: 1,
  displayOrder: 1,
});

foodSchema.index({
  name: "text",
  description: "text",
  dietaryTags: "text",
  tags: "text",
});

/*
|--------------------------------------------------------------------------
| Validate Pricing
|--------------------------------------------------------------------------
*/

foodSchema.pre("validate", function (next) {
  const pricing = this.pricing;

  if (!pricing) {
    return next();
  }

  if (
    pricing.sellingPrice >
    pricing.originalPrice
  ) {
    return next(
      new Error(
        "Selling price cannot be greater than original price."
      )
    );
  }

  const calculatedDiscount =
    pricing.originalPrice > 0
      ? ((pricing.originalPrice -
          pricing.sellingPrice) /
          pricing.originalPrice) *
        100
      : 0;

  const roundedDiscount = Number(
    calculatedDiscount.toFixed(2)
  );

  if (
    Math.abs(
      pricing.discountPercentage -
        roundedDiscount
    ) > 0.01
  ) {
    pricing.discountPercentage =
      roundedDiscount;
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Validate Rating
|--------------------------------------------------------------------------
*/

foodSchema.pre("validate", function (next) {
  if (
    this.rating.count === 0 &&
    this.rating.average !== 0
  ) {
    return next(
      new Error(
        "Food rating average must be 0 when rating count is 0."
      )
    );
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Generate Slug
|--------------------------------------------------------------------------
*/

foodSchema.pre("validate", function (next) {
  if (this.name && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Availability Helper
|--------------------------------------------------------------------------
*/

foodSchema.methods.isOrderable = function () {
  return (
    this.isActive &&
    this.isAvailable
  );
};

/*
|--------------------------------------------------------------------------
| Discount Helper
|--------------------------------------------------------------------------
*/

foodSchema.methods.getDiscountAmount = function () {
  return Math.max(
    0,
    this.pricing.originalPrice -
      this.pricing.sellingPrice
  );
};

/*
|--------------------------------------------------------------------------
| Safe Food Object
|--------------------------------------------------------------------------
*/

foodSchema.methods.toSafeObject = function () {
  const food = this.toObject();

  delete food.__v;

  return food;
};

/*
|--------------------------------------------------------------------------
| Model
|--------------------------------------------------------------------------
*/

const Food = mongoose.model(
  "Food",
  foodSchema
);

module.exports = Food;