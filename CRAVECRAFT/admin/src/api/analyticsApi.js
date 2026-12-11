import apiClient from "./apiClient";

const getAnalytics = async (params = {}) => {
  const response = await apiClient.get("/admin/analytics", {
    params,
  });

  return response.data;
};

export {
  getAnalytics,
};

export default {
  getAnalytics,
};