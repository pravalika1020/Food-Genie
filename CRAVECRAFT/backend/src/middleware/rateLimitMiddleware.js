const rateLimit = require("express-rate-limit");

/*
|--------------------------------------------------------------------------
| Common Rate-Limit Response
|--------------------------------------------------------------------------
*/

const rateLimitResponse = (message) => ({
  success: false,
  message,
});

/*
|--------------------------------------------------------------------------
| Authentication Rate Limiter
|--------------------------------------------------------------------------
|
| Protects login, registration, password reset and similar
| authentication endpoints from excessive requests.
|
*/

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse(
    "Too many authentication requests. Please try again later."
  ),
});

/*
|--------------------------------------------------------------------------
| OTP Rate Limiter
|--------------------------------------------------------------------------
*/

const otpRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse(
    "Too many OTP requests. Please try again later."
  ),
});

/*
|--------------------------------------------------------------------------
| Payment Rate Limiter
|--------------------------------------------------------------------------
*/

const paymentRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse(
    "Too many payment requests. Please try again later."
  ),
});

/*
|--------------------------------------------------------------------------
| AI Rate Limiter
|--------------------------------------------------------------------------
*/

const aiRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse(
    "AI usage limit reached. Please try again later."
  ),
});

/*
|--------------------------------------------------------------------------
| Order Rate Limiter
|--------------------------------------------------------------------------
*/

const orderRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse(
    "Too many order requests. Please try again later."
  ),
});

/*
|--------------------------------------------------------------------------
| General API Rate Limiter
|--------------------------------------------------------------------------
*/

const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse(
    "Too many requests. Please try again later."
  ),
});

module.exports = {
  authRateLimiter,
  otpRateLimiter,
  paymentRateLimiter,
  aiRateLimiter,
  orderRateLimiter,
  apiRateLimiter,
};