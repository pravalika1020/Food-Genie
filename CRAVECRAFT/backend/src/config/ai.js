const environment = require("./environment");

/*
|--------------------------------------------------------------------------
| CraveCraft AI Configuration
|--------------------------------------------------------------------------
*/

const aiConfig = {
  enabled: Boolean(environment.aiApiKey),

  apiKey: environment.aiApiKey || null,

  model: environment.aiModel || null,

  /*
  |--------------------------------------------------------------------------
  | AI Assistant Behavior
  |--------------------------------------------------------------------------
  */

  assistantName: "CraveCraft AI",

  systemRole:
    "You are CraveCraft AI, a helpful food ordering assistant. " +
    "Help customers discover food, restaurants, offers, and order information.",

  /*
  |--------------------------------------------------------------------------
  | Request Configuration
  |--------------------------------------------------------------------------
  */

  requestTimeoutMs: 30000,

  maxTokens: 1000,

  temperature: 0.7,

  /*
  |--------------------------------------------------------------------------
  | Conversation Configuration
  |--------------------------------------------------------------------------
  */

  maxConversationMessages: 20,

  /*
  |--------------------------------------------------------------------------
  | Supported Capabilities
  |--------------------------------------------------------------------------
  */

  capabilities: {
    foodSearch: true,
    restaurantSearch: true,
    offerSearch: true,
    orderStatus: true,
    cartSuggestions: true,
    foodRecommendations: true,
    customerSupport: true,
  },
};

/*
|--------------------------------------------------------------------------
| AI Configuration Validation
|--------------------------------------------------------------------------
*/

const validateAIConfig = () => {
  if (!aiConfig.enabled) {
    console.warn(
      "CraveCraft AI is disabled because AI_API_KEY is not configured."
    );

    return;
  }

  if (!aiConfig.model) {
    console.warn(
      "AI_API_KEY is configured, but AI_MODEL is not configured."
    );
  }

  if (aiConfig.requestTimeoutMs <= 0) {
    throw new Error(
      "AI request timeout must be greater than zero."
    );
  }

  if (aiConfig.maxTokens <= 0) {
    throw new Error(
      "AI maxTokens must be greater than zero."
    );
  }

  if (
    aiConfig.temperature < 0 ||
    aiConfig.temperature > 2
  ) {
    throw new Error(
      "AI temperature must be between 0 and 2."
    );
  }
};

validateAIConfig();

module.exports = aiConfig;