const { z } = require("zod");

/*
|--------------------------------------------------------------------------
| Generic Zod Validation Middleware
|--------------------------------------------------------------------------
*/

const validate = (schema, source = "body") => {
  return (req, res, next) => {
    try {
      const data = req[source];

      const result = schema.safeParse(data);

      if (!result.success) {
        const errors = result.error.issues.map((issue) => ({
          field: issue.path.join(".") || "request",
          message: issue.message,
        }));

        return res.status(400).json({
          success: false,
          message: "Validation failed.",
          errors,
        });
      }

      req[source] = result.data;

      next();
    } catch (error) {
      next(error);
    }
  };
};

/*
|--------------------------------------------------------------------------
| Validate Request Body
|--------------------------------------------------------------------------
*/

const validateBody = (schema) => {
  return validate(schema, "body");
};

/*
|--------------------------------------------------------------------------
| Validate Query Parameters
|--------------------------------------------------------------------------
*/

const validateQuery = (schema) => {
  return validate(schema, "query");
};

/*
|--------------------------------------------------------------------------
| Validate URL Parameters
|--------------------------------------------------------------------------
*/

const validateParams = (schema) => {
  return validate(schema, "params");
};

/*
|--------------------------------------------------------------------------
| ObjectId Validation
|--------------------------------------------------------------------------
*/

const objectIdSchema = z
  .string()
  .regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid MongoDB ObjectId."
  );

/*
|--------------------------------------------------------------------------
| Common Schemas
|--------------------------------------------------------------------------
*/

const paginationSchema = z.object({
  page: z.coerce
    .number()
    .int()
    .min(1)
    .default(1),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(20),

  sortBy: z
    .string()
    .trim()
    .optional(),

  sortOrder: z
    .enum(["asc", "desc"])
    .default("desc"),
});

const idParamSchema = z.object({
  id: objectIdSchema,
});

/*
|--------------------------------------------------------------------------
| Validation Error Handler
|--------------------------------------------------------------------------
*/

const validationErrorHandler = (err, req, res, next) => {
  if (err instanceof z.ZodError) {
    const errors = err.issues.map((issue) => ({
      field: issue.path.join(".") || "request",
      message: issue.message,
    }));

    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors,
    });
  }

  next(err);
};

module.exports = {
  validate,
  validateBody,
  validateQuery,
  validateParams,
  objectIdSchema,
  paginationSchema,
  idParamSchema,
  validationErrorHandler,
};