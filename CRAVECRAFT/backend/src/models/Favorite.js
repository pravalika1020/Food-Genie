const mongoose = require("mongoose");

/*
|--------------------------------------------------------------------------
| Favorite Schema
|--------------------------------------------------------------------------
|
| Stores foods and restaurants saved by customers.
|
| A single Favorite document represents one saved item.
|
| Examples:
|
| User A → Restaurant X
| User A → Food Y
|
| The unique indexes below prevent duplicate favorites.
|
*/

const favoriteSchema = new mongoose.Schema(
  {
    /*
    |--------------------------------------------------------------------------
    | Customer
    |--------------------------------------------------------------------------
    */

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Favorite user is required"],
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Favorite Type
    |--------------------------------------------------------------------------
    */

    type: {
      type: String,
      enum: {
        values: [
          "restaurant",
          "food",
        ],
        message: "Invalid favorite type",
      },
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
      default: null,
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Food
    |--------------------------------------------------------------------------
    */

    food: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Food",
      default: null,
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
    | Optional Customer Note
    |--------------------------------------------------------------------------
    */

    note: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

/*
|--------------------------------------------------------------------------
| Unique Favorite Indexes
|--------------------------------------------------------------------------
|
| MongoDB partial indexes are used so that:
|
| User + Restaurant
| and
| User + Food
|
| can each be unique without conflicting with null values.
|
*/

favoriteSchema.index(
  {
    user: 1,
    restaurant: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      restaurant: {
        $type: "objectId",
      },
    },
  }
);

favoriteSchema.index(
  {
    user: 1,
    food: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      food: {
        $type: "objectId",
      },
    },
  }
);

/*
|--------------------------------------------------------------------------
| General Query Index
|--------------------------------------------------------------------------
*/

favoriteSchema.index({
  user: 1,
  type: 1,
  isActive: 1,
  createdAt: -1,
});

/*
|--------------------------------------------------------------------------
| Validate Favorite Target
|--------------------------------------------------------------------------
*/

favoriteSchema.pre("validate", function (next) {
  /*
  |--------------------------------------------------------------------------
  | Restaurant Favorite
  |--------------------------------------------------------------------------
  */

  if (
    this.type === "restaurant"
  ) {
    if (!this.restaurant) {
      return next(
        new Error(
          "Restaurant is required for a restaurant favorite."
        )
      );
    }

    this.food = null;
  }

  /*
  |--------------------------------------------------------------------------
  | Food Favorite
  |--------------------------------------------------------------------------
  */

  if (this.type === "food") {
    if (!this.food) {
      return next(
        new Error(
          "Food is required for a food favorite."
        )
      );
    }

    this.restaurant = null;
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Check Target
|--------------------------------------------------------------------------
*/

favoriteSchema.methods.getTarget =
  function () {
    if (
      this.type === "restaurant"
    ) {
      return this.restaurant;
    }

    if (this.type === "food") {
      return this.food;
    }

    return null;
  };

/*
|--------------------------------------------------------------------------
| Check Active State
|--------------------------------------------------------------------------
*/

favoriteSchema.methods.isSaved =
  function () {
    return this.isActive === true;
  };

/*
|--------------------------------------------------------------------------
| Deactivate Favorite
|--------------------------------------------------------------------------
|
| Soft deletion is useful because the customer can save the same
| restaurant/food again without leaving unnecessary historical records.
|
*/

favoriteSchema.methods.remove =
  function () {
    this.isActive = false;

    return this;
  };

/*
|--------------------------------------------------------------------------
| Restore Favorite
|--------------------------------------------------------------------------
*/

favoriteSchema.methods.restore =
  function () {
    this.isActive = true;

    return this;
  };

/*
|--------------------------------------------------------------------------
| Safe Object
|--------------------------------------------------------------------------
*/

favoriteSchema.methods.toSafeObject =
  function () {
    const favorite =
      this.toObject();

    delete favorite.__v;

    return favorite;
  };

/*
|--------------------------------------------------------------------------
| Model
|--------------------------------------------------------------------------
*/

const Favorite = mongoose.model(
  "Favorite",
  favoriteSchema
);

module.exports = Favorite;