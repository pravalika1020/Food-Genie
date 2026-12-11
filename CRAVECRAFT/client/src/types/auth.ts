export type UserRole =
  | "user"
  | "admin"
  | "restaurant"
  | "delivery";

export type AuthUser = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role?: UserRole | string;
  profileImage?: string;
  isVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  name: string;
  email: string;
  phone: string;
  password: string;
};

export type ForgotPasswordPayload = {
  email: string;
};

export type ResetPasswordPayload = {
  token: string;
  password: string;
};

export type VerifyOTPPayload = {
  email: string;
  otp: string;
};

export type ResendOTPPayload = {
  email: string;
};

export type AuthResponse = {
  success: boolean;
  message?: string;
  token?: string;
  user?: AuthUser;
  data?: unknown;
};

export type OTPResponse = {
  success: boolean;
  message?: string;
  verified?: boolean;
  data?: unknown;
};

export type AuthState = {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  error: string | null;
};