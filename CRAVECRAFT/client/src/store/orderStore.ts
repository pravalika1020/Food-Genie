import { create } from "zustand";

import {
  createOrder,
  getOrders,
  getOrderById,
  cancelOrder,
  trackOrder,
  reorder,
  type CreateOrderPayload,
  type Order,
} from "../services/orderService";

type OrderState = {
  orders: Order[];
  selectedOrder: Order | null;
  trackedOrder: Order | null;
  isLoading: boolean;
  error: string | null;

  fetchOrders: () => Promise<boolean>;
  fetchOrderById: (orderId: string) => Promise<boolean>;
  placeOrder: (payload: CreateOrderPayload) => Promise<boolean>;
  cancel: (orderId: string, reason?: string) => Promise<boolean>;
  track: (orderId: string) => Promise<boolean>;
  reorderItems: (orderId: string) => Promise<boolean>;
  clearSelectedOrder: () => void;
  clearError: () => void;
};

const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
};

export const useOrderStore = create<OrderState>((set) => ({
  orders: [],
  selectedOrder: null,
  trackedOrder: null,
  isLoading: false,
  error: null,

  fetchOrders: async () => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const response = await getOrders();

      set({
        orders: response.orders ?? [],
        error: null,
      });

      return true;
    } catch (error) {
      set({
        error: getErrorMessage(error),
      });

      return false;
    } finally {
      set({
        isLoading: false,
      });
    }
  },

  fetchOrderById: async (orderId) => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const response = await getOrderById(orderId);

      set({
        selectedOrder: response.order ?? null,
        error: null,
      });

      return true;
    } catch (error) {
      set({
        error: getErrorMessage(error),
      });

      return false;
    } finally {
      set({
        isLoading: false,
      });
    }
  },

  placeOrder: async (payload) => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const response = await createOrder(payload);

      if (!response.order) {
        throw new Error(
          response.message || "Order could not be created."
        );
      }

      set((state) => ({
        selectedOrder: response.order ?? null,
        orders: [
          response.order as Order,
          ...state.orders.filter(
            (order) => order._id !== response.order?._id
          ),
        ],
        error: null,
      }));

      return true;
    } catch (error) {
      set({
        error: getErrorMessage(error),
      });

      return false;
    } finally {
      set({
        isLoading: false,
      });
    }
  },

  cancel: async (orderId, reason) => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const response = await cancelOrder(orderId, reason);

      if (response.order) {
        set((state) => ({
          selectedOrder:
            state.selectedOrder?._id === orderId
              ? response.order ?? null
              : state.selectedOrder,

          trackedOrder:
            state.trackedOrder?._id === orderId
              ? response.order ?? null
              : state.trackedOrder,

          orders: state.orders.map((order) =>
            order._id === orderId
              ? response.order ?? order
              : order
          ),

          error: null,
        }));
      }

      return true;
    } catch (error) {
      set({
        error: getErrorMessage(error),
      });

      return false;
    } finally {
      set({
        isLoading: false,
      });
    }
  },

  track: async (orderId) => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const response = await trackOrder(orderId);

      set({
        trackedOrder: response.order ?? null,
        error: null,
      });

      return true;
    } catch (error) {
      set({
        error: getErrorMessage(error),
      });

      return false;
    } finally {
      set({
        isLoading: false,
      });
    }
  },

  reorderItems: async (orderId) => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const response = await reorder(orderId);

      if (response.order) {
        set({
          selectedOrder: response.order,
          error: null,
        });
      }

      return true;
    } catch (error) {
      set({
        error: getErrorMessage(error),
      });

      return false;
    } finally {
      set({
        isLoading: false,
      });
    }
  },

  clearSelectedOrder: () => {
    set({
      selectedOrder: null,
      trackedOrder: null,
    });
  },

  clearError: () => {
    set({
      error: null,
    });
  },
}));

export default useOrderStore;