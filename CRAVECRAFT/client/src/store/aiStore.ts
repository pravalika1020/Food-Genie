import { create } from "zustand";

import {
  sendAIMessage,
  getAIConversation,
  getAIRecommendations,
  getAIOrderHelp,
  getAISupport,
  type AIMessage,
} from "../services/aiService";

type AIState = {
  messages: AIMessage[];
  conversationId: string | null;
  recommendations: unknown;
  isLoading: boolean;
  error: string | null;

  sendMessage: (
    message: string,
    context?: Record<string, unknown>
  ) => Promise<boolean>;

  loadConversation: (
    conversationId: string
  ) => Promise<boolean>;

  loadRecommendations: (
    preferences?: Record<string, unknown>
  ) => Promise<boolean>;

  getOrderHelp: (
    message: string,
    orderId?: string
  ) => Promise<boolean>;

  getSupport: (
    message: string,
    ticketId?: string
  ) => Promise<boolean>;

  clearMessages: () => void;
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

export const useAIStore = create<AIState>((set, get) => ({
  messages: [],
  conversationId: null,
  recommendations: null,
  isLoading: false,
  error: null,

  sendMessage: async (message, context) => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
      set({
        error: "Please enter a message.",
      });

      return false;
    }

    const userMessage: AIMessage = {
      role: "user",
      content: trimmedMessage,
    };

    set((state) => ({
      messages: [...state.messages, userMessage],
      isLoading: true,
      error: null,
    }));

    try {
      const response = await sendAIMessage({
        message: trimmedMessage,
        conversationId: get().conversationId ?? undefined,
        context,
      });

      if (response.conversationId) {
        set({
          conversationId: response.conversationId,
        });
      }

      if (response.message) {
        const assistantMessage: AIMessage = {
          role: "assistant",
          content: response.message,
        };

        set((state) => ({
          messages: [
            ...state.messages,
            assistantMessage,
          ],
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

  loadConversation: async (conversationId) => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const response =
        await getAIConversation(conversationId);

      if (response.conversationId) {
        set({
          conversationId: response.conversationId,
        });
      } else {
        set({
          conversationId,
        });
      }

      if (Array.isArray(response.data)) {
        set({
          messages: response.data as AIMessage[],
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

  loadRecommendations: async (preferences) => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const response =
        await getAIRecommendations(preferences);

      set({
        recommendations: response.data ?? null,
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

  getOrderHelp: async (message, orderId) => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const response = await getAIOrderHelp(
        message,
        orderId
      );

      if (response.message) {
        const assistantMessage: AIMessage = {
          role: "assistant",
          content: response.message,
        };

        set((state) => ({
          messages: [
            ...state.messages,
            assistantMessage,
          ],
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

  getSupport: async (message, ticketId) => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const response = await getAISupport(
        message,
        ticketId
      );

      if (response.message) {
        const assistantMessage: AIMessage = {
          role: "assistant",
          content: response.message,
        };

        set((state) => ({
          messages: [
            ...state.messages,
            assistantMessage,
          ],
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

  clearMessages: () => {
    set({
      messages: [],
      conversationId: null,
      error: null,
    });
  },

  clearError: () => {
    set({
      error: null,
    });
  },
}));

export default useAIStore;