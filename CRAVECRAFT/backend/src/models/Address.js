const mongoose = require("mongoose");

/*
|--------------------------------------------------------------------------
| Address Schema
|--------------------------------------------------------------------------
|
| Stores customer delivery addresses used during food ordering.
|
*/

const addressSchema = new mongoose.Schema(
  {
    /*
    |--------------------------------------------------------------------------
    | Customer
    |--------------------------------------------------------------------------
    */

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Address Type
    |--------------------------------------------------------------------------
    */

    type: {
      type: String,
      enum: {
        values: ["home", "work", "other"],
        message: "Address type must be home, work, or other",
      },
      default: "home",
    },

    label: {
      type: String,
      trim: true,
      maxlength: [50, "Address label cannot exceed 50 characters"],
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | Recipient Information
    |--------------------------------------------------------------------------
    */

    recipientName: {
      type: String,
      required: [true, "Recipient name is required"],
      trim: true,
      minlength: [2, "Recipient name must contain at least 2 characters"],
      maxlength: [100, "Recipient name cannot exceed 100 characters"],
    },

    recipientPhone: {
      type: String,
      required: [true, "Recipient phone number is required"],
      trim: true,
      match: [
        /^[6-9]\d{9}$/,
        "Please provide a valid Indian mobile number",
      ],
    },

    /*
    |--------------------------------------------------------------------------
    | Address Details
    |--------------------------------------------------------------------------
    */

    houseNumber: {
      type: String,
      required: [true, "House or building number is required"],
      trim: true,
      maxlength: [100, "House number cannot exceed 100 characters"],
    },

    buildingName: {
      type: String,
      trim: true,
      maxlength: [150, "Building name cannot exceed 150 characters"],
      default: null,
    },

    street: {
      type: String,
      required: [true, "Street or road is required"],
      trim: true,
      maxlength: [200, "Street cannot exceed 200 characters"],
    },

    area: {
      type: String,
      required: [true, "Area is required"],
      trim: true,
      maxlength: [150, "Area cannot exceed 150 characters"],
    },

    landmark: {
      type: String,
      trim: true,
      maxlength: [200, "Landmark cannot exceed 200 characters"],
      default: null,
    },

    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
      maxlength: [100, "City cannot exceed 100 characters"],
    },

    state: {
      type: String,
      required: [true, "State is required"],
      trim: true,
      maxlength: [100, "State cannot exceed 100 characters"],
    },

    pincode: {
      type: String,
      required: [true, "Pincode is required"],
      trim: true,
      match: [
        /^[1-9][0-9]{5}$/,
        "Please provide a valid Indian pincode",
      ],
    },

    country: {
      type: String,
      trim: true,
      default: "India",
    },

    /*
    |--------------------------------------------------------------------------
    | Location Coordinates
    |--------------------------------------------------------------------------
    |
    | GeoJSON format:
    | [longitude, latitude]
    |
    */

    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },

      coordinates: {
        type: [Number],
        default: undefined,

        validate: {
          validator: function (coordinates) {
            if (!coordinates) {
              return true;
            }

            if (coordinates.length !== 2) {
              return false;
            }

            const [longitude, latitude] = coordinates;

            return (
              longitude >= -180 &&
              longitude <= 180 &&
              latitude >= -90 &&
              latitude <= 90
            );
          },

          message:
            "Location coordinates must be [longitude, latitude]",
        },
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Default Address
    |--------------------------------------------------------------------------
    */

    isDefault: {
      type: Boolean,
      default: false,
    },

    /*
    |--------------------------------------------------------------------------
    | Delivery Instructions
    |--------------------------------------------------------------------------
    */

    deliveryInstructions: {
      type: String,
      trim: true,
      maxlength: [
        500,
        "Delivery instructions cannot exceed 500 characters",
      ],
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | Address Status
    |--------------------------------------------------------------------------
    */

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

/*
|--------------------------------------------------------------------------
| Geospatial Index
|--------------------------------------------------------------------------
|
| Allows nearby restaurant and delivery calculations later.
|
*/

addressSchema.index({
  location: "2dsphere",
});

/*
|--------------------------------------------------------------------------
| Customer Address Index
|--------------------------------------------------------------------------
*/

addressSchema.index({
  user: 1,
  isActive: 1,
});

addressSchema.index({
  user: 1,
  isDefault: 1,
});

/*
|--------------------------------------------------------------------------
| Ensure Only One Default Address Per User
|--------------------------------------------------------------------------
|
| This partial index applies only to active default addresses.
|
*/

addressSchema.index(
  {
    user: 1,
    isDefault: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      isDefault: true,
      isActive: true,
    },
  }
);

/*
|--------------------------------------------------------------------------
| Clean JSON Output
|--------------------------------------------------------------------------
*/

addressSchema.methods.toSafeObject = function () {
  const address = this.toObject();

  delete address.__v;

  return address;
};

/*
|--------------------------------------------------------------------------
| Model
|--------------------------------------------------------------------------
*/

const Address = mongoose.model(
  "Address",
  addressSchema
);

module.exports = Address;