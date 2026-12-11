/*
|--------------------------------------------------------------------------
| CraveCraft Environment Configuration
|--------------------------------------------------------------------------
*/

const getEnv = (name, defaultValue = undefined) => {
  const value = process.env[name];

  if (value === undefined || value === "") {
    return defaultValue;
  }

  return value;
};

const getRequiredEnv = (name) => {
  const value = process.env[name];

  if (value === undefined || value === "") {
    throw new Error(
      `Required environment variable "${name}" is not configured.`
    );
  }

  return value;
};

const environment = {
  /*
  |--------------------------------------------------------------------------
  | Application
  |--------------------------------------------------------------------------
  */

  nodeEnv: getEnv("NODE_ENV", "development"),
  port: Number(getEnv("PORT", 5000)),

  /*
  |--------------------------------------------------------------------------
  | Database
  |--------------------------------------------------------------------------
  */

  mongodbUri: getRequiredEnv("MONGODB_URI"),

  /*
  |--------------------------------------------------------------------------
  | Authentication
  |--------------------------------------------------------------------------
  */

  jwtSecret: getRequiredEnv("JWT_SECRET"),
  jwtExpiresIn: getEnv("JWT_EXPIRES_IN", "7d"),

  /*
  |--------------------------------------------------------------------------
  | AI Assistant
  |--------------------------------------------------------------------------
  */

  aiApiKey: getEnv("AI_API_KEY"),
  aiModel: getEnv("AI_MODEL"),

  /*
  |--------------------------------------------------------------------------
  | Razorpay
  |--------------------------------------------------------------------------
  */

  razorpayKeyId: getEnv("RAZORPAY_KEY_ID"),
  razorpayKeySecret: getEnv("RAZORPAY_KEY_SECRET"),

  /*
  |--------------------------------------------------------------------------
  | Cloudinary
  |--------------------------------------------------------------------------
  */

  cloudinaryCloudName: getEnv("CLOUDINARY_CLOUD_NAME"),
  cloudinaryApiKey: getEnv("CLOUDINARY_API_KEY"),
  cloudinaryApiSecret: getEnv("CLOUDINARY_API_SECRET"),

  /*
  |--------------------------------------------------------------------------
  | Frontend URLs
  |--------------------------------------------------------------------------
  */

  clientUrl: getEnv("CLIENT_URL", "http://localhost:8081"),
  adminUrl: getEnv("ADMIN_URL", "http://localhost:5173"),
  restaurantUrl: getEnv(
    "RESTAURANT_URL",
    "http://localhost:5174"
  ),

  /*
  |--------------------------------------------------------------------------
  | CraveCraft Pricing
  |--------------------------------------------------------------------------
  */

  freeDeliveryThreshold: Number(
    getEnv("FREE_DELIVERY_THRESHOLD", 99)
  ),

  platformFee: Number(
    getEnv("CRAVECRAFT_PLATFORM_FEE", 10)
  ),

  defaultDeliveryFee: Number(
    getEnv("DEFAULT_DELIVERY_FEE", 30)
  ),

  maxFreeDeliveryDistanceKm: Number(
    getEnv("MAX_FREE_DELIVERY_DISTANCE_KM", 5)
  ),

  /*
  |--------------------------------------------------------------------------
  | OTP
  |--------------------------------------------------------------------------
  */

  otpExpiryMinutes: Number(
    getEnv("OTP_EXPIRY_MINUTES", 5)
  ),

  /*
  |--------------------------------------------------------------------------
  | File Upload
  |--------------------------------------------------------------------------
  */

  maxFileSizeMb: Number(
    getEnv("MAX_FILE_SIZE_MB", 5)
  ),
};

/*
|--------------------------------------------------------------------------
| Environment Validation
|--------------------------------------------------------------------------
*/

const validateEnvironment = () => {
  const requiredVariables = [
    "MONGODB_URI",
    "JWT_SECRET",
  ];

  const missingVariables = requiredVariables.filter(
    (variable) => !process.env[variable]
  );

  if (missingVariables.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVariables.join(", ")}`
    );
  }

  if (environment.port < 1 || environment.port > 65535) {
    throw new Error("PORT must be between 1 and 65535.");
  }

  if (environment.freeDeliveryThreshold < 0) {
    throw new Error(
      "FREE_DELIVERY_THRESHOLD cannot be negative."
    );
  }

  if (environment.platformFee < 0) {
    throw new Error(
      "CRAVECRAFT_PLATFORM_FEE cannot be negative."
    );
  }

  if (environment.defaultDeliveryFee < 0) {
    throw new Error(
      "DEFAULT_DELIVERY_FEE cannot be negative."
    );
  }

  if (environment.maxFreeDeliveryDistanceKm < 0) {
    throw new Error(
      "MAX_FREE_DELIVERY_DISTANCE_KM cannot be negative."
    );
  }

  if (environment.otpExpiryMinutes <= 0) {
    throw new Error(
      "OTP_EXPIRY_MINUTES must be greater than zero."
    );
  }

  if (environment.maxFileSizeMb <= 0) {
    throw new Error(
      "MAX_FILE_SIZE_MB must be greater than zero."
    );
  }
};

validateEnvironment();

module.exports = environment;