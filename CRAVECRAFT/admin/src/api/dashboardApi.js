import apiClient from "./apiClient";

const getDashboard = async (params = {}) => {
  const response = await apiClient.get("/admin/dashboard", {
    params,
  });

  return response.data;
};

const getAnalytics = async (params = {}) => {
  const response = await apiClient.get("/admin/analytics", {
    params,
  });

  return response.data;
};

export {
  getDashboard,
  getAnalytics,
};

export default {
  getDashboard,
  getAnalytics,
};