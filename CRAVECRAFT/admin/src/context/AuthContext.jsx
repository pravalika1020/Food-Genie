import { createContext, useContext, useEffect, useState } from "react";
import apiClient from "../api/apiClient";

const AuthContext = createContext(null);

const getStoredAdmin = () => {
  try {
    const storedAdmin =
      localStorage.getItem("cravecraft_admin_user") ||
      localStorage.getItem("adminUser");

    return storedAdmin ? JSON.parse(storedAdmin) : null;
  } catch (error) {
    console.error("Failed to read stored admin:", error);
    return null;
  }
};

const getStoredToken = () => {
  return (
    localStorage.getItem("cravecraft_admin_token") ||
    localStorage.getItem("adminToken") ||
    localStorage.getItem("token") ||
    null
  );
};

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(getStoredAdmin);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const storedAdmin = getStoredAdmin();

    if (storedAdmin) {
      setAdmin(storedAdmin);
    }
  }, []);

  const login = async (email, password) => {
    setLoading(true);

    try {
      const response = await apiClient.post("/auth/login", {
        email,
        identifier: email,
        password,
      });

      const data = response?.data?.data || response?.data || {};

      const token =
        data.token ||
        data.accessToken ||
        data.admin?.token ||
        data.user?.token;

      const loggedInAdmin = data.admin || data.user || data;

      if (token) {
        localStorage.setItem("cravecraft_admin_token", token);
      }

      if (loggedInAdmin) {
        setAdmin(loggedInAdmin);

        localStorage.setItem(
          "cravecraft_admin_user",
          JSON.stringify(loggedInAdmin)
        );
      }

      return response;
    } catch (error) {
      console.error(
        "Admin login failed:",
        error.response?.data || error
      );

      throw (
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Admin login failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);

    try {
      await apiClient.post("/auth/logout");
    } catch (error) {
      console.error("Admin logout request failed:", error);
    } finally {
      localStorage.removeItem("cravecraft_admin_token");
      localStorage.removeItem("adminToken");
      localStorage.removeItem("token");
      localStorage.removeItem("cravecraft_admin_user");
      localStorage.removeItem("adminUser");

      setAdmin(null);
      setLoading(false);
    }
  };

  const value = {
    admin,
    user: admin,
    loading,
    isAuthenticated: Boolean(getStoredToken()),
    login,
    logout,
    getStoredAdmin,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return context;
};

export default AuthContext;