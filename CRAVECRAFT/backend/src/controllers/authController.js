
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const ACCESS_TOKEN_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
const REFRESH_TOKEN_EXPIRES_IN =
  process.env.JWT_REFRESH_EXPIRES_IN || "30d";
const RESET_TOKEN_EXPIRES_IN =
  process.env.PASSWORD_RESET_EXPIRES_IN || "15m";
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is required for authentication.");
}

const ALLOWED_PUBLIC_ROLES = ["customer"];

function sendResponse(res, statusCode, success, message, data = null) {
  const response = { success, message };
  if (data !== null) response.data = data;
  return res.status(statusCode).json(response);
}

function normalizeEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

function normalizePhone(phone) {
  let value = typeof phone === "string" ? phone.trim().replace(/[\s()-]/g, "") : "";

  if (value.startsWith("+91")) {
    value = value.slice(3);
  } else if (value.startsWith("91") && value.length === 12) {
    value = value.slice(2);
  }

  return value;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
  return /^[6-9]\d{9}$/.test(phone);
}

function isStrongPassword(password) {
  return (
    typeof password === "string" &&
    password.length >= 8 &&
    password.length <= 128 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password)
  );
}

function createAccessToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      type: "access",
    },
    JWT_SECRET,
    {
      expiresIn: ACCESS_TOKEN_EXPIRES_IN,
      issuer: "cravecraft-api",
      audience: "cravecraft-client",
    }
  );
}

function createRefreshToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      type: "refresh",
    },
    JWT_SECRET,
    {
      expiresIn: REFRESH_TOKEN_EXPIRES_IN,
      issuer: "cravecraft-api",
      audience: "cravecraft-client",
    }
  );
}

function createPasswordResetToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      type: "password_reset",
      nonce: crypto.randomBytes(16).toString("hex"),
    },
    JWT_SECRET,
    {
      expiresIn: RESET_TOKEN_EXPIRES_IN,
      issuer: "cravecraft-api",
      audience: "cravecraft-password-reset",
    }
  );
}

function setRefreshTokenCookie(res, token) {
  const production = process.env.NODE_ENV === "production";

  res.cookie("cravecraft_refresh_token", token, {
    httpOnly: true,
    secure: production,
    sameSite: production ? "none" : "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000,
    path: "/api/auth",
  });
}

function clearRefreshTokenCookie(res) {
  const production = process.env.NODE_ENV === "production";

  res.clearCookie("cravecraft_refresh_token", {
    httpOnly: true,
    secure: production,
    sameSite: production ? "none" : "lax",
    path: "/api/auth",
  });
}

function getRefreshToken(req) {
  const cookieToken = req.cookies?.cravecraft_refresh_token;
  if (cookieToken) return cookieToken;

  const authorization = req.headers.authorization;
  if (authorization?.startsWith("Bearer ")) {
    return authorization.slice(7).trim();
  }

  return null;
}

function getAuthenticatedUserId(req) {
  return req.user?.id || req.user?._id || req.user?.sub || null;
}

function safeUser(user) {
  if (!user) return null;
  if (typeof user.toSafeObject === "function") return user.toSafeObject();

  const result = typeof user.toObject === "function"
    ? user.toObject()
    : { ...user };

  delete result.password;
  delete result.otp;
  delete result.__v;
  return result;
}

function isInactive(user) {
  return user.isActive === false;
}

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    let { name, email, phone, password, role = "customer" } = req.body || {};

    name = typeof name === "string" ? name.trim() : "";
    email = normalizeEmail(email);
    phone = normalizePhone(phone);

    const errors = [];

    if (name.length < 2 || name.length > 100) {
      errors.push("Name must be between 2 and 100 characters.");
    }
    if (!isValidEmail(email)) {
      errors.push("A valid email address is required.");
    }
    if (!isValidPhone(phone)) {
      errors.push("A valid Indian mobile number is required.");
    }
    if (!isStrongPassword(password)) {
      errors.push(
        "Password must be 8-128 characters and contain uppercase, lowercase, and a number."
      );
    }

    // Public registration must never create administrator accounts.
    if (!ALLOWED_PUBLIC_ROLES.includes(role)) {
      role = "customer";
    }

    if (errors.length) {
      return sendResponse(res, 400, false, "Registration validation failed.", {
        errors,
      });
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { phone }],
    });

    if (existingUser) {
      return sendResponse(
        res,
        409,
        false,
        "An account with these details already exists."
      );
    }

    // The User model should hash passwords in its pre-save middleware.
    const user = await User.create({ name, email, phone, password, role });

    const accessToken = createAccessToken(user);
    const refreshToken = createRefreshToken(user);
    setRefreshTokenCookie(res, refreshToken);

    return sendResponse(res, 201, true, "Registration successful.", {
      user: safeUser(user),
      accessToken,
      tokenType: "Bearer",
    });
  } catch (error) {
    if (error.code === 11000) {
      return sendResponse(
        res,
        409,
        false,
        "An account with these details already exists."
      );
    }
    return next(error);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    let { identifier, password } = req.body || {};

    identifier = typeof identifier === "string" ? identifier.trim() : "";

    if (!identifier || typeof password !== "string" || !password) {
      return sendResponse(
        res,
        400,
        false,
        "Email/phone and password are required."
      );
    }

    const email = normalizeEmail(identifier);
    const phone = normalizePhone(identifier);
    const isEmail = isValidEmail(email);
    const isPhone = isValidPhone(phone);

    if (!isEmail && !isPhone) {
      return sendResponse(
        res,
        400,
        false,
        "Enter a valid email address or Indian mobile number."
      );
    }

    const query = isEmail ? { email } : { phone };

    // This handler is async, so await is valid here.
    const user = await User.findOne(query).select("+password");

    if (!user) {
      return sendResponse(
        res,
        401,
        false,
        "Invalid email/phone or password."
      );
    }

    if (isInactive(user)) {
      return sendResponse(
        res,
        403,
        false,
        "Your account is inactive. Please contact CraveCraft support."
      );
    }

    if (
      typeof user.comparePassword !== "function" ||
      !(await user.comparePassword(password))
    ) {
      return sendResponse(
        res,
        401,
        false,
        "Invalid email/phone or password."
      );
    }

    user.lastLoginAt = new Date();
    await user.save();

    const accessToken = createAccessToken(user);
    const refreshToken = createRefreshToken(user);
    setRefreshTokenCookie(res, refreshToken);

    return sendResponse(res, 200, true, "Login successful.", {
      user: safeUser(user),
      accessToken,
      tokenType: "Bearer",
    });
  } catch (error) {
    return next(error);
  }
};

// POST /api/auth/refresh
const refreshToken = async (req, res, next) => {
  try {
    const token = getRefreshToken(req);

    if (!token) {
      return sendResponse(res, 401, false, "Refresh token is required.");
    }

    let decoded;

    try {
      decoded = jwt.verify(token, JWT_SECRET, {
        issuer: "cravecraft-api",
        audience: "cravecraft-client",
      });
    } catch {
      clearRefreshTokenCookie(res);
      return sendResponse(
        res,
        401,
        false,
        "Refresh token is invalid or expired."
      );
    }

    if (decoded.type !== "refresh" || !decoded.sub) {
      clearRefreshTokenCookie(res);
      return sendResponse(res, 401, false, "Invalid refresh token.");
    }

    const user = await User.findById(decoded.sub);

    if (!user || isInactive(user)) {
      clearRefreshTokenCookie(res);
      return sendResponse(res, 401, false, "Account is unavailable.");
    }

    if (user.passwordChangedAt && decoded.iat) {
      const changedAt = Math.floor(
        new Date(user.passwordChangedAt).getTime() / 1000
      );

      if (changedAt > decoded.iat) {
        clearRefreshTokenCookie(res);
        return sendResponse(
          res,
          401,
          false,
          "Password changed. Please log in again."
        );
      }
    }

    const newAccessToken = createAccessToken(user);
    setRefreshTokenCookie(res, createRefreshToken(user));

    return sendResponse(res, 200, true, "Token refreshed successfully.", {
      accessToken: newAccessToken,
      tokenType: "Bearer",
    });
  } catch (error) {
    return next(error);
  }
};

// POST /api/auth/logout
const logout = async (req, res, next) => {
  try {
    clearRefreshTokenCookie(res);
    return sendResponse(res, 200, true, "Logout successful.");
  } catch (error) {
    return next(error);
  }
};

// GET /api/auth/me
const getProfile = async (req, res, next) => {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return sendResponse(res, 401, false, "Authentication required.");
    }

    const user = await User.findById(userId);

    if (!user) {
      return sendResponse(res, 404, false, "User account not found.");
    }

    if (isInactive(user)) {
      return sendResponse(res, 403, false, "Your account is inactive.");
    }

    return sendResponse(res, 200, true, "Profile retrieved successfully.", {
      user: safeUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

// POST /api/auth/forgot-password
const forgotPassword = async (req, res, next) => {
  try {
    const identifier =
      typeof req.body?.identifier === "string"
        ? req.body.identifier.trim()
        : "";

    if (!identifier) {
      return sendResponse(
        res,
        400,
        false,
        "Email or phone number is required."
      );
    }

    const email = normalizeEmail(identifier);
    const phone = normalizePhone(identifier);

    if (!isValidEmail(email) && !isValidPhone(phone)) {
      return sendResponse(
        res,
        400,
        false,
        "Enter a valid email address or Indian mobile number."
      );
    }

    const user = await User.findOne(
      isValidEmail(email) ? { email } : { phone }
    );

    // Keep the response generic so account existence is not disclosed.
    const message =
      "If an account exists, password reset instructions will be sent.";

    if (!user || isInactive(user)) {
      return sendResponse(res, 200, true, message);
    }

    const responseData = {};

    // Development convenience only. Configure email/SMS delivery before
    // production use. Never expose reset tokens in production.
    if (process.env.NODE_ENV !== "production") {
      responseData.devResetToken = createPasswordResetToken(user);
    }

    return sendResponse(
      res,
      200,
      true,
      message,
      Object.keys(responseData).length ? responseData : null
    );
  } catch (error) {
    return next(error);
  }
};

// POST /api/auth/reset-password
const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body || {};

    if (typeof token !== "string" || !token.trim()) {
      return sendResponse(res, 400, false, "Password reset token is required.");
    }

    if (!isStrongPassword(password)) {
      return sendResponse(
        res,
        400,
        false,
        "Password must be 8-128 characters and contain uppercase, lowercase, and a number."
      );
    }

    let decoded;

    try {
      decoded = jwt.verify(token.trim(), JWT_SECRET, {
        issuer: "cravecraft-api",
        audience: "cravecraft-password-reset",
      });
    } catch {
      return sendResponse(
        res,
        400,
        false,
        "Password reset token is invalid or expired."
      );
    }

    if (decoded.type !== "password_reset" || !decoded.sub) {
      return sendResponse(res, 400, false, "Invalid password reset token.");
    }

    const user = await User.findById(decoded.sub);

    if (!user || isInactive(user)) {
      return sendResponse(res, 400, false, "Invalid password reset request.");
    }

    user.password = password;
    user.passwordChangedAt = new Date();
    await user.save();

    clearRefreshTokenCookie(res);

    return sendResponse(
      res,
      200,
      true,
      "Password reset successful. Please log in again."
    );
  } catch (error) {
    return next(error);
  }
};

// POST /api/auth/change-password
const changePassword = async (req, res, next) => {
  try {
    const userId = getAuthenticatedUserId(req);
    const { currentPassword, newPassword } = req.body || {};

    if (!userId) {
      return sendResponse(res, 401, false, "Authentication required.");
    }

    if (typeof currentPassword !== "string" || !currentPassword) {
      return sendResponse(res, 400, false, "Current password is required.");
    }

    if (!isStrongPassword(newPassword)) {
      return sendResponse(
        res,
        400,
        false,
        "New password must be 8-128 characters and contain uppercase, lowercase, and a number."
      );
    }

    const user = await User.findById(userId).select("+password");

    if (!user) {
      return sendResponse(res, 404, false, "User account not found.");
    }

    if (
      typeof user.comparePassword !== "function" ||
      !(await user.comparePassword(currentPassword))
    ) {
      return sendResponse(res, 401, false, "Current password is incorrect.");
    }

    if (currentPassword === newPassword) {
      return sendResponse(
        res,
        400,
        false,
        "New password must differ from the current password."
      );
    }

    user.password = newPassword;
    user.passwordChangedAt = new Date();
    await user.save();

    clearRefreshTokenCookie(res);

    return sendResponse(
      res,
      200,
      true,
      "Password changed successfully. Please log in again."
    );
  } catch (error) {
    return next(error);
  }
};

// PATCH /api/auth/profile
const updateProfile = async (req, res, next) => {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return sendResponse(res, 401, false, "Authentication required.");
    }

    const { name, profileImage } = req.body || {};
    const updates = {};

    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        name.trim().length < 2 ||
        name.trim().length > 100
      ) {
        return sendResponse(
          res,
          400,
          false,
          "Name must be between 2 and 100 characters."
        );
      }

      updates.name = name.trim();
    }

    if (profileImage !== undefined) {
      if (profileImage !== null && typeof profileImage !== "string") {
        return sendResponse(res, 400, false, "Invalid profile image.");
      }

      updates.profileImage = profileImage;
    }

    if (!Object.keys(updates).length) {
      return sendResponse(
        res,
        400,
        false,
        "No valid profile changes were provided."
      );
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!user) {
      return sendResponse(res, 404, false, "User account not found.");
    }

    return sendResponse(res, 200, true, "Profile updated successfully.", {
      user: safeUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

function verifyAccessToken(token) {
  const decoded = jwt.verify(token, JWT_SECRET, {
    issuer: "cravecraft-api",
    audience: "cravecraft-client",
  });

  if (decoded.type !== "access") {
    throw new Error("Invalid access token.");
  }

  return decoded;
}

module.exports = {
  register,
  login,
  logout,
  refreshToken,
  forgotPassword,
  resetPassword,
  changePassword,
  getProfile,
  updateProfile,
  verifyAccessToken,
};
