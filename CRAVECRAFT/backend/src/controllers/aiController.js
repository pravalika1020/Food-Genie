const AIConversation = require("../models/AIConversation");
const User = require("../models/User");
const aiService = require("../services/aiService");

const getUserId = (req) => req.user?._id || req.user?.id;

const getSessionId = () => {
  return `session_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
};

const getErrorMessage = (error) => {
  if (error?.message) return error.message;
  return "Something went wrong while processing your AI request.";
};

/**
 * POST /api/ai/chat
 * Send a message to CraveCraft AI Assistant.
 */
const chat = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const {
      message,
      sessionId,
      conversationId,
      context = {},
    } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message is required.",
      });
    }

    const trimmedMessage = message.trim();

    if (trimmedMessage.length > 4000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 4000 characters.",
      });
    }

    let conversation = null;

    if (conversationId) {
      conversation = await AIConversation.findOne({
        _id: conversationId,
        user: userId,
      });
    }

    if (!conversation) {
      conversation = await AIConversation.findOne({
        user: userId,
        sessionId: sessionId || undefined,
        status: { $in: ["active", "open"] },
      }).sort({ updatedAt: -1 });
    }

    if (!conversation) {
      conversation = new AIConversation({
        user: userId,
        sessionId: sessionId || getSessionId(),
        title: trimmedMessage.substring(0, 80),
        conversationType: "food_assistant",
        context: sanitizeContext(context),
      });

      await conversation.save();
    }

    const startedAt = Date.now();

    conversation.addMessage({
      role: "user",
      content: trimmedMessage,
    });

    await conversation.save();

    const history = conversation.messages
      .slice(-20)
      .map((item) => ({
        role: item.role,
        content: item.content,
      }));

    let result;

    try {
      result = await aiService.chat({
        userId,
        message: trimmedMessage,
        history,
        context: sanitizeContext(context),
        conversationId: conversation._id.toString(),
        sessionId: conversation.sessionId,
      });
    } catch (serviceError) {
      console.error("AI service error:", serviceError);

      conversation.addMessage({
        role: "assistant",
        content:
          "I'm sorry, I couldn't process that request right now. Please try again.",
        error: getErrorMessage(serviceError),
        responseTimeMs: Date.now() - startedAt,
      });

      await conversation.save();

      return res.status(502).json({
        success: false,
        message: "AI service is temporarily unavailable.",
        conversationId: conversation._id,
        sessionId: conversation.sessionId,
      });
    }

    const responseText =
      result?.message ||
      result?.response ||
      result?.text ||
      "I couldn't find a suitable answer for that.";

    conversation.addMessage({
      role: "assistant",
      content: responseText,
      responseTimeMs: Date.now() - startedAt,
      tokenUsage: normalizeTokenUsage(result?.usage || result?.tokenUsage),
      toolCalls: normalizeToolCalls(result?.toolCalls),
    });

    if (Array.isArray(result?.recommendations)) {
      conversation.recommendations = result.recommendations.map(
        normalizeRecommendation
      );
    }

    if (result?.context && typeof result.context === "object") {
      conversation.context = {
        ...(conversation.context || {}),
        ...sanitizeContext(result.context),
      };
    }

    await conversation.save();

    return res.status(200).json({
      success: true,
      message: "AI response generated successfully.",
      data: {
        conversationId: conversation._id,
        sessionId: conversation.sessionId,
        response: responseText,
        recommendations: result?.recommendations || [],
        suggestions: result?.suggestions || [],
        toolCalls: result?.toolCalls || [],
        usage: result?.usage || null,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/ai/conversations
 * Create a new AI conversation.
 */
const createConversation = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const {
      title = "New conversation",
      conversationType = "food_assistant",
      context = {},
    } = req.body;

    const conversation = await AIConversation.create({
      user: userId,
      sessionId: getSessionId(),
      title: String(title).trim().substring(0, 100),
      conversationType,
      context: sanitizeContext(context),
      status: "active",
    });

    return res.status(201).json({
      success: true,
      message: "AI conversation created successfully.",
      data: conversation.toSafeObject
        ? conversation.toSafeObject()
        : conversation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/ai/conversations
 * Get current user's AI conversations.
 */
const getConversations = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(Number.parseInt(req.query.limit, 10) || 20, 1),
      100
    );

    const skip = (page - 1) * limit;

    const filter = {
      user: userId,
    };

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const [conversations, total] = await Promise.all([
      AIConversation.find(filter)
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit),
      AIConversation.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: conversations.map((conversation) =>
        conversation.toSafeObject
          ? conversation.toSafeObject()
          : conversation
      ),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/ai/conversations/:id
 * Get one AI conversation with its messages.
 */
const getConversation = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const conversation = await AIConversation.findOne({
      _id: req.params.id,
      user: userId,
    }).populate([
      {
        path: "recommendations.restaurant",
        select: "name logo rating cuisines isOpen",
      },
      {
        path: "recommendations.food",
        select:
          "name description images pricing foodType rating availability",
      },
    ]);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "AI conversation not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: conversation.toSafeObject
        ? conversation.toSafeObject()
        : conversation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/ai/conversations/:id
 * Archive an AI conversation.
 */
const archiveConversation = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const conversation = await AIConversation.findOne({
      _id: req.params.id,
      user: userId,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "AI conversation not found.",
      });
    }

    if (typeof conversation.archive === "function") {
      conversation.archive();
    } else {
      conversation.status = "archived";
    }

    await conversation.save();

    return res.status(200).json({
      success: true,
      message: "AI conversation archived successfully.",
      data: conversation.toSafeObject
        ? conversation.toSafeObject()
        : conversation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/ai/conversations/:id/feedback
 * Submit feedback for an AI conversation.
 */
const submitFeedback = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const conversation = await AIConversation.findOne({
      _id: req.params.id,
      user: userId,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "AI conversation not found.",
      });
    }

    const { rating, feedback, comment } = req.body;

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Feedback rating must be an integer between 1 and 5.",
      });
    }

    const feedbackText =
      typeof feedback === "string"
        ? feedback.trim()
        : typeof comment === "string"
        ? comment.trim()
        : "";

    if (typeof conversation.submitFeedback === "function") {
      conversation.submitFeedback(numericRating, feedbackText);
    } else {
      conversation.feedback = {
        rating: numericRating,
        comment: feedbackText,
        submittedAt: new Date(),
      };
    }

    await conversation.save();

    return res.status(200).json({
      success: true,
      message: "AI feedback submitted successfully.",
      data: {
        conversationId: conversation._id,
        feedback: conversation.feedback,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/ai/recommendations
 * Get food recommendations from the AI service.
 */
const getRecommendations = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const {
      query = "",
      restaurantId,
      categoryId,
      foodType,
      dietaryTags = [],
      budget,
      location,
      limit = 10,
    } = req.body;

    const safeLimit = Math.min(
      Math.max(Number.parseInt(limit, 10) || 10, 1),
      30
    );

    if (
      budget !== undefined &&
      budget !== null &&
      (!Number.isFinite(Number(budget)) || Number(budget) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Budget must be a valid positive number.",
      });
    }

    if (typeof aiService.getRecommendations !== "function") {
      return res.status(501).json({
        success: false,
        message: "AI recommendation service is not configured.",
      });
    }

    const result = await aiService.getRecommendations({
      userId,
      query: typeof query === "string" ? query.trim() : "",
      restaurantId,
      categoryId,
      foodType,
      dietaryTags: Array.isArray(dietaryTags) ? dietaryTags : [],
      budget: budget === undefined ? undefined : Number(budget),
      location: sanitizeLocation(location),
      limit: safeLimit,
    });

    return res.status(200).json({
      success: true,
      message: "AI recommendations generated successfully.",
      data: result?.recommendations || result || [],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/ai/order-assistant
 * AI assistance for an existing order.
 */
const orderAssistant = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const { orderId, message, conversationId } = req.body;

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: "Order ID is required.",
      });
    }

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message is required.",
      });
    }

    if (typeof aiService.orderAssistant !== "function") {
      return res.status(501).json({
        success: false,
        message: "AI order assistant is not configured.",
      });
    }

    const result = await aiService.orderAssistant({
      userId,
      orderId,
      message: message.trim(),
      conversationId,
    });

    return res.status(200).json({
      success: true,
      message: "Order assistant response generated successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/ai/support
 * AI-powered customer support assistance.
 */
const supportAssistant = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const { message, category, orderId, conversationId } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message is required.",
      });
    }

    if (typeof aiService.supportAssistant !== "function") {
      return res.status(501).json({
        success: false,
        message: "AI support assistant is not configured.",
      });
    }

    const result = await aiService.supportAssistant({
      userId,
      message: message.trim(),
      category,
      orderId,
      conversationId,
    });

    return res.status(200).json({
      success: true,
      message: "Support assistant response generated successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/ai/usage
 * Get AI usage information for the current user.
 */
const getAIUsage = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const conversations = await AIConversation.find({
      user: userId,
    }).select("usage messages createdAt");

    let totalMessages = 0;
    let totalTokens = 0;
    let totalRequests = conversations.length;

    for (const conversation of conversations) {
      totalMessages += Array.isArray(conversation.messages)
        ? conversation.messages.length
        : 0;

      if (conversation.usage) {
        totalTokens +=
          Number(conversation.usage.totalTokens) ||
          Number(conversation.usage.tokens) ||
          0;
      }

      if (conversation.usage?.requests) {
        totalRequests += Number(conversation.usage.requests) || 0;
      }
    }

    return res.status(200).json({
      success: true,
      data: {
        totalConversations: conversations.length,
        totalMessages,
        totalRequests,
        totalTokens,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Sanitize general AI context before storing or forwarding it.
 */
const sanitizeContext = (context) => {
  if (!context || typeof context !== "object" || Array.isArray(context)) {
    return {};
  }

  const allowedKeys = [
    "location",
    "city",
    "state",
    "pincode",
    "budget",
    "dietaryPreferences",
    "favoriteFoods",
    "favoriteRestaurants",
    "currentRestaurantId",
    "currentFoodId",
    "cartItems",
    "orderId",
    "orderType",
    "mealTime",
    "searchQuery",
    "language",
  ];

  const result = {};

  for (const key of allowedKeys) {
    if (context[key] !== undefined && context[key] !== null) {
      result[key] = context[key];
    }
  }

  return result;
};

/**
 * Keep only safe location fields.
 */
const sanitizeLocation = (location) => {
  if (!location || typeof location !== "object") {
    return undefined;
  }

  const result = {};

  if (Number.isFinite(Number(location.latitude))) {
    result.latitude = Number(location.latitude);
  }

  if (Number.isFinite(Number(location.longitude))) {
    result.longitude = Number(location.longitude);
  }

  if (typeof location.city === "string") {
    result.city = location.city.trim().substring(0, 100);
  }

  if (typeof location.pincode === "string") {
    result.pincode = location.pincode.trim().substring(0, 10);
  }

  return Object.keys(result).length ? result : undefined;
};

/**
 * Normalize token usage returned by different AI providers.
 */
const normalizeTokenUsage = (usage) => {
  if (!usage || typeof usage !== "object") {
    return undefined;
  }

  return {
    promptTokens:
      Number(usage.promptTokens) ||
      Number(usage.inputTokens) ||
      Number(usage.input_tokens) ||
      0,

    completionTokens:
      Number(usage.completionTokens) ||
      Number(usage.outputTokens) ||
      Number(usage.output_tokens) ||
      0,

    totalTokens:
      Number(usage.totalTokens) ||
      Number(usage.total_tokens) ||
      0,
  };
};

/**
 * Normalize AI tool-call information.
 */
const normalizeToolCalls = (toolCalls) => {
  if (!Array.isArray(toolCalls)) {
    return undefined;
  }

  return toolCalls.slice(0, 20).map((tool) => ({
    name: tool?.name || tool?.function?.name || "unknown",
    arguments:
      tool?.arguments ||
      tool?.function?.arguments ||
      {},
    result: tool?.result,
  }));
};

/**
 * Normalize recommendation snapshots.
 */
const normalizeRecommendation = (recommendation) => {
  if (!recommendation || typeof recommendation !== "object") {
    return recommendation;
  }

  return {
    restaurant:
      recommendation.restaurant?._id ||
      recommendation.restaurant?.id ||
      recommendation.restaurant,
    food:
      recommendation.food?._id ||
      recommendation.food?.id ||
      recommendation.food,
    reason: recommendation.reason,
    score: Number.isFinite(Number(recommendation.score))
      ? Number(recommendation.score)
      : undefined,
  };
};

module.exports = {
  chat,
  createConversation,
  getConversations,
  getConversation,
  archiveConversation,
  submitFeedback,
  getRecommendations,
  orderAssistant,
  supportAssistant,
  getAIUsage,
};