const express = require("express");

const {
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
} = require("../controllers/aiController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| AI Food Assistant
|--------------------------------------------------------------------------
*/

// Send message to AI assistant
router.post(
  "/chat",
  protect,
  chat
);

// Create a new AI conversation
router.post(
  "/conversations",
  protect,
  createConversation
);

// Get user's AI conversations
router.get(
  "/conversations",
  protect,
  getConversations
);

// Get a specific conversation
router.get(
  "/conversations/:id",
  protect,
  getConversation
);

// Archive a conversation
router.patch(
  "/conversations/:id/archive",
  protect,
  archiveConversation
);

// Submit AI conversation feedback
router.post(
  "/conversations/:id/feedback",
  protect,
  submitFeedback
);

/*
|--------------------------------------------------------------------------
| AI Recommendations
|--------------------------------------------------------------------------
*/

// Get personalized food recommendations
router.post(
  "/recommendations",
  protect,
  getRecommendations
);

/*
|--------------------------------------------------------------------------
| Specialized AI Assistants
|--------------------------------------------------------------------------
*/

// AI order assistant
router.post(
  "/order-assistant",
  protect,
  orderAssistant
);

// AI customer support assistant
router.post(
  "/support-assistant",
  protect,
  supportAssistant
);

/*
|--------------------------------------------------------------------------
| AI Usage
|--------------------------------------------------------------------------
*/

// Get current user's AI usage
router.get(
  "/usage",
  protect,
  getAIUsage
);

module.exports = router;