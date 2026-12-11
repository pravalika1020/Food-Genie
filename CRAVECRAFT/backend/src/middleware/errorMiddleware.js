const errorMiddleware = (err, req, res, next) => {
  console.error("==========================================");
  console.error("          CRAVECRAFT SERVER ERROR");
  console.error("==========================================");
  console.error("Method :", req.method);
  console.error("URL    :", req.originalUrl);
  console.error("Error  :", err.message);
  console.error("==========================================");

  /*
  |--------------------------------------------------------------------------
  | Default Error
  |--------------------------------------------------------------------------
  */

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal server error.";

  /*
  |--------------------------------------------------------------------------
  | Mongoose Validation Error
  |--------------------------------------------------------------------------
  */

  if (err.name === "ValidationError") {
    statusCode = 400;

    const errors = Object.values(err.errors).map((error) => ({
      field: error.path,
      message: error.message,
    }));

    return res.status(statusCode).json({
      success: false,
      message: "Validation failed.",
      errors,
    });
  }

  /*
  |--------------------------------------------------------------------------
  | Mongoose Cast Error
  |--------------------------------------------------------------------------
  */

  if (err.name === "CastError") {
    statusCode = 400;

    return res.status(statusCode).json({
      success: false,
      message: `Invalid ${err.path || "resource"} identifier.`,
    });
  }

  /*
  |--------------------------------------------------------------------------
  | MongoDB Duplicate Key Error
  |--------------------------------------------------------------------------
  */

  if (err.code === 11000) {
    statusCode = 409;

    const fields = Object.keys(err.keyPattern || err.keyValue || {});

    return res.status(statusCode).json({
      success: false,
      message: fields.length
        ? `Duplicate value for: ${fields.join(", ")}.`
        : "A resource with the same value already exists.",
    });
  }

  /*
  |--------------------------------------------------------------------------
  | JWT Errors
  |--------------------------------------------------------------------------
  */

  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token.";
  }

  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Authentication token has expired.";
  }

  /*
  |--------------------------------------------------------------------------
  | JSON Parsing Error
  |--------------------------------------------------------------------------
  */

  if (
    err instanceof SyntaxError &&
    err.status === 400 &&
    "body" in err
  ) {
    statusCode = 400;
    message = "Invalid JSON request body.";
  }

  /*
  |--------------------------------------------------------------------------
  | CORS Error
  |--------------------------------------------------------------------------
  */

  if (
    err.message === "Not allowed by CraveCraft CORS policy"
  ) {
    statusCode = 403;
    message = "Origin is not allowed.";
  }

  /*
  |--------------------------------------------------------------------------
  | Production Error Response
  |--------------------------------------------------------------------------
  */

  if (process.env.NODE_ENV === "production") {
    if (statusCode >= 500) {
      message = "Internal server error.";
    }
  }

  /*
  |--------------------------------------------------------------------------
  | Development Error Details
  |--------------------------------------------------------------------------
  */

  const response = {
    success: false,
    message,
  };

  if (process.env.NODE_ENV !== "production") {
    response.error = {
      name: err.name,
      statusCode,
      stack: err.stack,
    };
  }

  /*
  |--------------------------------------------------------------------------
  | Send Response
  |--------------------------------------------------------------------------
  */

  return res.status(statusCode).json(response);
};

module.exports = errorMiddleware;