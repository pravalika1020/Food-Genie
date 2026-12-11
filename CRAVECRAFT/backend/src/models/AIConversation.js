const mongoose = require("mongoose");

/*
|--------------------------------------------------------------------------
| AI Message Schema
|--------------------------------------------------------------------------
|
| Stores individual messages exchanged between a CraveCraft user and
| the AI food assistant.
|
*/

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: [
        "user",
        "assistant",
        "system",
        "tool",
      ],
      required: true,
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 10000,
    },

    /*
    |--------------------------------------------------------------------------
    | Tool Information
    |--------------------------------------------------------------------------
    |
    | Used when the AI calls internal CraveCraft tools such as:
    |
    | searchFood
    | searchRestaurant
    | checkOffers
    | getOrderStatus
    | createCartSuggestion
    |
    */

    toolName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: null,
    },

    toolCallId: {
      type: String,
      trim: true,
      maxlength: 200,
      default: null,
    },

    toolArguments: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    toolResult: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | AI Metadata
    |--------------------------------------------------------------------------
    */

    model: {
      type: String,
      trim: true,
      maxlength: 200,
      default: null,
    },

    promptTokens: {
      type: Number,
      min: 0,
      default: null,
    },

    completionTokens: {
      type: Number,
      min: 0,
      default: null,
    },

    totalTokens: {
      type: Number,
      min: 0,
      default: null,
    },

    responseTimeMs: {
      type: Number,
      min: 0,
      default: null,
    },

    finishReason: {
      type: String,
      trim: true,
      maxlength: 100,
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | Message Error
    |--------------------------------------------------------------------------
    */

    error: {
      code: {
        type: String,
        trim: true,
        maxlength: 100,
        default: null,
      },

      message: {
        type: String,
        trim: true,
        maxlength: 500,
        default: null,
      },
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: true,
  }
);

/*
|--------------------------------------------------------------------------
| Recommendation Snapshot
|--------------------------------------------------------------------------
|
| Stores items recommended during the conversation.
| These are snapshots so historical AI conversations remain meaningful
| even if the food/restaurant changes later.
|
*/

const recommendationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: [
        "food",
        "restaurant",
        "offer",
        "coupon",
      ],
      required: true,
    },

    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    name: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },

    image: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: null,
    },

    price: {
      type: Number,
      min: 0,
      default: null,
    },

    discount: {
      type: Number,
      min: 0,
      default: null,
    },

    reason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  {
    _id: false,
  }
);

/*
|--------------------------------------------------------------------------
| Main AI Conversation Schema
|--------------------------------------------------------------------------
*/

const aiConversationSchema = new mongoose.Schema(
  {
    /*
    |--------------------------------------------------------------------------
    | User
    |--------------------------------------------------------------------------
    */

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "AI conversation user is required"],
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Session Information
    |--------------------------------------------------------------------------
    */

    sessionId: {
      type: String,
      required: [true, "AI session ID is required"],
      trim: true,
      maxlength: 200,
    },

    title: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "New conversation",
    },

    /*
    |--------------------------------------------------------------------------
    | Conversation Type
    |--------------------------------------------------------------------------
    */

    conversationType: {
      type: String,
      enum: [
        "food_search",
        "recommendation",
        "restaurant_search",
        "order_assistance",
        "cart_assistance",
        "delivery_assistance",
        "support",
        "general",
      ],
      default: "general",
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Messages
    |--------------------------------------------------------------------------
    */

    messages: {
      type: [messageSchema],
      default: [],
      validate: {
        validator: function (messages) {
          return messages.length <= 500;
        },
        message:
          "A conversation cannot contain more than 500 messages.",
      },
    },

    /*
    |--------------------------------------------------------------------------
    | User Context
    |--------------------------------------------------------------------------
    |
    | Context helps the AI understand the user's current request without
    | putting all application state directly into the prompt.
    |
    */

    context: {
      location: {
        city: {
          type: String,
          trim: true,
          maxlength: 100,
          default: null,
        },

        area: {
          type: String,
          trim: true,
          maxlength: 150,
          default: null,
        },

        latitude: {
          type: Number,
          min: -90,
          max: 90,
          default: null,
        },

        longitude: {
          type: Number,
          min: -180,
          max: 180,
          default: null,
        },
      },

      dietaryPreferences: {
        type: [String],
        default: [],
      },

      favoriteCuisines: {
        type: [String],
        default: [],
      },

      budget: {
        min: {
          type: Number,
          min: 0,
          default: null,
        },

        max: {
          type: Number,
          min: 0,
          default: null,
        },
      },

      currentRestaurant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Restaurant",
        default: null,
      },

      currentOrder: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order",
        default: null,
      },

      currentCart: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Cart",
        default: null,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Recommendations
    |--------------------------------------------------------------------------
    */

    recommendations: {
      type: [recommendationSchema],
      default: [],
    },

    /*
    |--------------------------------------------------------------------------
    | AI Usage
    |--------------------------------------------------------------------------
    */

    usage: {
      requestCount: {
        type: Number,
        default: 0,
        min: 0,
      },

      totalPromptTokens: {
        type: Number,
        default: 0,
        min: 0,
      },

      totalCompletionTokens: {
        type: Number,
        default: 0,
        min: 0,
      },

      totalTokens: {
        type: Number,
        default: 0,
        min: 0,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Conversation Status
    |--------------------------------------------------------------------------
    */

    status: {
      type: String,
      enum: [
        "active",
        "archived",
        "closed",
      ],
      default: "active",
      index: true,
    },

    lastMessageAt: {
      type: Date,
      default: null,
      index: true,
    },

    archivedAt: {
      type: Date,
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | User Feedback
    |--------------------------------------------------------------------------
    */

    feedback: {
      rating: {
        type: Number,
        min: 1,
        max: 5,
        default: null,
      },

      comment: {
        type: String,
        trim: true,
        maxlength: 1000,
        default: "",
      },

      submittedAt: {
        type: Date,
        default: null,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Metadata
    |--------------------------------------------------------------------------
    */

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

/*
|--------------------------------------------------------------------------
| Indexes
|--------------------------------------------------------------------------
*/

aiConversationSchema.index({
  user: 1,
  createdAt: -1,
});

aiConversationSchema.index({
  user: 1,
  status: 1,
  lastMessageAt: -1,
});

aiConversationSchema.index({
  user: 1,
  sessionId: 1,
});

aiConversationSchema.index({
  conversationType: 1,
  createdAt: -1,
});

/*
|--------------------------------------------------------------------------
| Normalize Session ID
|--------------------------------------------------------------------------
*/

aiConversationSchema.pre(
  "validate",
  function (next) {
    if (this.sessionId) {
      this.sessionId =
        String(this.sessionId).trim();
    }

    next();
  }
);

/*
|--------------------------------------------------------------------------
| Validate Context
|--------------------------------------------------------------------------
*/

aiConversationSchema.pre(
  "validate",
  function (next) {
    const budget =
      this.context?.budget;

    if (
      budget &&
      budget.min !== null &&
      budget.max !== null &&
      budget.min > budget.max
    ) {
      return next(
        new Error(
          "AI budget minimum cannot exceed maximum."
        )
      );
    }

    next();
  }
);

/*
|--------------------------------------------------------------------------
| Add Message
|--------------------------------------------------------------------------
*/

aiConversationSchema.methods.addMessage =
  function ({
    role,
    content,
    model = null,
    toolName = null,
    toolCallId = null,
    toolArguments = null,
    toolResult = null,
    promptTokens = null,
    completionTokens = null,
    totalTokens = null,
    responseTimeMs = null,
    finishReason = null,
    error = null,
  }) {
    if (!role) {
      throw new Error(
        "AI message role is required."
      );
    }

    if (
      typeof content !== "string" ||
      !content.trim()
    ) {
      throw new Error(
        "AI message content is required."
      );
    }

    if (this.messages.length >= 500) {
      throw new Error(
        "Conversation message limit reached."
      );
    }

    const message = {
      role,
      content: content.trim(),
      model,
      toolName,
      toolCallId,
      toolArguments,
      toolResult,
      promptTokens,
      completionTokens,
      totalTokens,
      responseTimeMs,
      finishReason,
      error,
      createdAt: new Date(),
    };

    this.messages.push(message);

    this.lastMessageAt =
      message.createdAt;

    if (role === "assistant") {
      this.usage.requestCount += 1;

      if (
        Number.isFinite(promptTokens)
      ) {
        this.usage.totalPromptTokens +=
          promptTokens;
      }

      if (
        Number.isFinite(
          completionTokens
        )
      ) {
        this.usage.totalCompletionTokens +=
          completionTokens;
      }

      if (
        Number.isFinite(totalTokens)
      ) {
        this.usage.totalTokens +=
          totalTokens;
      }
    }

    return this;
  };

/*
|--------------------------------------------------------------------------
| Add Recommendation
|--------------------------------------------------------------------------
*/

aiConversationSchema.methods.addRecommendation =
  function ({
    type,
    referenceId = null,
    name = "",
    image = null,
    price = null,
    discount = null,
    reason = "",
  }) {
    this.recommendations.push({
      type,
      referenceId,
      name,
      image,
      price,
      discount,
      reason,
    });

    /*
    |--------------------------------------------------------------------------
    | Keep conversation documents reasonably sized.
    |--------------------------------------------------------------------------
    */

    if (
      this.recommendations.length > 50
    ) {
      this.recommendations =
        this.recommendations.slice(
          -50
        );
    }

    return this;
  };

/*
|--------------------------------------------------------------------------
| Archive Conversation
|--------------------------------------------------------------------------
*/

aiConversationSchema.methods.archive =
  function () {
    this.status = "archived";
    this.archivedAt = new Date();

    return this;
  };

/*
|--------------------------------------------------------------------------
| Close Conversation
|--------------------------------------------------------------------------
*/

aiConversationSchema.methods.close =
  function () {
    this.status = "closed";

    return this;
  };

/*
|--------------------------------------------------------------------------
| Reopen Conversation
|--------------------------------------------------------------------------
*/

aiConversationSchema.methods.reopen =
  function () {
    this.status = "active";
    this.archivedAt = null;

    return this;
  };

/*
|--------------------------------------------------------------------------
| Check Active
|--------------------------------------------------------------------------
*/

aiConversationSchema.methods.isActive =
  function () {
    return this.status === "active";
  };

/*
|--------------------------------------------------------------------------
| Submit Feedback
|--------------------------------------------------------------------------
*/

aiConversationSchema.methods.submitFeedback =
  function ({
    rating,
    comment = "",
  }) {
    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      throw new Error(
        "AI feedback rating must be between 1 and 5."
      );
    }

    this.feedback = {
      rating,
      comment: String(
        comment
      ).trim(),
      submittedAt: new Date(),
    };

    return this;
  };

/*
|--------------------------------------------------------------------------
| Get Message Count
|--------------------------------------------------------------------------
*/

aiConversationSchema.methods.getMessageCount =
  function () {
    return this.messages.length;
  };

/*
|--------------------------------------------------------------------------
| Get Last Message
|--------------------------------------------------------------------------
*/

aiConversationSchema.methods.getLastMessage =
  function () {
    if (
      this.messages.length === 0
    ) {
      return null;
    }

    return this.messages[
      this.messages.length - 1
    ];
  };

/*
|--------------------------------------------------------------------------
| Safe Object
|--------------------------------------------------------------------------
*/

aiConversationSchema.methods.toSafeObject =
  function () {
    const conversation =
      this.toObject();

    delete conversation.__v;

    /*
    |--------------------------------------------------------------------------
    | Do not expose internal tool arguments/results or sensitive metadata
    | directly to the client unless the API explicitly needs them.
    |--------------------------------------------------------------------------
    */

    if (conversation.messages) {
      conversation.messages =
        conversation.messages.map(
          (message) => {
            const safeMessage = {
              _id: message._id,
              role: message.role,
              content: message.content,
              createdAt:
                message.createdAt,
            };

            if (
              message.role ===
                "assistant" &&
              message.model
            ) {
              safeMessage.model =
                message.model;
            }

            return safeMessage;
          }
        );
    }

    return conversation;
  };

/*
|--------------------------------------------------------------------------
| Model
|--------------------------------------------------------------------------
*/

const AIConversation =
  mongoose.model(
    "AIConversation",
    aiConversationSchema
  );

module.exports = AIConversation;