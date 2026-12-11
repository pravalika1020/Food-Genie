const mongoose = require("mongoose");
const User = require("../models/User");

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

const sendResponse = (
  res,
  statusCode,
  success,
  message,
  data = null
) => {
  const response = {
    success,
    message,
  };

  if (data !== null) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
};

const getUserId = (req) => {
  return (
    req.user?.id ||
    req.user?._id ||
    req.user?.sub ||
    null
  );
};

const isValidObjectId = (value) => {
  return mongoose.Types.ObjectId.isValid(
    value
  );
};

const safeUser = (user) => {
  if (!user) {
    return null;
  }

  if (
    typeof user.toSafeObject ===
    "function"
  ) {
    return user.toSafeObject();
  }

  const object =
    typeof user.toObject ===
    "function"
      ? user.toObject()
      : {
          ...user,
        };

  delete object.password;
  delete object.otp;
  delete object.__v;

  return object;
};

/*
|--------------------------------------------------------------------------
| Get Current User
|--------------------------------------------------------------------------
|
| GET /api/users/me
|--------------------------------------------------------------------------
*/

const getCurrentUser = async (
  req,
  res,
  next
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return sendResponse(
        res,
        401,
        false,
        "Authentication required."
      );
    }

    if (!isValidObjectId(userId)) {
      return sendResponse(
        res,
        401,
        false,
        "Invalid authenticated user."
      );
    }

    const user =
      await User.findById(userId);

    if (!user) {
      return sendResponse(
        res,
        404,
        false,
        "User account not found."
      );
    }

    if (user.isActive === false) {
      return sendResponse(
        res,
        403,
        false,
        "Your account is inactive."
      );
    }

    return sendResponse(
      res,
      200,
      true,
      "User retrieved successfully.",
      {
        user: safeUser(user),
      }
    );
  } catch (error) {
    return next(error);
  }
};

/*
|--------------------------------------------------------------------------
| Update Profile
|--------------------------------------------------------------------------
|
| PATCH /api/users/profile
|--------------------------------------------------------------------------
*/

const updateProfile = async (
  req,
  res,
  next
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return sendResponse(
        res,
        401,
        false,
        "Authentication required."
      );
    }

    const {
      name,
      profileImage,
    } = req.body || {};

    const updates = {};

    if (name !== undefined) {
      if (
        typeof name !== "string"
      ) {
        return sendResponse(
          res,
          400,
          false,
          "Name must be a string."
        );
      }

      const cleanName =
        name.trim();

      if (
        cleanName.length < 2 ||
        cleanName.length > 100
      ) {
        return sendResponse(
          res,
          400,
          false,
          "Name must be between 2 and 100 characters."
        );
      }

      updates.name = cleanName;
    }

    if (
      profileImage !== undefined
    ) {
      if (
        profileImage !== null &&
        typeof profileImage !== "string"
      ) {
        return sendResponse(
          res,
          400,
          false,
          "Invalid profile image."
        );
      }

      if (
        typeof profileImage ===
          "string" &&
        profileImage.length > 1000
      ) {
        return sendResponse(
          res,
          400,
          false,
          "Profile image URL is too long."
        );
      }

      updates.profileImage =
        profileImage;
    }

    if (
      Object.keys(updates)
        .length === 0
    ) {
      return sendResponse(
        res,
        400,
        false,
        "No valid profile changes were provided."
      );
    }

    const user =
      await User.findByIdAndUpdate(
        userId,
        {
          $set: updates,
        },
        {
          new: true,
          runValidators: true,
        }
      );

    if (!user) {
      return sendResponse(
        res,
        404,
        false,
        "User account not found."
      );
    }

    return sendResponse(
      res,
      200,
      true,
      "Profile updated successfully.",
      {
        user: safeUser(user),
      }
    );
  } catch (error) {
    return next(error);
  }
};

/*
|--------------------------------------------------------------------------
| Update Phone Number
|--------------------------------------------------------------------------
|
| PATCH /api/users/phone
|
| This endpoint only updates the phone after the application has
| completed its OTP verification flow.
|--------------------------------------------------------------------------
*/

const updatePhone = async (
  req,
  res,
  next
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return sendResponse(
        res,
        401,
        false,
        "Authentication required."
      );
    }

    let { phone } =
      req.body || {};

    if (
      typeof phone !== "string"
    ) {
      return sendResponse(
        res,
        400,
        false,
        "Phone number is required."
      );
    }

    phone = phone
      .trim()
      .replace(/[\s()-]/g, "");

    if (phone.startsWith("+91")) {
      phone = phone.slice(3);
    } else if (
      phone.startsWith("91") &&
      phone.length === 12
    ) {
      phone = phone.slice(2);
    }

    if (
      !/^[6-9][0-9]{9}$/.test(phone)
    ) {
      return sendResponse(
        res,
        400,
        false,
        "Invalid Indian mobile number."
      );
    }

    const existingUser =
      await User.findOne({
        phone,
        _id: {
          $ne: userId,
        },
      });

    if (existingUser) {
      return sendResponse(
        res,
        409,
        false,
        "This phone number is already associated with another account."
      );
    }

    /*
    |--------------------------------------------------------------------------
    | Phone verification must happen before this endpoint in production.
    |--------------------------------------------------------------------------
    */

    const user =
      await User.findByIdAndUpdate(
        userId,
        {
          $set: {
            phone,
          },
        },
        {
          new: true,
          runValidators: true,
        }
      );

    if (!user) {
      return sendResponse(
        res,
        404,
        false,
        "User account not found."
      );
    }

    return sendResponse(
      res,
      200,
      true,
      "Phone number updated successfully.",
      {
        user: safeUser(user),
      }
    );
  } catch (error) {
    if (error.code === 11000) {
      return sendResponse(
        res,
        409,
        false,
        "This phone number is already associated with another account."
      );
    }

    return next(error);
  }
};

/*
|--------------------------------------------------------------------------
| Update Notification Preferences
|--------------------------------------------------------------------------
|
| PATCH /api/users/notification-preferences
|--------------------------------------------------------------------------
*/

const updateNotificationPreferences =
  async (req, res, next) => {
    try {
      const userId = getUserId(req);

      if (!userId) {
        return sendResponse(
          res,
          401,
          false,
          "Authentication required."
        );
      }

      const {
        push,
        email,
        sms,
        orderUpdates,
        offers,
        promotions,
      } = req.body || {};

      const updates = {};

      const fields = {
        push,
        email,
        sms,
        orderUpdates,
        offers,
        promotions,
      };

      for (const [
        key,
        value,
      ] of Object.entries(fields)) {
        if (value !== undefined) {
          if (
            typeof value !== "boolean"
          ) {
            return sendResponse(
              res,
              400,
              false,
              `${key} must be a boolean.`
            );
          }

          updates[
            `notificationPreferences.${key}`
          ] = value;
        }
      }

      if (
        Object.keys(updates)
          .length === 0
      ) {
        return sendResponse(
          res,
          400,
          false,
          "No notification preference changes were provided."
        );
      }

      const user =
        await User.findByIdAndUpdate(
          userId,
          {
            $set: updates,
          },
          {
            new: true,
            runValidators: true,
          }
        );

      if (!user) {
        return sendResponse(
          res,
          404,
          false,
          "User account not found."
        );
      }

      return sendResponse(
        res,
        200,
        true,
        "Notification preferences updated successfully.",
        {
          user: safeUser(user),
        }
      );
    } catch (error) {
      return next(error);
    }
  };

/*
|--------------------------------------------------------------------------
| Update Dietary Preferences
|--------------------------------------------------------------------------
|
| PATCH /api/users/dietary-preferences
|--------------------------------------------------------------------------
*/

const updateDietaryPreferences =
  async (req, res, next) => {
    try {
      const userId = getUserId(req);

      if (!userId) {
        return sendResponse(
          res,
          401,
          false,
          "Authentication required."
        );
      }

      const {
        dietaryPreferences,
      } = req.body || {};

      if (
        !Array.isArray(
          dietaryPreferences
        )
      ) {
        return sendResponse(
          res,
          400,
          false,
          "dietaryPreferences must be an array."
        );
      }

      if (
        dietaryPreferences.length >
        30
      ) {
        return sendResponse(
          res,
          400,
          false,
          "Too many dietary preferences."
        );
      }

      const cleanedPreferences = [
        ...new Set(
          dietaryPreferences
            .filter(
              (item) =>
                typeof item ===
                "string"
            )
            .map((item) =>
              item
                .trim()
                .toLowerCase()
            )
            .filter(Boolean)
        ),
      ];

      const user =
        await User.findByIdAndUpdate(
          userId,
          {
            $set: {
              dietaryPreferences:
                cleanedPreferences,
            },
          },
          {
            new: true,
            runValidators: true,
          }
        );

      if (!user) {
        return sendResponse(
          res,
          404,
          false,
          "User account not found."
        );
      }

      return sendResponse(
        res,
        200,
        true,
        "Dietary preferences updated successfully.",
        {
          user: safeUser(user),
        }
      );
    } catch (error) {
      return next(error);
    }
  };

/*
|--------------------------------------------------------------------------
| Add Favorite Food
|--------------------------------------------------------------------------
|
| POST /api/users/favorite-foods/:foodId
|
| Note:
| The Favorite model is the authoritative persistent favorite system.
| This field on User.js is kept as a lightweight preference/cache.
|--------------------------------------------------------------------------
*/

const addFavoriteFood = async (
  req,
  res,
  next
) => {
  try {
    const userId = getUserId(req);
    const { foodId } =
      req.params;

    if (!userId) {
      return sendResponse(
        res,
        401,
        false,
        "Authentication required."
      );
    }

    if (
      !isValidObjectId(foodId)
    ) {
      return sendResponse(
        res,
        400,
        false,
        "Invalid food ID."
      );
    }

    const user =
      await User.findById(
        userId
      );

    if (!user) {
      return sendResponse(
        res,
        404,
        false,
        "User account not found."
      );
    }

    if (
      !Array.isArray(
        user.favoriteFoods
      )
    ) {
      user.favoriteFoods = [];
    }

    const alreadyExists =
      user.favoriteFoods.some(
        (id) =>
          id.toString() ===
          foodId.toString()
      );

    if (!alreadyExists) {
      user.favoriteFoods.push(
        foodId
      );

      /*
      |--------------------------------------------------------------------------
      | Keep this lightweight preference list bounded.
      |--------------------------------------------------------------------------
      */

      if (
        user.favoriteFoods.length >
        100
      ) {
        user.favoriteFoods =
          user.favoriteFoods.slice(
            -100
          );
      }

      await user.save();
    }

    return sendResponse(
      res,
      200,
      true,
      "Food added to favorites.",
      {
        user: safeUser(user),
      }
    );
  } catch (error) {
    return next(error);
  }
};

/*
|--------------------------------------------------------------------------
| Remove Favorite Food
|--------------------------------------------------------------------------
|
| DELETE /api/users/favorite-foods/:foodId
|--------------------------------------------------------------------------
*/

const removeFavoriteFood =
  async (req, res, next) => {
    try {
      const userId =
        getUserId(req);
      const { foodId } =
        req.params;

      if (!userId) {
        return sendResponse(
          res,
          401,
          false,
          "Authentication required."
        );
      }

      if (
        !isValidObjectId(
          foodId
        )
      ) {
        return sendResponse(
          res,
          400,
          false,
          "Invalid food ID."
        );
      }

      const user =
        await User.findById(
          userId
        );

      if (!user) {
        return sendResponse(
          res,
          404,
          false,
          "User account not found."
        );
      }

      user.favoriteFoods =
        Array.isArray(
          user.favoriteFoods
        )
          ? user.favoriteFoods.filter(
              (id) =>
                id.toString() !==
                foodId.toString()
            )
          : [];

      await user.save();

      return sendResponse(
        res,
        200,
        true,
        "Food removed from favorites.",
        {
          user: safeUser(user),
        }
      );
    } catch (error) {
      return next(error);
    }
  };

/*
|--------------------------------------------------------------------------
| Deactivate Account
|--------------------------------------------------------------------------
|
| DELETE /api/users/account
|
| This uses soft deletion instead of immediately destroying the account.
| That preserves historical orders, payments, and reviews.
|--------------------------------------------------------------------------
*/

const deactivateAccount =
  async (req, res, next) => {
    try {
      const userId = getUserId(req);

      if (!userId) {
        return sendResponse(
          res,
          401,
          false,
          "Authentication required."
        );
      }

      const {
        password,
      } = req.body || {};

      if (
        typeof password !==
          "string" ||
        !password
      ) {
        return sendResponse(
          res,
          400,
          false,
          "Password is required to deactivate your account."
        );
      }

      const user =
        await User.findById(
          userId
        );

      if (!user) {
        return sendResponse(
          res,
          404,
          false,
          "User account not found."
        );
      }

      const passwordMatches =
        await user.comparePassword(
          password
        );

      if (!passwordMatches) {
        return sendResponse(
          res,
          401,
          false,
          "Incorrect password."
        );
      }

      user.isActive = false;

      /*
      |--------------------------------------------------------------------------
      | Invalidate existing sessions.
      |--------------------------------------------------------------------------
      */

      user.passwordChangedAt =
        new Date();

      await user.save();

      return sendResponse(
        res,
        200,
        true,
        "Your CraveCraft account has been deactivated."
      );
    } catch (error) {
      return next(error);
    }
  };

/*
|--------------------------------------------------------------------------
| Export Controllers
|--------------------------------------------------------------------------
*/

module.exports = {
  getCurrentUser,
  updateProfile,
  updatePhone,
  updateNotificationPreferences,
  updateDietaryPreferences,
  addFavoriteFood,
  removeFavoriteFood,
  deactivateAccount,
};