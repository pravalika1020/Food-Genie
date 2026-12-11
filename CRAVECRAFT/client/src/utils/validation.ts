export const isRequired = (
  value: string | null | undefined
): boolean => {
  return Boolean(value && value.trim().length > 0);
};

export const isValidEmail = (
  email: string | null | undefined
): boolean => {
  if (!email) {
    return false;
  }

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    email.trim()
  );
};

export const isValidPhone = (
  phone: string | null | undefined
): boolean => {
  if (!phone) {
    return false;
  }

  const normalized = phone.replace(/\s|-/g, "");

  return /^(?:\+91)?[6-9]\d{9}$/.test(normalized);
};

export const isValidIndianPincode = (
  pincode: string | null | undefined
): boolean => {
  if (!pincode) {
    return false;
  }

  return /^[1-9][0-9]{5}$/.test(pincode.trim());
};

export const isValidPassword = (
  password: string | null | undefined
): boolean => {
  if (!password) {
    return false;
  }

  return password.length >= 8;
};

export const isStrongPassword = (
  password: string | null | undefined
): boolean => {
  if (!password) {
    return false;
  }

  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
};

export const passwordsMatch = (
  password: string,
  confirmPassword: string
): boolean => {
  return (
    password.length > 0 &&
    password === confirmPassword
  );
};

export const isValidOTP = (
  otp: string | null | undefined
): boolean => {
  if (!otp) {
    return false;
  }

  return /^\d{6}$/.test(otp.trim());
};

export const isValidName = (
  name: string | null | undefined
): boolean => {
  if (!name || name.trim().length < 2) {
    return false;
  }

  return /^[A-Za-zÀ-ÿ\s.'-]+$/.test(name.trim());
};

export const isValidAmount = (
  amount: number | string | null | undefined
): boolean => {
  if (amount === null || amount === undefined) {
    return false;
  }

  const value =
    typeof amount === "string"
      ? Number(amount)
      : amount;

  return Number.isFinite(value) && value >= 0;
};

export const isValidQuantity = (
  quantity: number | null | undefined
): boolean => {
  return (
    quantity !== null &&
    quantity !== undefined &&
    Number.isInteger(quantity) &&
    quantity > 0
  );
};

export const isValidURL = (
  url: string | null | undefined
): boolean => {
  if (!url) {
    return false;
  }

  const trimmedURL = url.trim();

  return /^https?:\/\/[^\s]+$/i.test(trimmedURL);
};

export const validateEmail = (
  email: string
): string | null => {
  if (!isRequired(email)) {
    return "Email is required.";
  }

  if (!isValidEmail(email)) {
    return "Please enter a valid email address.";
  }

  return null;
};

export const validatePhone = (
  phone: string
): string | null => {
  if (!isRequired(phone)) {
    return "Phone number is required.";
  }

  if (!isValidPhone(phone)) {
    return "Please enter a valid Indian mobile number.";
  }

  return null;
};

export const validatePassword = (
  password: string
): string | null => {
  if (!isRequired(password)) {
    return "Password is required.";
  }

  if (!isValidPassword(password)) {
    return "Password must contain at least 8 characters.";
  }

  return null;
};

export const validateConfirmPassword = (
  password: string,
  confirmPassword: string
): string | null => {
  if (!isRequired(confirmPassword)) {
    return "Please confirm your password.";
  }

  if (!passwordsMatch(password, confirmPassword)) {
    return "Passwords do not match.";
  }

  return null;
};

export const validateName = (
  name: string
): string | null => {
  if (!isRequired(name)) {
    return "Name is required.";
  }

  if (!isValidName(name)) {
    return "Please enter a valid name.";
  }

  return null;
};

export const validateOTP = (
  otp: string
): string | null => {
  if (!isRequired(otp)) {
    return "OTP is required.";
  }

  if (!isValidOTP(otp)) {
    return "OTP must contain 6 digits.";
  }

  return null;
};

export const validatePincode = (
  pincode: string
): string | null => {
  if (!isRequired(pincode)) {
    return "Pincode is required.";
  }

  if (!isValidIndianPincode(pincode)) {
    return "Please enter a valid 6-digit pincode.";
  }

  return null;
};

export const validateRequired = (
  value: string,
  fieldName: string
): string | null => {
  if (!isRequired(value)) {
    return `${fieldName} is required.`;
  }

  return null;
};