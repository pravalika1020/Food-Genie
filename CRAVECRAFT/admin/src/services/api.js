import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

apiClient.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem(
        "cravecraft_admin_token"
      ) ||
      localStorage.getItem("adminToken") ||
      localStorage.getItem("token");

    if (token) {
      config.headers.Authorization =
        `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error?.response?.status === 401
    ) {
      localStorage.removeItem(
        "cravecraft_admin_token"
      );
      localStorage.removeItem("adminToken");
    }

    return Promise.reject(error);
  }
);

export const get = (url, config = {}) =>
  apiClient.get(url, config);

export const post = (
  url,
  data = {},
  config = {}
) => apiClient.post(url, data, config);

export const put = (
  url,
  data = {},
  config = {}
) => apiClient.put(url, data, config);

export const patch = (
  url,
  data = {},
  config = {}
) => apiClient.patch(url, data, config);

export const del = (
  url,
  config = {}
) => apiClient.delete(url, config);

export default apiClient;