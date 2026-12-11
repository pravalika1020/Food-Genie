const { z } = require("zod");

const phoneSchema = z
  .string()
  .trim()
  .regex(
    /^\+?[1-9]\d{7,14}$/,
    "Please enter a valid phone number."
  );

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Please enter a valid email address.");

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters long.")
  .max(128, "Password cannot exceed 128 characters.")
  .refine(
    (password) => /[A-Za-z]/.test(password),
    "Password must contain at least one letter."
  )
  .refine(
    (password) => /\d/.test(password),
    "Password must contain at least one number."
  );

const nameSchema = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters long.")
  .max(80, "Name cannot exceed 80 characters.");

const registerSchema = z
  .object({
    name: nameSchema,
    email: emailSchema.optional(),
    phone: phoneSchema.optional(),
    password: passwordSchema,
    role: z
      .enum([
        "customer",
        "restaurant_owner",
        "delivery_partner",
      ])
      .optional()
      .default("customer"),
  })
  .refine(
    (data) => Boolean(data.email || data.phone),
    {
      message:
        "Either email or phone number is required.",
      path: ["email"],
    }
  );

const loginSchema = z
  .object({
    email: emailSchema.optional(),
    phone: phoneSchema.optional(),
    password: z
      .string()
      .min(1, "Password is required.")
      .max(128, "Password is too long."),
  })
  .refine(
    (data) => Boolean(data.email || data.phone),
    {
      message:
        "Email or phone number is required.",
      path: ["email"],
    }
  );

const refreshTokenSchema = z.object({
  refreshToken: z
    .string()
    .trim()
    .min(1, "Refresh token is required."),
});

const verifyTokenSchema = z.object({
  token: z
    .string()
    .trim()
    .min(1, "Token is required."),
});

const updateProfileSchema = z
  .object({
    name: nameSchema.optional(),
    email: emailSchema.optional(),
    phone: phoneSchema.optional(),
    avatar: z
      .string()
      .trim()
      .url("Avatar must be a valid URL.")
      .optional(),
  })
  .strict();

const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Current password is required.")
      .max(128),
    newPassword: passwordSchema,
    confirmPassword: z
      .string()
      .min(1, "Password confirmation is required.")
      .max(128),
  })
  .refine(
    (data) =>
      data.newPassword === data.confirmPassword,
    {
      message: "Passwords do not match.",
      path: ["confirmPassword"],
    }
  )
  .refine(
    (data) =>
      data.currentPassword !== data.newPassword,
    {
      message:
        "New password must be different from the current password.",
      path: ["newPassword"],
    }
  );

const forgotPasswordSchema = z
  .object({
    email: emailSchema.optional(),
    phone: phoneSchema.optional(),
  })
  .refine(
    (data) => Boolean(data.email || data.phone),
    {
      message:
        "Email or phone number is required.",
      path: ["email"],
    }
  );

const resetPasswordSchema = z
  .object({
    token: z
      .string()
      .trim()
      .min(1, "Reset token is required."),
    password: passwordSchema,
    confirmPassword: z
      .string()
      .min(1, "Password confirmation is required."),
  })
  .refine(
    (data) =>
      data.password === data.confirmPassword,
    {
      message: "Passwords do not match.",
      path: ["confirmPassword"],
    }
  );

const verifyOtpSchema = z
  .object({
    phone: phoneSchema.optional(),
    email: emailSchema.optional(),
    otp: z
      .string()
      .trim()
      .regex(
        /^\d{4,8}$/,
        "OTP must contain 4 to 8 digits."
      ),
  })
  .refine(
    (data) => Boolean(data.phone || data.email),
    {
      message:
        "Email or phone number is required.",
      path: ["phone"],
    }
  );

const resendOtpSchema = z
  .object({
    phone: phoneSchema.optional(),
    email: emailSchema.optional(),
  })
  .refine(
    (data) => Boolean(data.phone || data.email),
    {
      message:
        "Email or phone number is required.",
      path: ["phone"],
    }
  );

const logoutSchema = z.object({
  refreshToken: z
    .string()
    .trim()
    .min(1, "Refresh token is required.")
    .optional(),
});

const normalizeAuthPayload = (payload = {}) => {
  const data = { ...payload };

  if (typeof data.email === "string") {
    data.email = data.email.trim().toLowerCase();
  }

  if (typeof data.phone === "string") {
    data.phone = data.phone.trim();
  }

  if (typeof data.name === "string") {
    data.name = data.name.trim();
  }

  if (typeof data.otp === "number") {
    data.otp = String(data.otp);
  }

  return data;
};

const validateWithSchema = (
  schema,
  payload,
  options = {}
) => {
  const normalizedPayload =
    normalizeAuthPayload(payload);

  const result = schema.safeParse(
    normalizedPayload
  );

  if (result.success) {
    return {
      success: true,
      valid: true,
      data: result.data,
      errors: [],
    };
  }

  const errors = result.error.issues.map(
    (issue) => ({
      field: issue.path.join("."),
      message: issue.message,
      code: issue.code,
    })
  );

  if (options.throwOnError) {
    const error = new Error(
      "Authentication validation failed."
    );

    error.statusCode = 400;
    error.validationErrors = errors;

    throw error;
  }

  return {
    success: false,
    valid: false,
    data: null,
    errors,
  };
};

const validateRegister = (
  payload,
  options = {}
) =>
  validateWithSchema(
    registerSchema,
    payload,
    options
  );

const validateLogin = (
  payload,
  options = {}
) =>
  validateWithSchema(
    loginSchema,
    payload,
    options
  );

const validateRefreshToken = (
  payload,
  options = {}
) =>
  validateWithSchema(
    refreshTokenSchema,
    payload,
    options
  );

const validateVerifyToken = (
  payload,
  options = {}
) =>
  validateWithSchema(
    verifyTokenSchema,
    payload,
    options
  );

const validateUpdateProfile = (
  payload,
  options = {}
) =>
  validateWithSchema(
    updateProfileSchema,
    payload,
    options
  );

const validateChangePassword = (
  payload,
  options = {}
) =>
  validateWithSchema(
    changePasswordSchema,
    payload,
    options
  );

const validateForgotPassword = (
  payload,
  options = {}
) =>
  validateWithSchema(
    forgotPasswordSchema,
    payload,
    options
  );

const validateResetPassword = (
  payload,
  options = {}
) =>
  validateWithSchema(
    resetPasswordSchema,
    payload,
    options
  );

const validateVerifyOtp = (
  payload,
  options = {}
) =>
  validateWithSchema(
    verifyOtpSchema,
    payload,
    options
  );

const validateResendOtp = (
  payload,
  options = {}
) =>
  validateWithSchema(
    resendOtpSchema,
    payload,
    options
  );

const validateLogout = (
  payload,
  options = {}
) =>
  validateWithSchema(
    logoutSchema,
    payload,
    options
  );

module.exports = {
  phoneSchema,
  emailSchema,
  passwordSchema,
  nameSchema,

  registerSchema,
  loginSchema,
  refreshTokenSchema,
  verifyTokenSchema,
  updateProfileSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyOtpSchema,
  resendOtpSchema,
  logoutSchema,

  normalizeAuthPayload,
  validateWithSchema,

  validateRegister,
  validateLogin,
  validateRefreshToken,
  validateVerifyToken,
  validateUpdateProfile,
  validateChangePassword,
  validateForgotPassword,
  validateResetPassword,
  validateVerifyOtp,
  validateResendOtp,
  validateLogout,
};