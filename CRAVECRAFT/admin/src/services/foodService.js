import apiClient from "./api";

const unwrapResponse = (response) => {
  return (
    response?.data?.data ??
    response?.data ??
    {}
  );
};

export const getFoods = async (params = {}) => {
  const response = await apiClient.get(
    "/foods",
    { params }
  );

  return unwrapResponse(response);
};

export const getFoodById = async (id) => {
  if (!id) {
    throw new Error(
      "Food ID is required."
    );
  }

  const response = await apiClient.get(
    `/foods/${id}`
  );

  return unwrapResponse(response);
};

export const createFood = async (foodData) => {
  const response = await apiClient.post(
    "/foods",
    foodData
  );

  return unwrapResponse(response);
};

export const updateFood = async (
  id,
  foodData
) => {
  if (!id) {
    throw new Error(
      "Food ID is required."
    );
  }

  const response = await apiClient.patch(
    `/foods/${id}`,
    foodData
  );

  return unwrapResponse(response);
};

export const deleteFood = async (id) => {
  if (!id) {
    throw new Error(
      "Food ID is required."
    );
  }

  const response = await apiClient.delete(
    `/foods/${id}`
  );

  return unwrapResponse(response);
};

export const updateFoodStatus = async (
  id,
  status
) => {
  if (!id) {
    throw new Error(
      "Food ID is required."
    );
  }

  const response = await apiClient.patch(
    `/foods/${id}/status`,
    { status }
  );

  return unwrapResponse(response);
};

export const updateFoodAvailability = async (
  id,
  isAvailable
) => {
  if (!id) {
    throw new Error(
      "Food ID is required."
    );
  }

  const response = await apiClient.patch(
    `/foods/${id}/availability`,
    {
      isAvailable,
    }
  );

  return unwrapResponse(response);
};

export default {
  getFoods,
  getFoodById,
  createFood,
  updateFood,
  deleteFood,
  updateFoodStatus,
  updateFoodAvailability,
};