import api from "./api";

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

export type AuthUser = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role?: string;
};

export type AuthResponse = {
  success: boolean;
  message?: string;
  token?: string;
  user?: AuthUser;
};

export const login = async (
  payload: LoginPayload
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    "/auth/login",
    payload
  );

  return response.data;
};

export const register = async (
  payload: RegisterPayload
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    "/auth/register",
    payload
  );

  return response.data;
};

export const getCurrentUser = async (): Promise<AuthResponse> => {
  const response = await api.get<AuthResponse>(
    "/auth/me"
  );

  return response.data;
};

export const logout = async (): Promise<void> => {
  await api.post("/auth/logout");
};

export const forgotPassword = async (
  email: string
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    "/auth/forgot-password",
    {
      email,
    }
  );

  return response.data;
};

export const resetPassword = async (
  token: string,
  password: string
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    "/auth/reset-password",
    {
      token,
      password,
    }
  );

  return response.data;
};

export const verifyOTP = async (
  email: string,
  otp: string
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    "/auth/verify-otp",
    {
      email,
      otp,
    }
  );

  return response.data;
};

export const resendOTP = async (
  email: string
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    "/auth/resend-otp",
    {
      email,
    }
  );

  return response.data;
};

export default {
  login,
  register,
  getCurrentUser,
  logout,
  forgotPassword,
  resetPassword,
  verifyOTP,
  resendOTP,
};