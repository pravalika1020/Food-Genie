const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

/*
|--------------------------------------------------------------------------
| User Schema
|--------------------------------------------------------------------------
*/

const userSchema = new mongoose.Schema(
  {
    /*
    |--------------------------------------------------------------------------
    | Basic Information
    |--------------------------------------------------------------------------
    */

    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must contain at least 2 characters"],
      maxlength: [100, "Name cannot exceed 100 characters"],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [150, "Email cannot exceed 150 characters"],
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address",
      ],
    },

    phone: {
      type: String,
      required: [true, "Phone number is required"],
      unique: true,
      trim: true,
      match: [
        /^[6-9]\d{9}$/,
        "Please provide a valid Indian mobile number",
      ],
    },

    profileImage: {
      type: String,
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | Authentication
    |--------------------------------------------------------------------------
    */

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must contain at least 6 characters"],
      select: false,
    },

    role: {
      type: String,
      enum: {
        values: [
          "customer",
          "admin",
          "restaurant_owner",
          "delivery_partner",
        ],
        message: "Invalid user role",
      },
      default: "customer",
      required: true,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    /*
    |--------------------------------------------------------------------------
    | OTP
    |--------------------------------------------------------------------------
    */

    otp: {
      type: String,
      select: false,
      default: null,
    },

    otpExpiresAt: {
      type: Date,
      select: false,
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | Account Security
    |--------------------------------------------------------------------------
    */

    lastLoginAt: {
      type: Date,
      default: null,
    },

    passwordChangedAt: {
      type: Date,
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | Customer Preferences
    |--------------------------------------------------------------------------
    */

    favoriteFoods: [
      {
        type: String,
        trim: true,
      },
    ],

    dietaryPreferences: [
      {
        type: String,
        enum: [
          "vegetarian",
          "vegan",
          "non_vegetarian",
          "egg",
          "jain",
          "halal",
          "gluten_free",
          "low_calorie",
          "high_protein",
        ],
      },
    ],

    /*
    |--------------------------------------------------------------------------
    | Notification Preferences
    |--------------------------------------------------------------------------
    */

    notificationPreferences: {
      orderUpdates: {
        type: Boolean,
        default: true,
      },

      offers: {
        type: Boolean,
        default: true,
      },

      recommendations: {
        type: Boolean,
        default: true,
      },

      marketing: {
        type: Boolean,
        default: false,
      },
    },
  },
  {
    timestamps: true,
  }
);

/*
|--------------------------------------------------------------------------
| Password Hashing
|--------------------------------------------------------------------------
|
| Passwords are hashed automatically before saving.
|
*/

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }

  const salt = await bcrypt.genSalt(12);

  this.password = await bcrypt.hash(
    this.password,
    salt
  );

  if (!this.isNew) {
    this.passwordChangedAt = new Date();
  }

  next();
});

/*
|--------------------------------------------------------------------------
| Compare Password
|--------------------------------------------------------------------------
*/

userSchema.methods.comparePassword = async function (
  candidatePassword
) {
  return bcrypt.compare(
    candidatePassword,
    this.password
  );
};

/*
|--------------------------------------------------------------------------
| Remove Sensitive Data
|--------------------------------------------------------------------------
*/

userSchema.methods.toSafeObject = function () {
  const user = this.toObject();

  delete user.password;
  delete user.otp;
  delete user.otpExpiresAt;
  delete user.__v;

  return user;
};

/*
|--------------------------------------------------------------------------
| Indexes
|--------------------------------------------------------------------------
*/

userSchema.index({ email: 1 });
userSchema.index({ phone: 1 });
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });

/*
|--------------------------------------------------------------------------
| Model
|--------------------------------------------------------------------------
*/

const User = mongoose.model("User", userSchema);

module.exports = User;