import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";
import API from "../services/api";

const RestaurantContext = createContext(null);

export function RestaurantProvider({ children }) {
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);

  const loadRestaurant = async () => {
    if (!isAuthenticated) {
      setRestaurant(null);
      setLoading(false);
      return null;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await API.get("/restaurants/me");

      const data =
        response.data?.data ||
        response.data?.restaurant ||
        response.data ||
        null;

      setRestaurant(data);

      return data;
    } catch (err) {
      console.error("Failed to load restaurant:", err);

      const message =
        err.response?.data?.message ||
        err.message ||
        "Unable to load restaurant information.";

      setError(message);
      setRestaurant(null);

      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) {
      return;
    }

    loadRestaurant().catch(() => {
      // Error is already stored in state.
    });
  }, [isAuthenticated, authLoading, user?.id]);

  const updateRestaurant = async (restaurantData) => {
    try {
      setUpdating(true);
      setError(null);

      const id = restaurant?._id || restaurant?.id;

      let response;

      if (id) {
        response = await API.put(`/restaurants/${id}`, restaurantData);
      } else {
        response = await API.put("/restaurants/me", restaurantData);
      }

      const updatedRestaurant =
        response.data?.data ||
        response.data?.restaurant ||
        response.data;

      setRestaurant(updatedRestaurant);

      return updatedRestaurant;
    } catch (err) {
      console.error("Failed to update restaurant:", err);

      const message =
        err.response?.data?.message ||
        err.message ||
        "Unable to update restaurant information.";

      setError(message);

      throw new Error(message);
    } finally {
      setUpdating(false);
    }
  };

  const updateRestaurantStatus = async (isOpen) => {
    try {
      setUpdating(true);
      setError(null);

      const id = restaurant?._id || restaurant?.id;

      let response;

      if (id) {
        response = await API.patch(`/restaurants/${id}/status`, {
          isOpen,
        });
      } else {
        response = await API.patch("/restaurants/me/status", {
          isOpen,
        });
      }

      const updatedRestaurant =
        response.data?.data ||
        response.data?.restaurant ||
        response.data;

      setRestaurant((current) => ({
        ...(current || {}),
        ...(updatedRestaurant || {}),
        isOpen,
      }));

      return updatedRestaurant;
    } catch (err) {
      console.error("Failed to update restaurant status:", err);

      const message =
        err.response?.data?.message ||
        err.message ||
        "Unable to update restaurant status.";

      setError(message);

      throw new Error(message);
    } finally {
      setUpdating(false);
    }
  };

  const clearError = () => {
    setError(null);
  };

  const refreshRestaurant = async () => {
    return loadRestaurant();
  };

  const value = useMemo(
    () => ({
      restaurant,
      loading: loading || authLoading,
      updating,
      error,

      isOpen: Boolean(restaurant?.isOpen),
      isActive: restaurant?.isActive !== false,

      loadRestaurant,
      refreshRestaurant,
      updateRestaurant,
      updateRestaurantStatus,
      clearError,
    }),
    [
      restaurant,
      loading,
      authLoading,
      updating,
      error,
    ]
  );

  return (
    <RestaurantContext.Provider value={value}>
      {children}
    </RestaurantContext.Provider>
  );
}

export function useRestaurant() {
  const context = useContext(RestaurantContext);

  if (!context) {
    throw new Error(
      "useRestaurant must be used inside a RestaurantProvider"
    );
  }

  return context;
}

export default RestaurantContext;