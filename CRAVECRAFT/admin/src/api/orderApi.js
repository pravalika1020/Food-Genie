import apiClient from "./apiClient";

const getOrders = async (params = {}) => {
  const response = await apiClient.get("/admin/orders", {
    params,
  });

  return response.data;
};

const getOrderById = async (orderId) => {
  const response = await apiClient.get(`/admin/orders/${orderId}`);

  return response.data;
};

const updateOrderStatus = async (orderId, status) => {
  const response = await apiClient.patch(
    `/admin/orders/${orderId}/status`,
    { status }
  );

  return response.data;
};

export {
  getOrders,
  getOrderById,
  updateOrderStatus,
};

export default {
  getOrders,
  getOrderById,
  updateOrderStatus,
};