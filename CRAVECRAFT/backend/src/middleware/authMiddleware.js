const jwt = require("jsonwebtoken");
const User = require("../models/User");

/*
|--------------------------------------------------------------------------
| Get JWT Secret
|--------------------------------------------------------------------------
*/

const getJWTSecret = () => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured.");
  }

  return secret;
};

/*
|--------------------------------------------------------------------------
| Extract Token
|--------------------------------------------------------------------------
*/

const extractToken = (req) => {
  const authorization = req.headers.authorization;

  if (
    authorization &&
    authorization.startsWith("Bearer ")
  ) {
    return authorization.split(" ")[1];
  }

  if (req.cookies && req.cookies.accessToken) {
    return req.cookies.accessToken;
  }

  return null;
};

/*
|--------------------------------------------------------------------------
| Protect Routes
|--------------------------------------------------------------------------
*/

const protect = async (req, res, next) => {
  try {
    const token = extractToken(req);

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const decoded = jwt.verify(
      token,
      getJWTSecret()
    );

    if (!decoded || !decoded.userId) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found.",
      });
    }

    if (user.active === false) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated.",
      });
    }

    req.user = user;
    req.userId = user._id.toString();

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Authentication token has expired.",
      });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    next(error);
  }
};

/*
|--------------------------------------------------------------------------
| Optional Authentication
|--------------------------------------------------------------------------
*/

const optionalAuth = async (req, res, next) => {
  try {
    const token = extractToken(req);

    if (!token) {
      return next();
    }

    const decoded = jwt.verify(
      token,
      getJWTSecret()
    );

    if (decoded && decoded.userId) {
      const user = await User.findById(decoded.userId);

      if (user && user.active !== false) {
        req.user = user;
        req.userId = user._id.toString();
      }
    }

    next();
  } catch (error) {
    // Optional authentication must not block public requests.
    next();
  }
};

/*
|--------------------------------------------------------------------------
| Role Authorization
|--------------------------------------------------------------------------
*/

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this resource.",
      });
    }

    next();
  };
};

/*
|--------------------------------------------------------------------------
| Admin Authorization
|--------------------------------------------------------------------------
*/

const requireAdmin = authorize("admin");

/*
|--------------------------------------------------------------------------
| Restaurant Authorization
|--------------------------------------------------------------------------
*/

const requireRestaurant = authorize(
  "restaurant",
  "restaurant_owner"
);

/*
|--------------------------------------------------------------------------
| Delivery Authorization
|--------------------------------------------------------------------------
*/

const requireDeliveryPartner = authorize(
  "delivery_partner"
);

module.exports = {
  protect,
  optionalAuth,
  authorize,
  requireAdmin,
  requireRestaurant,
  requireDeliveryPartner,
};