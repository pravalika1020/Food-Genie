import API from "./api";

/**
 * Restaurant Analytics Service
 *
 * Handles analytics-related API requests for the
 * CraveCraft restaurant panel.
 */

const analyticsService = {
  /**
   * Get restaurant analytics.
   *
   * @param {Object} params
   * @param {string} params.period - daily | weekly | monthly | yearly
   * @param {string} params.startDate - Optional start date
   * @param {string} params.endDate - Optional end date
   */
  async getAnalytics(params = {}) {
    try {
      const response = await API.get("/analytics/restaurant", {
        params,
      });

      return response.data?.data || response.data || {};
    } catch (error) {
      console.error(
        "Failed to fetch restaurant analytics:",
        error
      );

      throw (
        error.response?.data?.message ||
        error.message ||
        "Unable to load restaurant analytics."
      );
    }
  },

  /**
   * Get revenue analytics.
   */
  async getRevenueAnalytics(params = {}) {
    try {
      const response = await API.get("/analytics/restaurant/revenue", {
        params,
      });

      return response.data?.data || response.data || {};
    } catch (error) {
      console.error(
        "Failed to fetch revenue analytics:",
        error
      );

      throw (
        error.response?.data?.message ||
        error.message ||
        "Unable to load revenue analytics."
      );
    }
  },

  /**
   * Get order analytics.
   */
  async getOrderAnalytics(params = {}) {
    try {
      const response = await API.get("/analytics/restaurant/orders", {
        params,
      });

      return response.data?.data || response.data || {};
    } catch (error) {
      console.error(
        "Failed to fetch order analytics:",
        error
      );

      throw (
        error.response?.data?.message ||
        error.message ||
        "Unable to load order analytics."
      );
    }
  },

  /**
   * Get food performance analytics.
   */
  async getFoodAnalytics(params = {}) {
    try {
      const response = await API.get("/analytics/restaurant/foods", {
        params,
      });

      return response.data?.data || response.data || {};
    } catch (error) {
      console.error(
        "Failed to fetch food analytics:",
        error
      );

      throw (
        error.response?.data?.message ||
        error.message ||
        "Unable to load food analytics."
      );
    }
  },

  /**
   * Get customer analytics.
   */
  async getCustomerAnalytics(params = {}) {
    try {
      const response = await API.get("/analytics/restaurant/customers", {
        params,
      });

      return response.data?.data || response.data || {};
    } catch (error) {
      console.error(
        "Failed to fetch customer analytics:",
        error
      );

      throw (
        error.response?.data?.message ||
        error.message ||
        "Unable to load customer analytics."
      );
    }
  },
};

export default analyticsService;