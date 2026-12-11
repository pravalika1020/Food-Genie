const mongoose = require("mongoose");

/*
|--------------------------------------------------------------------------
| Restaurant Owner Schema
|--------------------------------------------------------------------------
|
| Stores restaurant-specific information for a restaurant owner.
|
| Authentication credentials are handled by the User model.
| This model stores the business/restaurant-owner relationship.
|
*/

const restaurantOwnerSchema = new mongoose.Schema(
  {
    /*
    |--------------------------------------------------------------------------
    | User Account
    |--------------------------------------------------------------------------
    */

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User account is required"],
      unique: true,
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
      required: [true, "Restaurant is required"],
      unique: true,
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Business Information
    |--------------------------------------------------------------------------
    */

    businessName: {
      type: String,
      required: [true, "Business name is required"],
      trim: true,
      minlength: [
        2,
        "Business name must contain at least 2 characters",
      ],
      maxlength: [
        150,
        "Business name cannot exceed 150 characters",
      ],
    },

    businessType: {
      type: String,
      enum: {
        values: [
          "restaurant",
          "cloud_kitchen",
          "cafe",
          "bakery",
          "food_truck",
          "sweet_shop",
          "catering",
          "other",
        ],
        message: "Invalid business type",
      },
      default: "restaurant",
    },

    /*
    |--------------------------------------------------------------------------
    | Business Contact
    |--------------------------------------------------------------------------
    */

    businessPhone: {
      type: String,
      trim: true,
      match: [
        /^[6-9]\d{9}$/,
        "Please provide a valid Indian mobile number",
      ],
    },

    businessEmail: {
      type: String,
      trim: true,
      lowercase: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid business email",
      ],
    },

    /*
    |--------------------------------------------------------------------------
    | Legal / Registration Information
    |--------------------------------------------------------------------------
    */

    gstNumber: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 15,
      match: [
        /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/,
        "Please provide a valid GSTIN",
      ],
      default: null,
    },

    fssaiLicenseNumber: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 14,
      match: [
        /^[0-9]{14}$/,
        "FSSAI license number must contain 14 digits",
      ],
      default: null,
    },

    panNumber: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 10,
      match: [
        /^[A-Z]{5}[0-9]{4}[A-Z]$/,
        "Please provide a valid PAN number",
      ],
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | Bank Account Information
    |--------------------------------------------------------------------------
    |
    | Sensitive banking information should ideally be tokenized or
    | encrypted at the application/service layer.
    |
    */

    bankAccount: {
      accountHolderName: {
        type: String,
        trim: true,
        maxlength: 150,
        default: null,
      },

      accountNumber: {
        type: String,
        trim: true,
        select: false,
        default: null,
      },

      ifscCode: {
        type: String,
        trim: true,
        uppercase: true,
        match: [
          /^[A-Z]{4}0[A-Z0-9]{6}$/,
          "Please provide a valid IFSC code",
        ],
        default: null,
      },

      bankName: {
        type: String,
        trim: true,
        maxlength: 150,
        default: null,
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
    | Onboarding Status
    |--------------------------------------------------------------------------
    */

    onboardingStatus: {
      type: String,
      enum: {
        values: [
          "pending",
          "documents_required",
          "under_review",
          "approved",
          "rejected",
          "suspended",
        ],
        message: "Invalid onboarding status",
      },
      default: "pending",
      index: true,
    },

    onboardingNotes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | Documents
    |--------------------------------------------------------------------------
    */

    documents: {
      gstDocument: {
        type: String,
        default: null,
      },

      fssaiDocument: {
        type: String,
        default: null,
      },

      panDocument: {
        type: String,
        default: null,
      },

      cancelledCheque: {
        type: String,
        default: null,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Commission Configuration
    |--------------------------------------------------------------------------
    |
    | The actual platform commission should be controlled by backend
    | services/admin configuration rather than restaurant-owner input.
    |
    */

    commission: {
      percentage: {
        type: Number,
        default: 0,
        min: [0, "Commission cannot be negative"],
        max: [100, "Commission cannot exceed 100"],
      },

      effectiveFrom: {
        type: Date,
        default: null,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Account Status
    |--------------------------------------------------------------------------
    */

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    lastActiveAt: {
      type: Date,
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | Agreement
    |--------------------------------------------------------------------------
    */

    termsAccepted: {
      type: Boolean,
      default: false,
    },

    termsAcceptedAt: {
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

restaurantOwnerSchema.index({
  user: 1,
  isActive: 1,
});

restaurantOwnerSchema.index({
  restaurant: 1,
  isActive: 1,
});

restaurantOwnerSchema.index({
  onboardingStatus: 1,
});

/*
|--------------------------------------------------------------------------
| Terms Validation
|--------------------------------------------------------------------------
*/

restaurantOwnerSchema.pre("validate", function (next) {
  if (
    this.termsAccepted &&
    !this.termsAcceptedAt
  ) {
    this.termsAcceptedAt = new Date();
  }

  if (
    !this.termsAccepted &&
    this.termsAcceptedAt
  ) {
    this.termsAcceptedAt = null;
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Onboarding Helper
|--------------------------------------------------------------------------
*/

restaurantOwnerSchema.methods.isApproved = function () {
  return (
    this.isActive &&
    this.onboardingStatus === "approved"
  );
};

/*
|--------------------------------------------------------------------------
| Bank Verification Helper
|--------------------------------------------------------------------------
*/

restaurantOwnerSchema.methods.isBankVerified = function () {
  return (
    this.bankAccount &&
    this.bankAccount.isVerified === true
  );
};

/*
|--------------------------------------------------------------------------
| Safe Object
|--------------------------------------------------------------------------
*/

restaurantOwnerSchema.methods.toSafeObject = function () {
  const owner = this.toObject();

  delete owner.__v;

  if (owner.bankAccount) {
    delete owner.bankAccount.accountNumber;
  }

  return owner;
};

/*
|--------------------------------------------------------------------------
| Model
|--------------------------------------------------------------------------
*/

const RestaurantOwner = mongoose.model(
  "RestaurantOwner",
  restaurantOwnerSchema
);

module.exports = RestaurantOwner;