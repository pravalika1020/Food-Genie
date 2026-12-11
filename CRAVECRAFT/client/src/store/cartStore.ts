import { create } from "zustand";

import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  applyCoupon,
  removeCoupon,
  type Cart,
  type CartItem,
} from "../services/cartService";

type CartState = {
  cart: Cart | null;
  isLoading: boolean;
  error: string | null;

  fetchCart: () => Promise<boolean>;
  addItem: (item: CartItem) => Promise<boolean>;
  updateItem: (
    foodId: string,
    quantity: number,
    customizations?: Record<string, unknown>
  ) => Promise<boolean>;
  removeItem: (foodId: string) => Promise<boolean>;
  clear: () => Promise<boolean>;
  applyCoupon: (couponCode: string) => Promise<boolean>;
  removeCoupon: () => Promise<boolean>;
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

export const useCartStore = create<CartState>((set) => ({
  cart: null,
  isLoading: false,
  error: null,

  fetchCart: async () => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const response = await getCart();

      set({
        cart: response.cart ?? null,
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

  addItem: async (item) => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const response = await addToCart(item);

      set({
        cart: response.cart ?? null,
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

  updateItem: async (
    foodId,
    quantity,
    customizations
  ) => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      if (quantity <= 0) {
        const response = await removeCartItem(foodId);

        set({
          cart: response.cart ?? null,
          error: null,
        });

        return true;
      }

      const response = await updateCartItem(
        foodId,
        quantity,
        customizations
      );

      set({
        cart: response.cart ?? null,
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

  removeItem: async (foodId) => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const response = await removeCartItem(foodId);

      set({
        cart: response.cart ?? null,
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

  clear: async () => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const response = await clearCart();

      set({
        cart: response.cart ?? null,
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

  applyCoupon: async (couponCode) => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const response = await applyCoupon(couponCode);

      set({
        cart: response.cart ?? null,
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

  removeCoupon: async () => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const response = await removeCoupon();

      set({
        cart: response.cart ?? null,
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

  clearError: () => {
    set({
      error: null,
    });
  },
}));

export default useCartStore;