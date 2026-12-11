const mongoose = require("mongoose");

/*
|--------------------------------------------------------------------------
| Support Message Schema
|--------------------------------------------------------------------------
|
| Stores the conversation between the customer and CraveCraft support.
|
*/

const supportMessageSchema = new mongoose.Schema(
  {
    senderType: {
      type: String,
      enum: [
        "customer",
        "admin",
        "restaurant",
        "delivery_partner",
        "system",
      ],
      required: true,
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },

    attachments: [
      {
        url: {
          type: String,
          trim: true,
          maxlength: 1000,
        },

        type: {
          type: String,
          enum: [
            "image",
            "document",
            "other",
          ],
          default: "image",
        },

        name: {
          type: String,
          trim: true,
          maxlength: 255,
          default: "",
        },
      },
    ],

    isInternal: {
      type: Boolean,
      default: false,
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
| Main Support Ticket Schema
|--------------------------------------------------------------------------
*/

const supportTicketSchema = new mongoose.Schema(
  {
    /*
    |--------------------------------------------------------------------------
    | Ticket Number
    |--------------------------------------------------------------------------
    */

    ticketNumber: {
      type: String,
      unique: true,
      index: true,
      trim: true,
      uppercase: true,
      maxlength: 50,
    },

    /*
    |--------------------------------------------------------------------------
    | Customer
    |--------------------------------------------------------------------------
    */

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [
        true,
        "Support ticket user is required",
      ],
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Related Resources
    |--------------------------------------------------------------------------
    */

    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      default: null,
      index: true,
    },

    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      default: null,
    },

    deliveryPartner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DeliveryPartner",
      default: null,
    },

    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | Ticket Information
    |--------------------------------------------------------------------------
    */

    category: {
      type: String,
      enum: [
        "order",
        "payment",
        "delivery",
        "restaurant",
        "food",
        "refund",
        "account",
        "coupon",
        "offer",
        "technical",
        "other",
      ],
      required: true,
      index: true,
    },

    subject: {
      type: String,
      required: [
        true,
        "Support ticket subject is required",
      ],
      trim: true,
      minlength: 3,
      maxlength: 200,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },

    /*
    |--------------------------------------------------------------------------
    | Priority
    |--------------------------------------------------------------------------
    */

    priority: {
      type: String,
      enum: [
        "low",
        "normal",
        "high",
        "urgent",
      ],
      default: "normal",
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Ticket Status
    |--------------------------------------------------------------------------
    */

    status: {
      type: String,
      enum: [
        "open",
        "in_progress",
        "waiting_for_customer",
        "waiting_for_restaurant",
        "waiting_for_delivery_partner",
        "resolved",
        "closed",
        "reopened",
      ],
      default: "open",
      index: true,
    },

    /*
    |--------------------------------------------------------------------------
    | Assigned Support Agent
    |--------------------------------------------------------------------------
    */

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    assignedAt: {
      type: Date,
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | Messages
    |--------------------------------------------------------------------------
    */

    messages: {
      type: [supportMessageSchema],
      default: [],
      validate: {
        validator: function (messages) {
          return messages.length <= 200;
        },
        message:
          "A support ticket cannot contain more than 200 messages.",
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Resolution
    |--------------------------------------------------------------------------
    */

    resolution: {
      summary: {
        type: String,
        trim: true,
        maxlength: 2000,
        default: "",
      },

      resolvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },

      resolvedAt: {
        type: Date,
        default: null,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Customer Satisfaction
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
    | SLA / Timing
    |--------------------------------------------------------------------------
    */

    firstResponseAt: {
      type: Date,
      default: null,
    },

    lastCustomerMessageAt: {
      type: Date,
      default: null,
    },

    lastAgentMessageAt: {
      type: Date,
      default: null,
    },

    closedAt: {
      type: Date,
      default: null,
    },

    /*
    |--------------------------------------------------------------------------
    | Tags
    |--------------------------------------------------------------------------
    */

    tags: [
      {
        type: String,
        trim: true,
        lowercase: true,
        maxlength: 50,
      },
    ],

    /*
    |--------------------------------------------------------------------------
    | Internal Notes
    |--------------------------------------------------------------------------
    */

    internalNotes: [
      {
        author: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },

        note: {
          type: String,
          required: true,
          trim: true,
          maxlength: 2000,
        },

        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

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

supportTicketSchema.index({
  user: 1,
  createdAt: -1,
});

supportTicketSchema.index({
  status: 1,
  priority: -1,
  createdAt: -1,
});

supportTicketSchema.index({
  assignedTo: 1,
  status: 1,
  createdAt: -1,
});

supportTicketSchema.index({
  category: 1,
  status: 1,
  createdAt: -1,
});

supportTicketSchema.index({
  order: 1,
});

supportTicketSchema.index({
  tags: 1,
});

/*
|--------------------------------------------------------------------------
| Generate Ticket Number
|--------------------------------------------------------------------------
*/

supportTicketSchema.pre(
  "validate",
  async function (next) {
    if (this.ticketNumber) {
      return next();
    }

    const timestamp =
      Date.now().toString(36).toUpperCase();

    const randomPart =
      Math.random()
        .toString(36)
        .substring(2, 7)
        .toUpperCase();

    this.ticketNumber =
      `CC-${timestamp}-${randomPart}`;

    next();
  }
);

/*
|--------------------------------------------------------------------------
| Normalize Tags
|--------------------------------------------------------------------------
*/

supportTicketSchema.pre(
  "validate",
  function (next) {
    if (Array.isArray(this.tags)) {
      this.tags = [
        ...new Set(
          this.tags
            .map((tag) =>
              String(tag)
                .trim()
                .toLowerCase()
            )
            .filter(Boolean)
        ),
      ];
    }

    next();
  }
);

/*
|--------------------------------------------------------------------------
| Validate Resolution State
|--------------------------------------------------------------------------
*/

supportTicketSchema.pre(
  "validate",
  function (next) {
    const resolvedStatuses = [
      "resolved",
      "closed",
    ];

    if (
      resolvedStatuses.includes(
        this.status
      )
    ) {
      if (!this.resolution.resolvedAt) {
        this.resolution.resolvedAt =
          new Date();
      }

      if (!this.closedAt) {
        this.closedAt = new Date();
      }
    }

    next();
  }
);

/*
|--------------------------------------------------------------------------
| Add Message
|--------------------------------------------------------------------------
*/

supportTicketSchema.methods.addMessage =
  function ({
    senderType,
    sender = null,
    message,
    attachments = [],
    isInternal = false,
  }) {
    if (!senderType) {
      throw new Error(
        "Support message sender type is required."
      );
    }

    if (
      typeof message !== "string" ||
      !message.trim()
    ) {
      throw new Error(
        "Support message cannot be empty."
      );
    }

    if (this.messages.length >= 200) {
      throw new Error(
        "Support ticket message limit reached."
      );
    }

    const now = new Date();

    this.messages.push({
      senderType,
      sender,
      message: message.trim(),
      attachments,
      isInternal,
      createdAt: now,
    });

    if (
      senderType === "customer" &&
      !isInternal
    ) {
      this.lastCustomerMessageAt =
        now;

      if (
        this.status ===
          "resolved" ||
        this.status === "closed"
      ) {
        this.status = "reopened";
        this.closedAt = null;
      }
    }

    if (
      senderType === "admin" &&
      !isInternal
    ) {
      this.lastAgentMessageAt =
        now;

      if (!this.firstResponseAt) {
        this.firstResponseAt = now;
      }
    }

    return this;
  };

/*
|--------------------------------------------------------------------------
| Assign Ticket
|--------------------------------------------------------------------------
*/

supportTicketSchema.methods.assign =
  function (userId) {
    if (!userId) {
      throw new Error(
        "Support agent user ID is required."
      );
    }

    this.assignedTo = userId;
    this.assignedAt = new Date();

    if (this.status === "open") {
      this.status = "in_progress";
    }

    return this;
  };

/*
|--------------------------------------------------------------------------
| Resolve Ticket
|--------------------------------------------------------------------------
*/

supportTicketSchema.methods.resolve =
  function ({
    resolvedBy = null,
    summary = "",
  } = {}) {
    this.status = "resolved";

    this.resolution = {
      summary: String(
        summary
      ).trim(),
      resolvedBy,
      resolvedAt: new Date(),
    };

    this.closedAt = new Date();

    return this;
  };

/*
|--------------------------------------------------------------------------
| Close Ticket
|--------------------------------------------------------------------------
*/

supportTicketSchema.methods.close =
  function () {
    this.status = "closed";
    this.closedAt = new Date();

    return this;
  };

/*
|--------------------------------------------------------------------------
| Reopen Ticket
|--------------------------------------------------------------------------
*/

supportTicketSchema.methods.reopen =
  function () {
    this.status = "reopened";
    this.closedAt = null;

    return this;
  };

/*
|--------------------------------------------------------------------------
| Submit Feedback
|--------------------------------------------------------------------------
*/

supportTicketSchema.methods.submitFeedback =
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
        "Support rating must be between 1 and 5."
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
| Add Internal Note
|--------------------------------------------------------------------------
*/

supportTicketSchema.methods.addInternalNote =
  function ({
    author,
    note,
  }) {
    if (!author) {
      throw new Error(
        "Internal note author is required."
      );
    }

    if (
      typeof note !== "string" ||
      !note.trim()
    ) {
      throw new Error(
        "Internal note cannot be empty."
      );
    }

    this.internalNotes.push({
      author,
      note: note.trim(),
      createdAt: new Date(),
    });

    return this;
  };

/*
|--------------------------------------------------------------------------
| Check Open
|--------------------------------------------------------------------------
*/

supportTicketSchema.methods.isOpen =
  function () {
    return [
      "open",
      "in_progress",
      "waiting_for_customer",
      "waiting_for_restaurant",
      "waiting_for_delivery_partner",
      "reopened",
    ].includes(this.status);
  };

/*
|--------------------------------------------------------------------------
| Get Last Message
|--------------------------------------------------------------------------
*/

supportTicketSchema.methods.getLastMessage =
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

supportTicketSchema.methods.toSafeObject =
  function ({
    includeInternal = false,
  } = {}) {
    const ticket =
      this.toObject();

    delete ticket.__v;

    if (!includeInternal) {
      ticket.internalNotes = [];

      if (ticket.messages) {
        ticket.messages =
          ticket.messages.filter(
            (message) =>
              !message.isInternal
          );
      }
    }

    return ticket;
  };

/*
|--------------------------------------------------------------------------
| Model
|--------------------------------------------------------------------------
*/

const SupportTicket =
  mongoose.model(
    "SupportTicket",
    supportTicketSchema
  );

module.exports = SupportTicket;