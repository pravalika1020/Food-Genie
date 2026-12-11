import apiClient from "./api";

const TOKEN_KEY = "cravecraft_admin_token";
const ADMIN_KEY = "cravecraft_admin";

const getTokenFromResponse = (response) =>
  response?.data?.token ||
  response?.token ||
  response?.data?.data?.token ||
  response?.data?.accessToken ||
  response?.accessToken ||
  null;

const getAdminFromResponse = (response) =>
  response?.data?.admin ||
  response?.data?.user ||
  response?.data?.data?.admin ||
  response?.data?.data?.user ||
  response?.admin ||
  response?.user ||
  null;

export const loginAdmin = async (
  email,
  password
) => {
  const response = await apiClient.post(
    "/auth/login",
    {
      email,
      password,
    }
  );

  const payload =
    response?.data || {};

  const token =
    getTokenFromResponse(response);

  const admin =
    getAdminFromResponse(response);

  if (token) {
    localStorage.setItem(
      TOKEN_KEY,
      token
    );
  }

  if (admin) {
    localStorage.setItem(
      ADMIN_KEY,
      JSON.stringify(admin)
    );
  }

  return payload;
};

export const logoutAdmin = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ADMIN_KEY);

  localStorage.removeItem(
    "adminToken"
  );
  localStorage.removeItem(
    "adminUser"
  );
};

export const getStoredToken = () => {
  return (
    localStorage.getItem(TOKEN_KEY) ||
    localStorage.getItem("adminToken") ||
    null
  );
};

export const getStoredAdmin = () => {
  const storedAdmin =
    localStorage.getItem(ADMIN_KEY) ||
    localStorage.getItem("adminUser");

  if (!storedAdmin) {
    return null;
  }

  try {
    return JSON.parse(storedAdmin);
  } catch {
    return null;
  }
};

export const isAdminAuthenticated = () => {
  return Boolean(getStoredToken());
};

export const getCurrentAdmin = async () => {
  const response = await apiClient.get(
    "/auth/me"
  );

  const admin =
    getAdminFromResponse(response);

  if (admin) {
    localStorage.setItem(
      ADMIN_KEY,
      JSON.stringify(admin)
    );
  }

  return (
    response?.data?.data ??
    response?.data ??
    admin
  );
};

export const refreshAdminSession = async () => {
  try {
    return await getCurrentAdmin();
  } catch (error) {
    if (
      error?.response?.status === 401
    ) {
      logoutAdmin();
    }

    throw error;
  }
};

export default {
  loginAdmin,
  logoutAdmin,
  getStoredToken,
  getStoredAdmin,
  isAdminAuthenticated,
  getCurrentAdmin,
  refreshAdminSession,
};