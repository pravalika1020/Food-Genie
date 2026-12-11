import api from "./api";

import type { Food } from "./foodService";

export type Restaurant = {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  logo?: string;
  cuisine?: string[];
  rating?: number;
  deliveryTime?: number;
  deliveryFee?: number;
  isOpen?: boolean;
  address?: string;
  location?: {
    latitude?: number;
    longitude?: number;
  };
};

export type RestaurantResponse = {
  success: boolean;
  message?: string;
  restaurant?: Restaurant;
  restaurants?: Restaurant[];
  data?: unknown;
};

export type RestaurantMenuResponse = {
  success: boolean;
  message?: string;
  foods?: Food[];
  data?: unknown;
};

export type RestaurantSearchParams = {
  search?: string;
  category?: string;
  latitude?: number;
  longitude?: number;
  page?: number;
  limit?: number;
};

export const getRestaurants = async (
  params?: RestaurantSearchParams
): Promise<RestaurantResponse> => {
  const response = await api.get<RestaurantResponse>(
    "/restaurants",
    {
      params,
    }
  );

  return response.data;
};

export const getRestaurantById = async (
  restaurantId: string
): Promise<RestaurantResponse> => {
  const response = await api.get<RestaurantResponse>(
    `/restaurants/${restaurantId}`
  );

  return response.data;
};

export const searchRestaurants = async (
  search: string
): Promise<RestaurantResponse> => {
  const response = await api.get<RestaurantResponse>(
    "/restaurants",
    {
      params: {
        search,
      },
    }
  );

  return response.data;
};

export const getNearbyRestaurants = async (
  latitude: number,
  longitude: number,
  radius?: number
): Promise<RestaurantResponse> => {
  const response = await api.get<RestaurantResponse>(
    "/restaurants/nearby",
    {
      params: {
        latitude,
        longitude,
        ...(radius !== undefined ? { radius } : {}),
      },
    }
  );

  return response.data;
};

export const getRestaurantMenu = async (
  restaurantId: string
): Promise<RestaurantMenuResponse> => {
  const response = await api.get<RestaurantMenuResponse>(
    `/restaurants/${restaurantId}/menu`
  );

  return response.data;
};

export default {
  getRestaurants,
  getRestaurantById,
  searchRestaurants,
  getNearbyRestaurants,
  getRestaurantMenu,
};