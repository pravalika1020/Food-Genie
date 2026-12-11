# CraveCraft AI Assistant

The CraveCraft AI Assistant is an AI-powered food discovery, recommendation,
order assistance, and customer support feature integrated into the CraveCraft
food ordering platform.

It is designed to help customers discover food, find restaurants, understand
offers, receive personalized recommendations, get order-related assistance,
and resolve common support questions through natural-language interaction.

---

## 1. Objectives

The AI Assistant should help users:

- Discover food using natural language.
- Search for suitable restaurants.
- Find food based on cuisine, preferences, budget, and availability.
- Receive personalized food recommendations.
- Understand available offers and discounts.
- Get help with existing orders.
- Check order status.
- Receive cart suggestions.
- Get customer support assistance.
- Continue conversations using conversation history.

The assistant should complement the normal CraveCraft ordering flow rather
than replace important application controls such as checkout, payment
verification, order cancellation rules, or backend authorization.

---

# 2. AI Architecture

The AI system is divided into several layers:

```text
Customer App
     |
     v
AI Service
     |
     v
AI API / Controller
     |
     v
AI Router
     |
     +----------------------+
     |                      |
     v                      v
Prompt Layer            Tool Layer
     |                      |
     |              +-------+-------+
     |              |       |       |
     v              v       v       v
AI Model        Food    Restaurant Offers
                Search   Search
                         |
                         +--> Order Status
                         |
                         +--> Cart Suggestion