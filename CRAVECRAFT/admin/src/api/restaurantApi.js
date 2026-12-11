import apiClient from "./apiClient";

const getRestaurants = async (params = {}) => {
  const response = await apiClient.get("/admin/restaurants", {
    params,
  });

  return response.data;
};

const getRestaurantById = async (restaurantId) => {
  const response = await apiClient.get(
    `/admin/restaurants/${restaurantId}`
  );

  return response.data;
};

const updateRestaurantStatus = async (restaurantId, status) => {
  const response = await apiClient.patch(
    `/admin/restaurants/${restaurantId}/status`,
    { status }
  );

  return response.data;
};

const approveRestaurant = async (restaurantId) => {
  const response = await apiClient.patch(
    `/admin/restaurants/${restaurantId}/approve`
  );

  return response.data;
};

const rejectRestaurant = async (restaurantId, reason = "") => {
  const response = await apiClient.patch(
    `/admin/restaurants/${restaurantId}/reject`,
    { reason }
  );

  return response.data;
};

export {
  getRestaurants,
  getRestaurantById,
  updateRestaurantStatus,
  approveRestaurant,
  rejectRestaurant,
};

export default {
  getRestaurants,
  getRestaurantById,
  updateRestaurantStatus,
  approveRestaurant,
  rejectRestaurant,
};