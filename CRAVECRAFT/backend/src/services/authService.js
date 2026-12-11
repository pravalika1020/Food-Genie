const bcrypt = require("bcryptjs");

const User = require("../models/User");
const {
  generateToken,
  generateRefreshToken,
  verifyToken,
} = require("../utils/generateToken");

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

const sanitizeUser = (user) => {
  if (!user) {
    return null;
  }

  if (typeof user.toSafeObject === "function") {
    return user.toSafeObject();
  }

  const data = user.toObject
    ? user.toObject()
    : { ...user };

  delete data.password;
  delete data.passwordResetToken;
  delete data.otp;
  delete data.bankAccount;

  return data;
};

const normalizeEmail = (email) => {
  return String(email || "")
    .trim()
    .toLowerCase();
};

const normalizePhone = (phone) => {
  return String(phone || "")
    .trim();
};

const validatePassword = (password) => {
  if (
    typeof password !== "string" ||
    password.length < 8
  ) {
    throw new Error(
      "Password must contain at least 8 characters."
    );
  }

  return true;
};

/*
|--------------------------------------------------------------------------
| Register User
|--------------------------------------------------------------------------
*/

const registerUser = async ({
  name,
  email,
  phone,
  password,
  role = "customer",
  profileImage,
  dietaryPreferences,
} = {}) => {
  if (!name || !String(name).trim()) {
    throw new Error("Name is required.");
  }

  validatePassword(password);

  const normalizedEmail =
    normalizeEmail(email);

  const normalizedPhone =
    normalizePhone(phone);

  if (!normalizedEmail && !normalizedPhone) {
    throw new Error(
      "Email or phone number is required."
    );
  }

  const duplicateConditions = [];

  if (normalizedEmail) {
    duplicateConditions.push({
      email: normalizedEmail,
    });
  }

  if (normalizedPhone) {
    duplicateConditions.push({
      phone: normalizedPhone,
    });
  }

  const existingUser =
    duplicateConditions.length > 0
      ? await User.findOne({
          $or: duplicateConditions,
        })
      : null;

  if (existingUser) {
    if (
      normalizedEmail &&
      existingUser.email === normalizedEmail
    ) {
      throw new Error(
        "An account with this email already exists."
      );
    }

    if (
      normalizedPhone &&
      existingUser.phone === normalizedPhone
    ) {
      throw new Error(
        "An account with this phone number already exists."
      );
    }

    throw new Error(
      "An account with these details already exists."
    );
  }

  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail || undefined,
    phone: normalizedPhone || undefined,
    password,
    role,
    profileImage,
    dietaryPreferences,
  });

  const accessToken =
    generateToken(user._id, {
      role: user.role,
    });

  const refreshToken =
    generateRefreshToken(user._id);

  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  };
};

/*
|--------------------------------------------------------------------------
| Login User
|--------------------------------------------------------------------------
*/

const loginUser = async ({
  email,
  phone,
  password,
} = {}) => {
  validatePassword(password);

  const normalizedEmail =
    normalizeEmail(email);

  const normalizedPhone =
    normalizePhone(phone);

  if (!normalizedEmail && !normalizedPhone) {
    throw new Error(
      "Email or phone number is required."
    );
  }

  const query = normalizedEmail
    ? { email: normalizedEmail }
    : { phone: normalizedPhone };

  const user = await User.findOne(query).select(
    "+password"
  );

  if (!user) {
    throw new Error(
      "Invalid email, phone number, or password."
    );
  }

  if (user.active === false) {
    throw new Error(
      "Your account has been deactivated."
    );
  }

  const passwordMatches =
    await user.comparePassword(password);

  if (!passwordMatches) {
    throw new Error(
      "Invalid email, phone number, or password."
    );
  }

  user.lastLoginAt = new Date();

  await user.save();

  const accessToken =
    generateToken(user._id, {
      role: user.role,
    });

  const refreshToken =
    generateRefreshToken(user._id);

  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  };
};

/*
|--------------------------------------------------------------------------
| Refresh Access Token
|--------------------------------------------------------------------------
*/

const refreshAccessToken = async (
  refreshToken
) => {
  if (!refreshToken) {
    throw new Error(
      "Refresh token is required."
    );
  }

  const decoded =
    verifyToken(refreshToken);

  if (
    !decoded ||
    decoded.type !== "refresh" ||
    !decoded.userId
  ) {
    throw new Error(
      "Invalid refresh token."
    );
  }

  const user = await User.findById(
    decoded.userId
  );

  if (!user) {
    throw new Error(
      "User account not found."
    );
  }

  if (user.active === false) {
    throw new Error(
      "Your account has been deactivated."
    );
  }

  const accessToken =
    generateToken(user._id, {
      role: user.role,
    });

  return {
    accessToken,
  };
};

/*
|--------------------------------------------------------------------------
| Get User By ID
|--------------------------------------------------------------------------
*/

const getUserById = async (userId) => {
  if (!userId) {
    throw new Error(
      "User ID is required."
    );
  }

  const user = await User.findById(
    userId
  );

  if (!user) {
    throw new Error(
      "User account not found."
    );
  }

  return user;
};

/*
|--------------------------------------------------------------------------
| Update Profile
|--------------------------------------------------------------------------
*/

const updateUserProfile = async (
  userId,
  updates = {}
) => {
  const user =
    await getUserById(userId);

  const allowedFields = [
    "name",
    "profileImage",
  ];

  for (const field of allowedFields) {
    if (
      Object.prototype.hasOwnProperty.call(
        updates,
        field
      )
    ) {
      user[field] = updates[field];
    }
  }

  await user.save();

  return sanitizeUser(user);
};

/*
|--------------------------------------------------------------------------
| Change Password
|--------------------------------------------------------------------------
*/

const changeUserPassword = async ({
  userId,
  currentPassword,
  newPassword,
} = {}) => {
  validatePassword(newPassword);

  if (!currentPassword) {
    throw new Error(
      "Current password is required."
    );
  }

  const user =
    await User.findById(userId).select(
      "+password"
    );

  if (!user) {
    throw new Error(
      "User account not found."
    );
  }

  const matches =
    await user.comparePassword(
      currentPassword
    );

  if (!matches) {
    throw new Error(
      "Current password is incorrect."
    );
  }

  if (
    currentPassword === newPassword
  ) {
    throw new Error(
      "New password must be different from the current password."
    );
  }

  user.password = newPassword;
  user.passwordChangedAt = new Date();

  await user.save();

  return sanitizeUser(user);
};

/*
|--------------------------------------------------------------------------
| Deactivate Account
|--------------------------------------------------------------------------
*/

const deactivateUser = async (
  userId
) => {
  const user =
    await getUserById(userId);

  user.active = false;

  await user.save();

  return {
    success: true,
    user: sanitizeUser(user),
  };
};

/*
|--------------------------------------------------------------------------
| Verify Access Token
|--------------------------------------------------------------------------
*/

const verifyAccessToken = async (
  token
) => {
  const decoded =
    verifyToken(token);

  if (
    !decoded ||
    !decoded.userId
  ) {
    throw new Error(
      "Invalid authentication token."
    );
  }

  const user =
    await getUserById(
      decoded.userId
    );

  if (user.active === false) {
    throw new Error(
      "Your account has been deactivated."
    );
  }

  return {
    valid: true,
    user: sanitizeUser(user),
    token: decoded,
  };
};

module.exports = {
  registerUser,
  loginUser,
  refreshAccessToken,
  getUserById,
  updateUserProfile,
  changeUserPassword,
  deactivateUser,
  verifyAccessToken,
  sanitizeUser,
};