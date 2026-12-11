import API from "./api";

const TOKEN_KEY = "cravecraft_restaurant_token";
const USER_KEY = "cravecraft_restaurant_user";
const LOGIN_KEY = "cravecraft_restaurant_logged_in";

const authService = {
  /**
   * Restaurant owner login
   */
  async login(email, password) {
    try {
      const response = await API.post("/auth/login", {
        email,
        password,
      });

      const data = response.data || {};

      const token =
        data.token ||
        data.accessToken ||
        data.data?.token ||
        data.data?.accessToken;

      const user =
        data.user ||
        data.data?.user ||
        data.restaurantOwner ||
        null;

      if (!token) {
        throw new Error(
          data.message || "Authentication token was not returned."
        );
      }

      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(LOGIN_KEY, "true");

      if (user) {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
      }

      return {
        success: true,
        token,
        user,
        message: data.message || "Login successful.",
      };
    } catch (error) {
      console.error("Restaurant login failed:", error);

      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Login failed. Please check your credentials."
      );
    }
  },

  /**
   * Restaurant owner registration
   */
  async register(userData) {
    try {
      const response = await API.post("/auth/register", userData);

      const data = response.data || {};

      const token =
        data.token ||
        data.accessToken ||
        data.data?.token ||
        data.data?.accessToken;

      const user =
        data.user ||
        data.data?.user ||
        data.restaurantOwner ||
        null;

      if (token) {
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(LOGIN_KEY, "true");
      }

      if (user) {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
      }

      return {
        success: true,
        token: token || null,
        user,
        message: data.message || "Registration successful.",
      };
    } catch (error) {
      console.error("Restaurant registration failed:", error);

      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Registration failed. Please try again."
      );
    }
  },

  /**
   * Get currently authenticated user
   */
  async getCurrentUser() {
    try {
      const response = await API.get("/auth/me");

      const data = response.data || {};

      const user =
        data.user ||
        data.data?.user ||
        data.restaurantOwner ||
        data.data ||
        null;

      if (user) {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
      }

      return user;
    } catch (error) {
      console.error("Failed to fetch current user:", error);

      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Unable to fetch user information."
      );
    }
  },

  /**
   * Request password reset
   */
  async forgotPassword(email) {
    try {
      const response = await API.post("/auth/forgot-password", {
        email,
      });

      return {
        success: true,
        message:
          response.data?.message ||
          "Password reset instructions have been sent.",
      };
    } catch (error) {
      console.error("Forgot password failed:", error);

      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Unable to process password reset request."
      );
    }
  },

  /**
   * Reset password using reset token
   */
  async resetPassword(token, password) {
    try {
      const response = await API.post("/auth/reset-password", {
        token,
        password,
      });

      return {
        success: true,
        message:
          response.data?.message ||
          "Password reset successfully.",
      };
    } catch (error) {
      console.error("Reset password failed:", error);

      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Unable to reset password."
      );
    }
  },

  /**
   * Change password for authenticated restaurant owner
   */
  async changePassword(currentPassword, newPassword) {
    try {
      const response = await API.put("/auth/change-password", {
        currentPassword,
        newPassword,
      });

      return {
        success: true,
        message:
          response.data?.message ||
          "Password changed successfully.",
      };
    } catch (error) {
      console.error("Change password failed:", error);

      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Unable to change password."
      );
    }
  },

  /**
   * Logout
   */
  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(LOGIN_KEY);
  },

  /**
   * Get stored authentication token
   */
  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },

  /**
   * Get stored restaurant owner
   */
  getStoredUser() {
    const user = localStorage.getItem(USER_KEY);

    if (!user) {
      return null;
    }

    try {
      return JSON.parse(user);
    } catch (error) {
      console.error("Invalid stored user data:", error);
      localStorage.removeItem(USER_KEY);
      return null;
    }
  },

  /**
   * Check whether the restaurant panel is authenticated
   */
  isAuthenticated() {
    return Boolean(
      localStorage.getItem(TOKEN_KEY) &&
        localStorage.getItem(LOGIN_KEY) === "true"
    );
  },

  /**
   * Clear all authentication data
   */
  clearAuth() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(LOGIN_KEY);
  },
};

export default authService;