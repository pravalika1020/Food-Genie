const mongoose = require("mongoose");

/*
|--------------------------------------------------------------------------
| Delivery Partner Schema
|--------------------------------------------------------------------------
|
| Stores CraveCraft delivery partner information.
|
| The actual authentication identity remains in User.js.
| This model contains delivery-specific information.
|
*/

const vehicleSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: [
        "bike",
        "scooter",
        "cycle",
        "car",
        "other",
      ],
      default: "bike",
    },

    make: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    model: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    registrationNumber: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 30,
      default: "",
    },

    color: {
      type: String,
      trim: true,
      maxlength: 50,
      default: "",
    },
  },
  {
    _id: false,
  }
);

const locationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point",
    },

    coordinates: {
      type: [Number],
      default: undefined,

      validate: {
        validator: function (value) {
          if (!value) {
            return true;
          }

          if (
            !Array.isArray(value) ||
            value.length !== 2
          ) {
            return false;
          }

          const [longitude, latitude] =
            value;

          return (
            Number.isFinite(longitude) &&
            Number.isFinite(latitude) &&
            longitude >= -180 &&
            longitude <= 180 &&
            latitude >= -90 &&
            latitude <= 90
          );
        },

        message:
          "Location coordinates must be [longitude, latitude].",
      },
    },
  },
  {
    _id: false,
  }
);

const documentSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: [
        "driving_license",
        "vehicle_rc",
        "aadhaar",
        "pan",
        "insurance",
        "other",
      ],
      required: true,
    },

    documentNumber: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    documentUrl: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    verificationStatus: {
      type: String,
      enum: [
        "pending",
        "verified",
        "rejected",
      ],
      default: "pending",
    },

    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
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
  {
    _id: false,
  }
);

const earningsSchema = new mongoose.Schema(
  {
    totalEarnings: {
      type: Number,
      default: 0,
      min: 0,
    },

    pendingEarnings: {
      type: Number,
      default: 0,
      min: 0,
    },

    withdrawnEarnings: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalDeliveries: {
      type: Number,
      default: 0,
      min: 0,
    },

    completedDeliveries: {
      type: Number,
      default: 0,
      min: 0,
    },

    cancelledDeliveries: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    _id: false,
  }
);

/*
|--------------------------------------------------------------------------
| Main Schema
|--------------------------------------------------------------------------
*/

const deliveryPartnerSchema =
  new mongoose.Schema(
    {
      /*
      |--------------------------------------------------------------------------
      | User Account
      |--------------------------------------------------------------------------
      */

      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [
          true,
          "User reference is required",
        ],
        unique: true,
        index: true,
      },

      /*
      |--------------------------------------------------------------------------
      | Personal Information
      |--------------------------------------------------------------------------
      */

      fullName: {
        type: String,
        required: [
          true,
          "Delivery partner name is required",
        ],
        trim: true,
        minlength: 2,
        maxlength: 100,
      },

      phone: {
        type: String,
        required: true,
        trim: true,
        match: [
          /^[6-9][0-9]{9}$/,
          "Invalid Indian mobile number",
        ],
      },

      profileImage: {
        type: String,
        trim: true,
        default: null,
      },

      /*
      |--------------------------------------------------------------------------
      | Partner Status
      |--------------------------------------------------------------------------
      */

      onboardingStatus: {
        type: String,
        enum: [
          "pending",
          "documents_pending",
          "verification_pending",
          "approved",
          "rejected",
          "suspended",
        ],
        default: "pending",
        index: true,
      },

      isActive: {
        type: Boolean,
        default: true,
        index: true,
      },

      isOnline: {
        type: Boolean,
        default: false,
        index: true,
      },

      isAvailable: {
        type: Boolean,
        default: false,
        index: true,
      },

      /*
      |--------------------------------------------------------------------------
      | Current Delivery
      |--------------------------------------------------------------------------
      */

      currentOrder: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order",
        default: null,
        index: true,
      },

      /*
      |--------------------------------------------------------------------------
      | Vehicle
      |--------------------------------------------------------------------------
      */

      vehicle: {
        type: vehicleSchema,
        default: () => ({}),
      },

      /*
      |--------------------------------------------------------------------------
      | Documents
      |--------------------------------------------------------------------------
      */

      documents: {
        type: [documentSchema],
        default: [],
      },

      /*
      |--------------------------------------------------------------------------
      | Current Location
      |--------------------------------------------------------------------------
      */

      currentLocation: {
        type: locationSchema,
        default: undefined,
      },

      locationUpdatedAt: {
        type: Date,
        default: null,
      },

      /*
      |--------------------------------------------------------------------------
      | Service Area
      |--------------------------------------------------------------------------
      */

      serviceAreas: [
        {
          type: String,
          trim: true,
          maxlength: 100,
        },
      ],

      /*
      |--------------------------------------------------------------------------
      | Earnings
      |--------------------------------------------------------------------------
      */

      earnings: {
        type: earningsSchema,
        default: () => ({}),
      },

      /*
      |--------------------------------------------------------------------------
      | Ratings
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
      | Delivery Statistics
      |--------------------------------------------------------------------------
      */

      statistics: {
        totalOrders: {
          type: Number,
          default: 0,
          min: 0,
        },

        completedOrders: {
          type: Number,
          default: 0,
          min: 0,
        },

        cancelledOrders: {
          type: Number,
          default: 0,
          min: 0,
        },

        rejectedOrders: {
          type: Number,
          default: 0,
          min: 0,
        },

        acceptanceRate: {
          type: Number,
          default: 0,
          min: 0,
          max: 100,
        },

        completionRate: {
          type: Number,
          default: 0,
          min: 0,
          max: 100,
        },
      },

      /*
      |--------------------------------------------------------------------------
      | Availability
      |--------------------------------------------------------------------------
      */

      lastOnlineAt: {
        type: Date,
        default: null,
      },

      lastActiveAt: {
        type: Date,
        default: null,
      },

      /*
      |--------------------------------------------------------------------------
      | Bank Account
      |--------------------------------------------------------------------------
      |
      | Sensitive account information should ideally be encrypted or
      | tokenized by the payment/banking service in production.
      |
      */

      bankAccount: {
        accountHolderName: {
          type: String,
          trim: true,
          maxlength: 150,
          default: "",
        },

        accountNumber: {
          type: String,
          trim: true,
          select: false,
          default: "",
        },

        IFSC: {
          type: String,
          trim: true,
          uppercase: true,
          maxlength: 20,
          default: "",
        },

        bankName: {
          type: String,
          trim: true,
          maxlength: 150,
          default: "",
        },

        isVerified: {
          type: Boolean,
          default: false,
        },

        verifiedAt: {
          type: Date,
          default: null,
        },
      },

      /*
      |--------------------------------------------------------------------------
      | Emergency Contact
      |--------------------------------------------------------------------------
      */

      emergencyContact: {
        name: {
          type: String,
          trim: true,
          maxlength: 100,
          default: "",
        },

        phone: {
          type: String,
          trim: true,
          match: [
            /^$|^[6-9][0-9]{9}$/,
            "Invalid emergency contact number",
          ],
          default: "",
        },

        relationship: {
          type: String,
          trim: true,
          maxlength: 50,
          default: "",
        },
      },

      /*
      |--------------------------------------------------------------------------
      | Verification
      |--------------------------------------------------------------------------
      */

      verifiedAt: {
        type: Date,
        default: null,
      },

      verifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },

      rejectionReason: {
        type: String,
        trim: true,
        maxlength: 500,
        default: "",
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
*/

deliveryPartnerSchema.index({
  currentLocation: "2dsphere",
});

/*
|--------------------------------------------------------------------------
| Operational Indexes
|--------------------------------------------------------------------------
*/

deliveryPartnerSchema.index({
  isOnline: 1,
  isAvailable: 1,
  onboardingStatus: 1,
});

deliveryPartnerSchema.index({
  currentOrder: 1,
});

deliveryPartnerSchema.index({
  onboardingStatus: 1,
  isActive: 1,
});

deliveryPartnerSchema.index({
  "rating.average": -1,
});

/*
|--------------------------------------------------------------------------
| Normalize Phone
|--------------------------------------------------------------------------
*/

deliveryPartnerSchema.pre(
  "validate",
  function (next) {
    if (this.phone) {
      let phone = String(
        this.phone
      ).replace(/\s+/g, "");

      if (phone.startsWith("+91")) {
        phone = phone.slice(3);
      } else if (
        phone.startsWith("91") &&
        phone.length === 12
      ) {
        phone = phone.slice(2);
      }

      this.phone = phone;
    }

    if (
      this.emergencyContact &&
      this.emergencyContact.phone
    ) {
      let phone = String(
        this.emergencyContact.phone
      ).replace(/\s+/g, "");

      if (phone.startsWith("+91")) {
        phone = phone.slice(3);
      } else if (
        phone.startsWith("91") &&
        phone.length === 12
      ) {
        phone = phone.slice(2);
      }

      this.emergencyContact.phone =
        phone;
    }

    next();
  }
);

/*
|--------------------------------------------------------------------------
| Validate Statistics
|--------------------------------------------------------------------------
*/

deliveryPartnerSchema.pre(
  "validate",
  function (next) {
    const stats =
      this.statistics;

    if (
      stats.completedOrders >
      stats.totalOrders
    ) {
      return next(
        new Error(
          "Completed orders cannot exceed total orders."
        )
      );
    }

    if (
      stats.cancelledOrders >
      stats.totalOrders
    ) {
      return next(
        new Error(
          "Cancelled orders cannot exceed total orders."
        )
      );
    }

    if (
      stats.rejectedOrders >
      stats.totalOrders
    ) {
      return next(
        new Error(
          "Rejected orders cannot exceed total orders."
        )
      );
    }

    next();
  }
);

/*
|--------------------------------------------------------------------------
| Validate Rating
|--------------------------------------------------------------------------
*/

deliveryPartnerSchema.pre(
  "validate",
  function (next) {
    if (
      this.rating.count === 0 &&
      this.rating.average !== 0
    ) {
      this.rating.average = 0;
    }

    if (
      this.rating.average < 0 ||
      this.rating.average > 5
    ) {
      return next(
        new Error(
          "Delivery partner rating must be between 0 and 5."
        )
      );
    }

    next();
  }
);

/*
|--------------------------------------------------------------------------
| Check Approval
|--------------------------------------------------------------------------
*/

deliveryPartnerSchema.methods.isApproved =
  function () {
    return (
      this.onboardingStatus ===
      "approved"
    );
  };

/*
|--------------------------------------------------------------------------
| Check Whether Partner Can Receive Orders
|--------------------------------------------------------------------------
*/

deliveryPartnerSchema.methods.canReceiveOrders =
  function () {
    return (
      this.isActive === true &&
      this.isOnline === true &&
      this.isAvailable === true &&
      this.isApproved() &&
      !this.currentOrder
    );
  };

/*
|--------------------------------------------------------------------------
| Set Online
|--------------------------------------------------------------------------
*/

deliveryPartnerSchema.methods.goOnline =
  function () {
    if (!this.isApproved()) {
      throw new Error(
        "Delivery partner is not approved."
      );
    }

    if (!this.isActive) {
      throw new Error(
        "Delivery partner account is inactive."
      );
    }

    this.isOnline = true;
    this.isAvailable = true;
    this.lastOnlineAt =
      new Date();
    this.lastActiveAt =
      new Date();

    return this;
  };

/*
|--------------------------------------------------------------------------
| Set Offline
|--------------------------------------------------------------------------
*/

deliveryPartnerSchema.methods.goOffline =
  function () {
    if (this.currentOrder) {
      throw new Error(
        "Cannot go offline while an order is active."
      );
    }

    this.isOnline = false;
    this.isAvailable = false;
    this.lastActiveAt =
      new Date();

    return this;
  };

/*
|--------------------------------------------------------------------------
| Assign Order
|--------------------------------------------------------------------------
*/

deliveryPartnerSchema.methods.assignOrder =
  function (orderId) {
    if (
      !this.canReceiveOrders()
    ) {
      throw new Error(
        "Delivery partner is not available for a new order."
      );
    }

    this.currentOrder =
      orderId;

    this.isAvailable = false;
    this.lastActiveAt =
      new Date();

    return this;
  };

/*
|--------------------------------------------------------------------------
| Release Current Order
|--------------------------------------------------------------------------
*/

deliveryPartnerSchema.methods.releaseOrder =
  function () {
    this.currentOrder = null;

    if (this.isOnline) {
      this.isAvailable = true;
    }

    this.lastActiveAt =
      new Date();

    return this;
  };

/*
|--------------------------------------------------------------------------
| Update Location
|--------------------------------------------------------------------------
*/

deliveryPartnerSchema.methods.updateLocation =
  function ({
    longitude,
    latitude,
  }) {
    if (
      !Number.isFinite(
        longitude
      ) ||
      !Number.isFinite(
        latitude
      )
    ) {
      throw new Error(
        "Invalid delivery partner coordinates."
      );
    }

    if (
      longitude < -180 ||
      longitude > 180 ||
      latitude < -90 ||
      latitude > 90
    ) {
      throw new Error(
        "Delivery partner coordinates are outside valid ranges."
      );
    }

    this.currentLocation = {
      type: "Point",
      coordinates: [
        longitude,
        latitude,
      ],
    };

    this.locationUpdatedAt =
      new Date();

    this.lastActiveAt =
      new Date();

    return this;
  };

/*
|--------------------------------------------------------------------------
| Safe Object
|--------------------------------------------------------------------------
*/

deliveryPartnerSchema.methods.toSafeObject =
  function () {
    const partner =
      this.toObject();

    delete partner.__v;

    if (partner.bankAccount) {
      delete partner.bankAccount.accountNumber;
    }

    /*
    |--------------------------------------------------------------------------
    | Remove internal verification information from normal responses.
    |--------------------------------------------------------------------------
    */

    delete partner.verifiedBy;
    delete partner.rejectionReason;

    if (partner.documents) {
      partner.documents =
        partner.documents.map(
          (document) => ({
            type: document.type,
            verificationStatus:
              document.verificationStatus,
            verifiedAt:
              document.verifiedAt,
          })
        );
    }

    return partner;
  };

/*
|--------------------------------------------------------------------------
| Model
|--------------------------------------------------------------------------
*/

const DeliveryPartner =
  mongoose.model(
    "DeliveryPartner",
    deliveryPartnerSchema
  );

module.exports = DeliveryPartner;