import api from "./api";

export type Food = {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  price: number;
  discountPrice?: number;
  category?: string;
  restaurant?: string;
  rating?: number;
  isVeg?: boolean;
  isAvailable?: boolean;
  preparationTime?: number;
};

export type FoodResponse = {
  success: boolean;
  message?: string;
  food?: Food;
  foods?: Food[];
  data?: unknown;
};

export type FoodSearchParams = {
  search?: string;
  restaurantId?: string;
  category?: string;
  isVeg?: boolean;
  page?: number;
  limit?: number;
};

export const getFoods = async (
  params?: FoodSearchParams
): Promise<FoodResponse> => {
  const response = await api.get<FoodResponse>("/foods", {
    params,
  });

  return response.data;
};

export const getFoodById = async (
  foodId: string
): Promise<FoodResponse> => {
  const response = await api.get<FoodResponse>(
    `/foods/${foodId}`
  );

  return response.data;
};

export const searchFoods = async (
  search: string
): Promise<FoodResponse> => {
  const response = await api.get<FoodResponse>("/foods", {
    params: {
      search,
    },
  });

  return response.data;
};

export const getFoodsByRestaurant = async (
  restaurantId: string
): Promise<FoodResponse> => {
  const response = await api.get<FoodResponse>("/foods", {
    params: {
      restaurantId,
    },
  });

  return response.data;
};

export const getFoodsByCategory = async (
  category: string
): Promise<FoodResponse> => {
  const response = await api.get<FoodResponse>("/foods", {
    params: {
      category,
    },
  });

  return response.data;
};

export default {
  getFoods,
  getFoodById,
  searchFoods,
  getFoodsByRestaurant,
  getFoodsByCategory,
};