import apiClient from "./api";

const unwrapResponse = (response) => {
  return (
    response?.data?.data ??
    response?.data ??
    {}
  );
};

export const getRestaurants = async (params = {}) => {
  const response = await apiClient.get(
    "/admin/restaurants",
    { params }
  );

  return unwrapResponse(response);
};

export const getRestaurantById = async (id) => {
  if (!id) {
    throw new Error("Restaurant ID is required.");
  }

  const response = await apiClient.get(
    `/admin/restaurants/${id}`
  );

  return unwrapResponse(response);
};

export const createRestaurant = async (restaurantData) => {
  const response = await apiClient.post(
    "/restaurants",
    restaurantData
  );

  return unwrapResponse(response);
};

export const updateRestaurant = async (
  id,
  restaurantData
) => {
  if (!id) {
    throw new Error("Restaurant ID is required.");
  }

  const response = await apiClient.patch(
    `/restaurants/${id}`,
    restaurantData
  );

  return unwrapResponse(response);
};

export const updateRestaurantStatus = async (
  id,
  status
) => {
  if (!id) {
    throw new Error("Restaurant ID is required.");
  }

  if (!status) {
    throw new Error("Restaurant status is required.");
  }

  const response = await apiClient.patch(
    `/admin/restaurants/${id}/status`,
    { status }
  );

  return unwrapResponse(response);
};

export const approveRestaurant = async (id) => {
  if (!id) {
    throw new Error("Restaurant ID is required.");
  }

  const response = await apiClient.patch(
    `/admin/restaurants/${id}/approve`
  );

  return unwrapResponse(response);
};

export const rejectRestaurant = async (
  id,
  reason = ""
) => {
  if (!id) {
    throw new Error("Restaurant ID is required.");
  }

  const response = await apiClient.patch(
    `/admin/restaurants/${id}/reject`,
    { reason }
  );

  return unwrapResponse(response);
};

export const deleteRestaurant = async (id) => {
  if (!id) {
    throw new Error("Restaurant ID is required.");
  }

  const response = await apiClient.delete(
    `/restaurants/${id}`
  );

  return unwrapResponse(response);
};

export default {
  getRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  updateRestaurantStatus,
  approveRestaurant,
  rejectRestaurant,
  deleteRestaurant,
};