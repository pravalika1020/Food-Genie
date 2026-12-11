import API from "./api";

const orderService = {
  /**
   * Get restaurant orders.
   *
   * @param {Object} params
   * @param {string} params.status
   * @param {string} params.search
   * @param {number} params.page
   * @param {number} params.limit
   */
  async getOrders(params = {}) {
    try {
      const response = await API.get("/orders/restaurant", {
        params,
      });

      return response.data?.data || response.data || [];
    } catch (error) {
      console.error("Failed to fetch restaurant orders:", error);

      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Unable to load restaurant orders."
      );
    }
  },

  /**
   * Get a single order by ID.
   */
  async getOrder(id) {
    try {
      const response = await API.get(`/orders/${id}`);

      return response.data?.data || response.data || null;
    } catch (error) {
      console.error("Failed to fetch order:", error);

      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Unable to load order details."
      );
    }
  },

  /**
   * Update order status.
   */
  async updateOrderStatus(id, status) {
    try {
      const response = await API.patch(`/orders/${id}/status`, {
        status,
      });

      return response.data?.data || response.data || {};
    } catch (error) {
      console.error("Failed to update order status:", error);

      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Unable to update order status."
      );
    }
  },

  /**
   * Confirm an order.
   */
  async confirmOrder(id) {
    return this.updateOrderStatus(id, "confirmed");
  },

  /**
   * Start preparing an order.
   */
  async startPreparing(id) {
    return this.updateOrderStatus(id, "preparing");
  },

  /**
   * Mark order as ready.
   */
  async markReady(id) {
    return this.updateOrderStatus(id, "ready");
  },

  /**
   * Cancel an order.
   */
  async cancelOrder(id, reason = "") {
    try {
      const response = await API.patch(`/orders/${id}/cancel`, {
        reason,
      });

      return response.data?.data || response.data || {};
    } catch (error) {
      console.error("Failed to cancel order:", error);

      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Unable to cancel order."
      );
    }
  },

  /**
   * Get restaurant order statistics.
   */
  async getOrderStats(params = {}) {
    try {
      const response = await API.get("/orders/restaurant/stats", {
        params,
      });

      return response.data?.data || response.data || {};
    } catch (error) {
      console.error("Failed to fetch order statistics:", error);

      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Unable to load order statistics."
      );
    }
  },

  /**
   * Get recent restaurant orders.
   */
  async getRecentOrders(limit = 10) {
    try {
      const response = await API.get("/orders/restaurant/recent", {
        params: {
          limit,
        },
      });

      return response.data?.data || response.data || [];
    } catch (error) {
      console.error("Failed to fetch recent orders:", error);

      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Unable to load recent orders."
      );
    }
  },

  /**
   * Get orders by status.
   */
  async getOrdersByStatus(status, params = {}) {
    return this.getOrders({
      ...params,
      status,
    });
  },

  /**
   * Get pending orders.
   */
  async getPendingOrders(params = {}) {
    return this.getOrdersByStatus("pending", params);
  },

  /**
   * Get confirmed orders.
   */
  async getConfirmedOrders(params = {}) {
    return this.getOrdersByStatus("confirmed", params);
  },

  /**
   * Get preparing orders.
   */
  async getPreparingOrders(params = {}) {
    return this.getOrdersByStatus("preparing", params);
  },

  /**
   * Get ready orders.
   */
  async getReadyOrders(params = {}) {
    return this.getOrdersByStatus("ready", params);
  },

  /**
   * Get completed orders.
   */
  async getCompletedOrders(params = {}) {
    return this.getOrdersByStatus("delivered", params);
  },
};

export default orderService;