export { default as apiClient } from "./apiClient";

export {
  loginAdmin,
  getAdminToken,
  getStoredAdmin,
  isAdminAuthenticated,
  logoutAdmin,
} from "./authApi";

export {
  getDashboard,
  getAnalytics as getDashboardAnalytics,
} from "./dashboardApi";

export {
  getUsers,
  getUserById,
  updateUserStatus,
} from "./userApi";

export {
  getRestaurants,
  getRestaurantById,
  updateRestaurantStatus,
  approveRestaurant,
  rejectRestaurant,
} from "./restaurantApi";

export {
  getOrders,
  getOrderById,
  updateOrderStatus,
} from "./orderApi";

export {
  getAnalytics,
} from "./analyticsApi";