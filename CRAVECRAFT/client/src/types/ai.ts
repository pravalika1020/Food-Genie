export type AIMessageRole = "user" | "assistant";

export type AIMessage = {
  role: AIMessageRole;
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

export type AIConversation = {
  _id: string;
  user?: string;
  messages: AIMessage[];
  createdAt?: string;
  updatedAt?: string;
};

export type AIRecommendation = {
  _id?: string;
  foodId?: string;
  restaurantId?: string;
  name: string;
  description?: string;
  image?: string;
  price?: number;
  discountPrice?: number;
  rating?: number;
  reason?: string;
};

export type AIRecommendationResponse = {
  success: boolean;
  message?: string;
  recommendations?: AIRecommendation[];
  data?: unknown;
};

export type AIOrderHelpResponse = {
  success: boolean;
  message?: string;
  orderId?: string;
  data?: unknown;
};

export type AISupportResponse = {
  success: boolean;
  message?: string;
  data?: unknown;
};