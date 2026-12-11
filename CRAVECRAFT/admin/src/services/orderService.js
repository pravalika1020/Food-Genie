import apiClient from "./api";

const unwrapResponse = (response) => {
  return (
    response?.data?.data ??
    response?.data ??
    {}
  );
};

export const getOrders = async (params = {}) => {
  const response = await apiClient.get(
    "/admin/orders",
    { params }
  );

  return unwrapResponse(response);
};

export const getOrderById = async (id) => {
  if (!id) {
    throw new Error(
      "Order ID is required."
    );
  }

  const response = await apiClient.get(
    `/admin/orders/${id}`
  );

  return unwrapResponse(response);
};

export const updateOrderStatus = async (
  id,
  status
) => {
  if (!id) {
    throw new Error(
      "Order ID is required."
    );
  }

  if (!status) {
    throw new Error(
      "Order status is required."
    );
  }

  const response = await apiClient.patch(
    `/admin/orders/${id}/status`,
    {
      status,
    }
  );

  return unwrapResponse(response);
};

export const cancelOrder = async (
  id,
  reason = ""
) => {
  if (!id) {
    throw new Error(
      "Order ID is required."
    );
  }

  const response = await apiClient.patch(
    `/admin/orders/${id}/status`,
    {
      status: "cancelled",
      reason,
    }
  );

  return unwrapResponse(response);
};

export const getOrdersByStatus = async (
  status,
  params = {}
) => {
  if (!status) {
    throw new Error(
      "Order status is required."
    );
  }

  const response = await apiClient.get(
    "/admin/orders",
    {
      params: {
        ...params,
        status,
      },
    }
  );

  return unwrapResponse(response);
};

export const getRecentOrders = async (
  limit = 10
) => {
  const response = await apiClient.get(
    "/admin/orders",
    {
      params: {
        limit,
        sort: "-createdAt",
      },
    }
  );

  return unwrapResponse(response);
};

export default {
  getOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  getOrdersByStatus,
  getRecentOrders,
};