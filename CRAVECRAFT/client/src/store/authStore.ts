import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  login as loginUser,
  register as registerUser,
  getCurrentUser,
  logout as logoutUser,
  type AuthUser,
  type LoginPayload,
  type RegisterPayload,
} from "../services/authService";

const TOKEN_KEY = "cravecraft_auth_token";
const USER_KEY = "cravecraft_auth_user";

type AuthState = {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  initialized: boolean;

  initialize: () => Promise<void>;
  login: (payload: LoginPayload) => Promise<boolean>;
  register: (payload: RegisterPayload) => Promise<boolean>;
  refreshUser: () => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
};

const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  initialized: false,

  initialize: async () => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const storedToken = await AsyncStorage.getItem(TOKEN_KEY);
      const storedUser = await AsyncStorage.getItem(USER_KEY);

      if (!storedToken) {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          initialized: true,
          isLoading: false,
        });

        return;
      }

      let user: AuthUser | null = null;

      if (storedUser) {
        try {
          user = JSON.parse(storedUser) as AuthUser;
        } catch {
          await AsyncStorage.removeItem(USER_KEY);
        }
      }

      set({
        token: storedToken,
        user,
        isAuthenticated: true,
      });

      try {
        const response = await getCurrentUser();

        if (response.user) {
          await AsyncStorage.setItem(
            USER_KEY,
            JSON.stringify(response.user)
          );

          set({
            user: response.user,
          });
        }
      } catch {
        await AsyncStorage.removeItem(TOKEN_KEY);
        await AsyncStorage.removeItem(USER_KEY);

        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      }
    } catch (error) {
      set({
        error: getErrorMessage(error),
        user: null,
        token: null,
        isAuthenticated: false,
      });
    } finally {
      set({
        initialized: true,
        isLoading: false,
      });
    }
  },

  login: async (payload) => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const response = await loginUser(payload);

      if (!response.token) {
        throw new Error(
          response.message ||
            "Login failed. No authentication token received."
        );
      }

      await AsyncStorage.setItem(TOKEN_KEY, response.token);

      if (response.user) {
        await AsyncStorage.setItem(
          USER_KEY,
          JSON.stringify(response.user)
        );
      }

      set({
        token: response.token,
        user: response.user ?? null,
        isAuthenticated: true,
        error: null,
      });

      return true;
    } catch (error) {
      set({
        error: getErrorMessage(error),
        isAuthenticated: false,
      });

      return false;
    } finally {
      set({
        isLoading: false,
      });
    }
  },

  register: async (payload) => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const response = await registerUser(payload);

      if (!response.token) {
        throw new Error(
          response.message ||
            "Registration successful, but no authentication token was received."
        );
      }

      await AsyncStorage.setItem(TOKEN_KEY, response.token);

      if (response.user) {
        await AsyncStorage.setItem(
          USER_KEY,
          JSON.stringify(response.user)
        );
      }

      set({
        token: response.token,
        user: response.user ?? null,
        isAuthenticated: true,
        error: null,
      });

      return true;
    } catch (error) {
      set({
        error: getErrorMessage(error),
        isAuthenticated: false,
      });

      return false;
    } finally {
      set({
        isLoading: false,
      });
    }
  },

  refreshUser: async () => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const response = await getCurrentUser();

      if (!response.user) {
        throw new Error(
          response.message ||
            "Unable to retrieve user information."
        );
      }

      await AsyncStorage.setItem(
        USER_KEY,
        JSON.stringify(response.user)
      );

      set({
        user: response.user,
        isAuthenticated: true,
        error: null,
      });

      return true;
    } catch (error) {
      set({
        error: getErrorMessage(error),
      });

      return false;
    } finally {
      set({
        isLoading: false,
      });
    }
  },

  logout: async () => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      await logoutUser();
    } catch {
      // Clear local authentication even if server logout fails.
    } finally {
      await AsyncStorage.removeItem(TOKEN_KEY);
      await AsyncStorage.removeItem(USER_KEY);

      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    }
  },

  clearError: () => {
    set({
      error: null,
    });
  },
}));

export default useAuthStore;