import { create } from "zustand";

import {
  getRestaurants,
  getRestaurantById,
  searchRestaurants,
  getNearbyRestaurants,
  getRestaurantMenu,
  type Restaurant,
} from "../services/restaurantService";

import type { Food } from "../services/foodService";

type RestaurantState = {
  restaurants: Restaurant[];
  selectedRestaurant: Restaurant | null;
  menu: Food[];
  error: string | null;

  fetchRestaurants: () => Promise<void>;

  fetchRestaurantById: (
    id: string
  ) => Promise<void>;

  search: (
    query: string
  ) => Promise<void>;

  fetchNearby: (
    latitude: number,
    longitude: number,
    radius?: number
  ) => Promise<void>;

  fetchMenu: (
    restaurantId: string
  ) => Promise<void>;

  clearSelectedRestaurant: () => void;
  clearError: () => void;
};

export const useRestaurantStore =
  create<RestaurantState>((set) => ({
    restaurants: [],
    selectedRestaurant: null,
    menu: [],
    error: null,

    fetchRestaurants: async () => {
      try {
        set({ error: null });

        const response =
          await getRestaurants();

        set({
          restaurants:
            response.restaurants || [],
        });
      } catch (error: any) {
        set({
          error:
            error?.message ||
            "Failed to load restaurants.",
        });
      }
    },

    fetchRestaurantById: async (
      id: string
    ) => {
      try {
        set({ error: null });

        const response =
          await getRestaurantById(id);

        set({
          selectedRestaurant:
            response.restaurant || null,
        });
      } catch (error: any) {
        set({
          error:
            error?.message ||
            "Failed to load restaurant.",
        });
      }
    },

    search: async (query: string) => {
      try {
        set({ error: null });

        const response =
          await searchRestaurants(query);

        set({
          restaurants:
            response.restaurants || [],
        });
      } catch (error: any) {
        set({
          error:
            error?.message ||
            "Failed to search restaurants.",
        });
      }
    },

    fetchNearby: async (
      latitude: number,
      longitude: number,
      radius?: number
    ) => {
      try {
        set({ error: null });

        /*
         * getNearbyRestaurants expects:
         * latitude, longitude, radius
         */
        const response =
          await getNearbyRestaurants(
            latitude,
            longitude,
            radius
          );

        set({
          restaurants:
            response.restaurants || [],
        });
      } catch (error: any) {
        set({
          error:
            error?.message ||
            "Failed to load nearby restaurants.",
        });
      }
    },

    fetchMenu: async (
      restaurantId: string
    ) => {
      try {
        set({ error: null });

        const response =
          await getRestaurantMenu(
            restaurantId
          );

        set({
          menu: response.foods || [],
        });
      } catch (error: any) {
        set({
          menu: [],
          error:
            error?.message ||
            "Failed to load restaurant menu.",
        });
      }
    },

    clearSelectedRestaurant: () => {
      set({
        selectedRestaurant: null,
        menu: [],
      });
    },

    clearError: () => {
      set({
        error: null,
      });
    },
  }));