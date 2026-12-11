const mongoose = require("mongoose");

/*
|--------------------------------------------------------------------------
| Category Schema
|--------------------------------------------------------------------------
|
| Categories organize food items for customers, restaurants,
| search, filtering, recommendations, and the CraveCraft AI assistant.
|
*/

const categorySchema = new mongoose.Schema(
  {
    /*
    |--------------------------------------------------------------------------
    | Basic Information
    |--------------------------------------------------------------------------
    */

    name: {
      type: String,
      required: [true, "Category name is required"],
      trim: true,
      minlength: [
        2,
        "Category name must contain at least 2 characters",
      ],
      maxlength: [
        100,
        "Category name cannot exceed 100 characters",
      ],
    },

    slug: {
      type: String,
      required: [true, "Category slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
      index: true,
    },

    description: {
      type: String,
      trim: true,
      maxlength: [
        500,
        "Category description cannot exceed 500 characters",
      ],
      default: "",
    },

    /*
    |--------------------------------------------------------------------------
    | Category Image
    |--------------------------------------------------------------------------
    */

    image: {
      type: String,
      trim: true,
      default: null,
    },

    icon: {
      type: String,
      trim: true,
      maxlength: 100,
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | Parent Category
    |--------------------------------------------------------------------------
    |
    | Allows hierarchical categories.
    |
    | Example:
    |
    | Main Course
    |    └── Biryani
    |         └── Chicken Biryani
    |
    */

    parentCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Restaurant Scope
    |--------------------------------------------------------------------------
    |
    | null means the category is available globally.
    |
    | If restaurant is specified, it becomes a restaurant-specific
    | category.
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
    | Display Settings
    |--------------------------------------------------------------------------
    */

    displayOrder: {
      type: Number,
      default: 0,
      min: [
        0,
        "Display order cannot be negative",
      ],
    },

    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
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
    | Search / AI Metadata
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

    keywords: [
      {
        type: String,
        trim: true,
        lowercase: true,
        maxlength: 100,
      },
    ],

    /*
    |--------------------------------------------------------------------------
    | Statistics
    |--------------------------------------------------------------------------
    */

    statistics: {
      foodCount: {
        type: Number,
        default: 0,
        min: 0,
      },

      orderCount: {
        type: Number,
        default: 0,
        min: 0,
      },

      popularityScore: {
        type: Number,
        default: 0,
        min: 0,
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

categorySchema.index({
  slug: 1,
  isActive: 1,
});

categorySchema.index({
  parentCategory: 1,
  displayOrder: 1,
});

categorySchema.index({
  restaurant: 1,
  isActive: 1,
  displayOrder: 1,
});

categorySchema.index({
  isFeatured: 1,
  displayOrder: 1,
});

categorySchema.index({
  name: "text",
  description: "text",
  tags: "text",
  keywords: "text",
});

/*
|--------------------------------------------------------------------------
| Normalize Name
|--------------------------------------------------------------------------
*/

categorySchema.pre("validate", function (next) {
  if (this.name) {
    this.name = this.name.trim();
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Generate Slug
|--------------------------------------------------------------------------
|
| Slug uniqueness is enforced by MongoDB.
| Collision handling should be performed in the service layer.
|
*/

categorySchema.pre("validate", function (next) {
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
| Prevent Invalid Parent Reference
|--------------------------------------------------------------------------
*/

categorySchema.pre("validate", async function (next) {
  if (
    !this.parentCategory ||
    !this.isModified("parentCategory")
  ) {
    return next();
  }

  if (
    this._id &&
    this.parentCategory.equals(this._id)
  ) {
    return next(
      new Error(
        "A category cannot be its own parent."
      )
    );
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Category Scope Helper
|--------------------------------------------------------------------------
*/

categorySchema.methods.isGlobal = function () {
  return !this.restaurant;
};

/*
|--------------------------------------------------------------------------
| Active Category Helper
|--------------------------------------------------------------------------
*/

categorySchema.methods.isAvailable = function () {
  return this.isActive;
};

/*
|--------------------------------------------------------------------------
| Safe Object
|--------------------------------------------------------------------------
*/

categorySchema.methods.toSafeObject = function () {
  const category = this.toObject();

  delete category.__v;

  return category;
};

/*
|--------------------------------------------------------------------------
| Model
|--------------------------------------------------------------------------
*/

const Category = mongoose.model(
  "Category",
  categorySchema
);

module.exports = Category;