import apiClient from "./api";

const unwrapResponse = (response) => {
  return (
    response?.data?.data ??
    response?.data ??
    {}
  );
};

export const getDashboardAnalytics = async (
  params = {}
) => {
  const response = await apiClient.get(
    "/admin/analytics",
    {
      params,
    }
  );

  return unwrapResponse(response);
};

export const getRevenueAnalytics = async (
  params = {}
) => {
  const response = await apiClient.get(
    "/admin/analytics/revenue",
    {
      params,
    }
  );

  return unwrapResponse(response);
};

export const getOrderAnalytics = async (
  params = {}
) => {
  const response = await apiClient.get(
    "/admin/analytics/orders",
    {
      params,
    }
  );

  return unwrapResponse(response);
};

export const getUserAnalytics = async (
  params = {}
) => {
  const response = await apiClient.get(
    "/admin/analytics/users",
    {
      params,
    }
  );

  return unwrapResponse(response);
};

export const getRestaurantAnalytics = async (
  params = {}
) => {
  const response = await apiClient.get(
    "/admin/analytics/restaurants",
    {
      params,
    }
  );

  return unwrapResponse(response);
};

export const getFoodAnalytics = async (
  params = {}
) => {
  const response = await apiClient.get(
    "/admin/analytics/foods",
    {
      params,
    }
  );

  return unwrapResponse(response);
};

export const getAIAnalytics = async (
  params = {}
) => {
  const response = await apiClient.get(
    "/admin/analytics/ai",
    {
      params,
    }
  );

  return unwrapResponse(response);
};

export const getAnalyticsSummary = async (
  params = {}
) => {
  const response = await apiClient.get(
    "/admin/analytics/summary",
    {
      params,
    }
  );

  return unwrapResponse(response);
};

export default {
  getDashboardAnalytics,
  getRevenueAnalytics,
  getOrderAnalytics,
  getUserAnalytics,
  getRestaurantAnalytics,
  getFoodAnalytics,
  getAIAnalytics,
  getAnalyticsSummary,
};