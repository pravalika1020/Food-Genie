const mongoose = require("mongoose");

/*
|--------------------------------------------------------------------------
| Reusable Validators
|--------------------------------------------------------------------------
*/

const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;
const INDIAN_PINCODE_REGEX = /^[1-9][0-9]{5}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

/*
|--------------------------------------------------------------------------
| Normalize Indian Phone Number
|--------------------------------------------------------------------------
|
| Accepts:
| 9876543210
| +919876543210
| 919876543210
|
| Stores:
| 9876543210
|
*/

const normalizePhone = (value) => {
  if (value === undefined || value === null) {
    return value;
  }

  let phone = String(value).trim();

  phone = phone.replace(/[\s()-]/g, "");

  if (phone.startsWith("+91")) {
    phone = phone.slice(3);
  } else if (phone.startsWith("91") && phone.length === 12) {
    phone = phone.slice(2);
  }

  return phone;
};

/*
|--------------------------------------------------------------------------
| Normalize Email
|--------------------------------------------------------------------------
*/

const normalizeEmail = (value) => {
  if (value === undefined || value === null) {
    return value;
  }

  return String(value).trim().toLowerCase();
};

/*
|--------------------------------------------------------------------------
| Validate GeoJSON Coordinates
|--------------------------------------------------------------------------
|
| GeoJSON Point coordinates must be:
|
| [longitude, latitude]
|
*/

const isValidCoordinates = (coordinates) => {
  if (!Array.isArray(coordinates)) {
    return false;
  }

  if (coordinates.length !== 2) {
    return false;
  }

  const [longitude, latitude] = coordinates;

  if (
    typeof longitude !== "number" ||
    typeof latitude !== "number"
  ) {
    return false;
  }

  if (
    !Number.isFinite(longitude) ||
    !Number.isFinite(latitude)
  ) {
    return false;
  }

  return (
    longitude >= -180 &&
    longitude <= 180 &&
    latitude >= -90 &&
    latitude <= 90
  );
};

/*
|--------------------------------------------------------------------------
| Operating Day Schema
|--------------------------------------------------------------------------
*/

const operatingDaySchema = new mongoose.Schema(
  {
    open: {
      type: String,
      default: "09:00",
      validate: {
        validator: (value) => TIME_REGEX.test(value),
        message: "Opening time must use HH:mm format",
      },
    },

    close: {
      type: String,
      default: "23:00",
      validate: {
        validator: (value) => TIME_REGEX.test(value),
        message: "Closing time must use HH:mm format",
      },
    },

    isClosed: {
      type: Boolean,
      default: false,
    },
  },
  {
    _id: false,
  }
);

/*
|--------------------------------------------------------------------------
| Restaurant Schema
|--------------------------------------------------------------------------
*/

const restaurantSchema = new mongoose.Schema(
  {
    /*
    |--------------------------------------------------------------------------
    | Basic Information
    |--------------------------------------------------------------------------
    */

    name: {
      type: String,
      required: [true, "Restaurant name is required"],
      trim: true,
      minlength: [2, "Restaurant name must contain at least 2 characters"],
      maxlength: [150, "Restaurant name cannot exceed 150 characters"],
    },

    slug: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      index: true,
      maxlength: 180,
    },

    description: {
      type: String,
      trim: true,
      maxlength: [
        1000,
        "Restaurant description cannot exceed 1000 characters",
      ],
      default: "",
    },

    /*
    |--------------------------------------------------------------------------
    | Restaurant Owner
    |--------------------------------------------------------------------------
    */

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Restaurant owner is required"],
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Images
    |--------------------------------------------------------------------------
    */

    logo: {
      type: String,
      trim: true,
      default: null,
    },

    coverImage: {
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
    | Cuisine Information
    |--------------------------------------------------------------------------
    */

    cuisines: [
      {
        type: String,
        trim: true,
        lowercase: true,
        maxlength: 50,
      },
    ],

    /*
    |--------------------------------------------------------------------------
    | Contact Information
    |--------------------------------------------------------------------------
    */

    phone: {
      type: String,
      trim: true,
      set: normalizePhone,
      validate: {
        validator: (value) =>
          value === undefined ||
          value === null ||
          INDIAN_PHONE_REGEX.test(value),
        message: "Please provide a valid Indian mobile number",
      },
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      set: normalizeEmail,
      maxlength: 150,
      validate: {
        validator: (value) =>
          value === undefined ||
          value === null ||
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        message: "Please provide a valid email address",
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Restaurant Address
    |--------------------------------------------------------------------------
    */

    address: {
      houseNumber: {
        type: String,
        trim: true,
        maxlength: 100,
      },

      buildingName: {
        type: String,
        trim: true,
        maxlength: 150,
        default: null,
      },

      street: {
        type: String,
        trim: true,
        maxlength: 200,
      },

      area: {
        type: String,
        trim: true,
        maxlength: 150,
      },

      landmark: {
        type: String,
        trim: true,
        maxlength: 200,
        default: null,
      },

      city: {
        type: String,
        required: [true, "Restaurant city is required"],
        trim: true,
        maxlength: 100,
      },

      state: {
        type: String,
        required: [true, "Restaurant state is required"],
        trim: true,
        maxlength: 100,
      },

      pincode: {
        type: String,
        trim: true,
        validate: {
          validator: (value) =>
            value === undefined ||
            value === null ||
            INDIAN_PINCODE_REGEX.test(value),
          message: "Please provide a valid Indian pincode",
        },
      },

      country: {
        type: String,
        default: "India",
        trim: true,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Restaurant Location
    |--------------------------------------------------------------------------
    |
    | GeoJSON Point:
    |
    | {
    |   type: "Point",
    |   coordinates: [longitude, latitude]
    | }
    |
    */

    location: {
      type: {
        type: String,
        enum: {
          values: ["Point"],
          message: "Restaurant location type must be Point",
        },
        default: "Point",
      },

      coordinates: {
        type: [Number],
        default: undefined,
        validate: {
          validator: isValidCoordinates,
          message:
            "Coordinates must be [longitude, latitude] with valid numeric ranges",
        },
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Operating Hours
    |--------------------------------------------------------------------------
    */

    operatingHours: {
      monday: {
        type: operatingDaySchema,
        default: () => ({}),
      },

      tuesday: {
        type: operatingDaySchema,
        default: () => ({}),
      },

      wednesday: {
        type: operatingDaySchema,
        default: () => ({}),
      },

      thursday: {
        type: operatingDaySchema,
        default: () => ({}),
      },

      friday: {
        type: operatingDaySchema,
        default: () => ({}),
      },

      saturday: {
        type: operatingDaySchema,
        default: () => ({}),
      },

      sunday: {
        type: operatingDaySchema,
        default: () => ({}),
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Restaurant Status
    |--------------------------------------------------------------------------
    */

    isOpen: {
      type: Boolean,
      default: false,
      index: true,
    },

    isAcceptingOrders: {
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
    | Admin Approval
    |--------------------------------------------------------------------------
    */

    approvalStatus: {
      type: String,
      enum: {
        values: [
          "pending",
          "approved",
          "rejected",
          "suspended",
        ],
        message: "Invalid restaurant approval status",
      },
      default: "pending",
      index: true,
    },

    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | Restaurant Rating
    |--------------------------------------------------------------------------
    */

    rating: {
      average: {
        type: Number,
        default: 0,
        min: [0, "Rating cannot be negative"],
        max: [5, "Rating cannot exceed 5"],
        set: (value) => {
          if (value === null || value === undefined) {
            return value;
          }

          return Number(Number(value).toFixed(2));
        },
      },

      count: {
        type: Number,
        default: 0,
        min: [0, "Rating count cannot be negative"],
        set: (value) => Math.max(0, Math.floor(Number(value) || 0)),
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Delivery Configuration
    |--------------------------------------------------------------------------
    */

    delivery: {
      minimumOrderAmount: {
        type: Number,
        default: 0,
        min: [0, "Minimum order amount cannot be negative"],
      },

      estimatedDeliveryTime: {
        type: Number,
        default: 30,
        min: [1, "Estimated delivery time must be at least 1 minute"],
        max: [300, "Estimated delivery time cannot exceed 300 minutes"],
      },

      deliveryRadiusKm: {
        type: Number,
        default: 5,
        min: [0, "Delivery radius cannot be negative"],
        max: [100, "Delivery radius cannot exceed 100 km"],
      },

      acceptsDelivery: {
        type: Boolean,
        default: true,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Restaurant Features
    |--------------------------------------------------------------------------
    */

    features: {
      pureVeg: {
        type: Boolean,
        default: false,
      },

      hasParking: {
        type: Boolean,
        default: false,
      },

      acceptsReservations: {
        type: Boolean,
        default: false,
      },

      takeawayAvailable: {
        type: Boolean,
        default: true,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Offers
    |--------------------------------------------------------------------------
    */

    offers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Offer",
      },
    ],

    /*
    |--------------------------------------------------------------------------
    | Search Tags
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
    | Restaurant Statistics
    |--------------------------------------------------------------------------
    |
    | These fields should be modified only by trusted backend services.
    |
    */

    statistics: {
      totalOrders: {
        type: Number,
        default: 0,
        min: 0,
        set: (value) =>
          Math.max(0, Math.floor(Number(value) || 0)),
      },

      completedOrders: {
        type: Number,
        default: 0,
        min: 0,
        set: (value) =>
          Math.max(0, Math.floor(Number(value) || 0)),
      },

      cancelledOrders: {
        type: Number,
        default: 0,
        min: 0,
        set: (value) =>
          Math.max(0, Math.floor(Number(value) || 0)),
      },

      totalRevenue: {
        type: Number,
        default: 0,
        min: 0,
        set: (value) => {
          const number = Number(value);

          if (!Number.isFinite(number)) {
            return 0;
          }

          return Math.max(
            0,
            Number(number.toFixed(2))
          );
        },
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Verification
    |--------------------------------------------------------------------------
    */

    verification: {
      isVerified: {
        type: Boolean,
        default: false,
      },

      verifiedAt: {
        type: Date,
        default: null,
      },

      verifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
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

restaurantSchema.index({
  location: "2dsphere",
});

restaurantSchema.index({
  owner: 1,
  isActive: 1,
});

restaurantSchema.index({
  approvalStatus: 1,
  isActive: 1,
});

restaurantSchema.index({
  city: 1,
  "address.area": 1,
});

restaurantSchema.index({
  cuisines: 1,
});

restaurantSchema.index({
  "rating.average": -1,
});

restaurantSchema.index({
  isOpen: 1,
  isAcceptingOrders: 1,
});

restaurantSchema.index({
  name: "text",
  description: "text",
  cuisines: "text",
  tags: "text",
});

/*
|--------------------------------------------------------------------------
| Generate Initial Slug
|--------------------------------------------------------------------------
|
| Unique slug collision handling belongs in the restaurant service.
| The schema only generates the base slug.
|
*/

restaurantSchema.pre("validate", function (next) {
  if (this.isNew && this.name && !this.slug) {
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
| Validate Statistics Consistency
|--------------------------------------------------------------------------
*/

restaurantSchema.pre("validate", function (next) {
  const statistics = this.statistics;

  if (!statistics) {
    return next();
  }

  if (
    statistics.completedOrders >
    statistics.totalOrders
  ) {
    return next(
      new Error(
        "Completed orders cannot exceed total orders."
      )
    );
  }

  if (
    statistics.cancelledOrders >
    statistics.totalOrders
  ) {
    return next(
      new Error(
        "Cancelled orders cannot exceed total orders."
      )
    );
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Validate Rating Consistency
|--------------------------------------------------------------------------
*/

restaurantSchema.pre("validate", function (next) {
  const rating = this.rating;

  if (!rating) {
    return next();
  }

  if (rating.count === 0 && rating.average !== 0) {
    return next(
      new Error(
        "Rating average must be 0 when rating count is 0."
      )
    );
  }

  if (
    rating.average < 0 ||
    rating.average > 5
  ) {
    return next(
      new Error(
        "Rating average must be between 0 and 5."
      )
    );
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Check Basic Restaurant Availability
|--------------------------------------------------------------------------
|
| This checks whether the restaurant itself can accept an order.
| It does NOT check whether delivery is possible to a particular
| customer address.
|
*/

restaurantSchema.methods.canAcceptOrders = function () {
  return (
    this.isActive &&
    this.approvalStatus === "approved" &&
    this.isOpen &&
    this.isAcceptingOrders
  );
};

/*
|--------------------------------------------------------------------------
| Check Delivery Availability
|--------------------------------------------------------------------------
|
| This separately checks whether the restaurant can deliver to
| a particular distance.
|
*/

restaurantSchema.methods.canDeliverTo = function (
  distanceKm
) {
  if (!this.canAcceptOrders()) {
    return false;
  }

  if (!this.delivery.acceptsDelivery) {
    return false;
  }

  if (
    typeof distanceKm !== "number" ||
    !Number.isFinite(distanceKm) ||
    distanceKm < 0
  ) {
    return false;
  }

  return (
    distanceKm <=
    this.delivery.deliveryRadiusKm
  );
};

/*
|--------------------------------------------------------------------------
| Check Takeaway Availability
|--------------------------------------------------------------------------
*/

restaurantSchema.methods.canAcceptTakeaway = function () {
  return (
    this.isActive &&
    this.approvalStatus === "approved" &&
    this.isOpen &&
    this.isAcceptingOrders &&
    this.features.takeawayAvailable
  );
};

/*
|--------------------------------------------------------------------------
| Overall Order Availability
|--------------------------------------------------------------------------
|
| delivery:
|   checks restaurant + delivery radius
|
| takeaway:
|   checks restaurant + takeaway availability
|
*/

restaurantSchema.methods.getOrderAvailability = function ({
  type = "delivery",
  distanceKm = null,
} = {}) {
  if (type === "takeaway") {
    return {
      available: this.canAcceptTakeaway(),
      type: "takeaway",
    };
  }

  if (type === "delivery") {
    return {
      available: this.canDeliverTo(distanceKm),
      type: "delivery",
      distanceKm,
      deliveryRadiusKm:
        this.delivery.deliveryRadiusKm,
    };
  }

  return {
    available: false,
    type,
    reason: "Unsupported order type",
  };
};

/*
|--------------------------------------------------------------------------
| Safe Restaurant Object
|--------------------------------------------------------------------------
*/

restaurantSchema.methods.toSafeObject = function () {
  const restaurant = this.toObject();

  delete restaurant.__v;

  return restaurant;
};

/*
|--------------------------------------------------------------------------
| Model
|--------------------------------------------------------------------------
*/

const Restaurant = mongoose.model(
  "Restaurant",
  restaurantSchema
);

module.exports = Restaurant;