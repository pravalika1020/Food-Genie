import apiClient from "./apiClient";

const getUsers = async (params = {}) => {
  const response = await apiClient.get("/admin/users", {
    params,
  });

  return response.data;
};

const getUserById = async (userId) => {
  const response = await apiClient.get(`/admin/users/${userId}`);

  return response.data;
};

const updateUserStatus = async (userId, status) => {
  const response = await apiClient.patch(
    `/admin/users/${userId}/status`,
    { status }
  );

  return response.data;
};

export {
  getUsers,
  getUserById,
  updateUserStatus,
};

export default {
  getUsers,
  getUserById,
  updateUserStatus,
};