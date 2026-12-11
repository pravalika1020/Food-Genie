import api from "./api";

export type AIMessage = {
  role: "user" | "assistant";
  content: string;
};

export type AIChatRequest = {
  message: string;
  conversationId?: string;
  context?: Record<string, unknown>;
};

export type AIChatResponse = {
  success: boolean;
  message?: string;
  conversationId?: string;
  data?: unknown;
};

export const sendAIMessage = async (
  payload: AIChatRequest
): Promise<AIChatResponse> => {
  const response = await api.post<AIChatResponse>(
    "/ai/chat",
    payload
  );

  return response.data;
};

export const getAIConversation = async (
  conversationId: string
): Promise<AIChatResponse> => {
  const response = await api.get<AIChatResponse>(
    `/ai/conversations/${conversationId}`
  );

  return response.data;
};

export const getAIRecommendations = async (
  preferences?: Record<string, unknown>
): Promise<AIChatResponse> => {
  const response = await api.post<AIChatResponse>(
    "/ai/recommendations",
    {
      preferences,
    }
  );

  return response.data;
};

export const getAIOrderHelp = async (
  message: string,
  orderId?: string
): Promise<AIChatResponse> => {
  const response = await api.post<AIChatResponse>(
    "/ai/order-help",
    {
      message,
      orderId,
    }
  );

  return response.data;
};

export const getAISupport = async (
  message: string,
  ticketId?: string
): Promise<AIChatResponse> => {
  const response = await api.post<AIChatResponse>(
    "/ai/support",
    {
      message,
      ticketId,
    }
  );

  return response.data;
};

export default {
  sendAIMessage,
  getAIConversation,
  getAIRecommendations,
  getAIOrderHelp,
  getAISupport,
};