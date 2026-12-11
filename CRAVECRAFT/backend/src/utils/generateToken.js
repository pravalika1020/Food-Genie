const jwt = require("jsonwebtoken");

/*
|--------------------------------------------------------------------------
| JWT Configuration
|--------------------------------------------------------------------------
*/

const getJWTSecret = () => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error(
      "JWT_SECRET is not configured."
    );
  }

  return secret;
};

const getJWTExpiresIn = () => {
  return process.env.JWT_EXPIRES_IN || "7d";
};

/*
|--------------------------------------------------------------------------
| Generate Access Token
|--------------------------------------------------------------------------
*/

const generateToken = (userId, options = {}) => {
  if (!userId) {
    throw new Error(
      "User ID is required to generate a token."
    );
  }

  const payload = {
    userId: userId.toString(),
  };

  if (options.role) {
    payload.role = options.role;
  }

  if (options.sessionId) {
    payload.sessionId = options.sessionId.toString();
  }

  return jwt.sign(
    payload,
    getJWTSecret(),
    {
      expiresIn:
        options.expiresIn || getJWTExpiresIn(),
    }
  );
};

/*
|--------------------------------------------------------------------------
| Generate Refresh Token
|--------------------------------------------------------------------------
*/

const generateRefreshToken = (
  userId,
  options = {}
) => {
  if (!userId) {
    throw new Error(
      "User ID is required to generate a refresh token."
    );
  }

  const payload = {
    userId: userId.toString(),
    type: "refresh",
  };

  if (options.sessionId) {
    payload.sessionId = options.sessionId.toString();
  }

  return jwt.sign(
    payload,
    getJWTSecret(),
    {
      expiresIn:
        options.expiresIn ||
        process.env.JWT_REFRESH_EXPIRES_IN ||
        "30d",
    }
  );
};

/*
|--------------------------------------------------------------------------
| Verify Token
|--------------------------------------------------------------------------
*/

const verifyToken = (token) => {
  if (!token) {
    throw new Error("Authentication token is required.");
  }

  return jwt.verify(
    token,
    getJWTSecret()
  );
};

/*
|--------------------------------------------------------------------------
| Decode Token
|--------------------------------------------------------------------------
|
| Decode does not verify the signature.
| Use only when verification is not required.
|
*/

const decodeToken = (token) => {
  if (!token) {
    return null;
  }

  return jwt.decode(token);
};

/*
|--------------------------------------------------------------------------
| Get Token Expiration
|--------------------------------------------------------------------------
*/

const getTokenExpiration = (token) => {
  const decoded = decodeToken(token);

  if (!decoded || !decoded.exp) {
    return null;
  }

  return new Date(
    decoded.exp * 1000
  );
};

/*
|--------------------------------------------------------------------------
| Check Token Expiration
|--------------------------------------------------------------------------
*/

const isTokenExpired = (token) => {
  const expiration = getTokenExpiration(token);

  if (!expiration) {
    return true;
  }

  return expiration.getTime() <= Date.now();
};

/*
|--------------------------------------------------------------------------
| Exports
|--------------------------------------------------------------------------
*/

module.exports = {
  generateToken,
  generateRefreshToken,
  verifyToken,
  decodeToken,
  getTokenExpiration,
  isTokenExpired,
};