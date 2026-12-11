const mongoose = require("mongoose");

const SupportTicket = require("../models/SupportTicket");
const Order = require("../models/Order");
const Restaurant = require("../models/Restaurant");

const getUserId = (req) =>
  req.user?._id || req.user?.id;

const isValidObjectId = (value) =>
  mongoose.Types.ObjectId.isValid(value);

const normalizeText = (value) =>
  String(value || "").trim();

const getPagination = (req) => {
  const page = Math.max(
    Number.parseInt(req.query.page, 10) || 1,
    1
  );

  const limit = Math.min(
    Math.max(
      Number.parseInt(req.query.limit, 10) || 20,
      1
    ),
    100
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

const safeTicket = (ticket) => {
  if (!ticket) return null;

  return typeof ticket.toSafeObject === "function"
    ? ticket.toSafeObject()
    : ticket;
};

const generateTicketNumber = () => {
  const timestamp = Date.now()
    .toString()
    .slice(-8);

  const random = Math.floor(
    1000 + Math.random() * 9000
  );

  return `CC-${timestamp}-${random}`;
};

const VALID_CATEGORIES = [
  "order",
  "payment",
  "delivery",
  "restaurant",
  "food",
  "account",
  "refund",
  "coupon",
  "technical",
  "other",
];

const VALID_PRIORITIES = [
  "low",
  "medium",
  "high",
  "urgent",
];

const VALID_STATUSES = [
  "open",
  "in_progress",
  "waiting_for_user",
  "resolved",
  "closed",
];

/**
 * GET /api/support/tickets
 */
const getTickets = async (
  req,
  res,
  next
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const {
      page,
      limit,
      skip,
    } = getPagination(req);

    const filter = {
      user: userId,
    };

    if (req.query.status) {
      const status =
        normalizeText(
          req.query.status
        ).toLowerCase();

      if (
        !VALID_STATUSES.includes(
          status
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid support ticket status.",
        });
      }

      filter.status = status;
    }

    if (req.query.category) {
      const category =
        normalizeText(
          req.query.category
        ).toLowerCase();

      if (
        !VALID_CATEGORIES.includes(
          category
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid support ticket category.",
        });
      }

      filter.category = category;
    }

    const [
      tickets,
      total,
    ] = await Promise.all([
      SupportTicket.find(filter)
        .populate(
          "order",
          "orderNumber status pricing createdAt"
        )
        .populate(
          "restaurant",
          "name logo"
        )
        .sort({
          updatedAt: -1,
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      SupportTicket.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: tickets.map(
        safeTicket
      ),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(
          total / limit
        ),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/support/tickets/:id
 */
const getTicketById = async (
  req,
  res,
  next
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid support ticket ID.",
      });
    }

    const ticket =
      await SupportTicket.findOne({
        _id: req.params.id,
        user: userId,
      })
        .populate(
          "order",
          "orderNumber status pricing createdAt"
        )
        .populate(
          "restaurant",
          "name logo"
        );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message:
          "Support ticket not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: safeTicket(ticket),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/support/tickets/number/:ticketNumber
 */
const getTicketByNumber = async (
  req,
  res,
  next
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const ticketNumber =
      normalizeText(
        req.params.ticketNumber
      ).toUpperCase();

    if (!ticketNumber) {
      return res.status(400).json({
        success: false,
        message:
          "Ticket number is required.",
      });
    }

    const ticket =
      await SupportTicket.findOne({
        ticketNumber,
        user: userId,
      })
        .populate(
          "order",
          "orderNumber status pricing createdAt"
        )
        .populate(
          "restaurant",
          "name logo"
        );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message:
          "Support ticket not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: safeTicket(ticket),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/support/tickets
 */
const createTicket = async (
  req,
  res,
  next
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const {
      category,
      subject,
      description,
      priority,
      orderId,
      restaurantId,
      deliveryPartnerId,
      paymentId,
      tags,
      metadata,
    } = req.body;

    const normalizedCategory =
      normalizeText(
        category
      ).toLowerCase();

    if (
      !VALID_CATEGORIES.includes(
        normalizedCategory
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "A valid support category is required.",
      });
    }

    const normalizedSubject =
      normalizeText(subject);

    const normalizedDescription =
      normalizeText(description);

    if (!normalizedSubject) {
      return res.status(400).json({
        success: false,
        message:
          "Support ticket subject is required.",
      });
    }

    if (!normalizedDescription) {
      return res.status(400).json({
        success: false,
        message:
          "Support ticket description is required.",
      });
    }

    let order = null;

    if (orderId !== undefined) {
      if (
        !isValidObjectId(orderId)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid order ID.",
        });
      }

      order =
        await Order.findOne({
          _id: orderId,
          user: userId,
        });

      if (!order) {
        return res.status(404).json({
          success: false,
          message:
            "Order not found or does not belong to you.",
        });
      }
    }

    let restaurant = null;

    if (restaurantId !== undefined) {
      if (
        !isValidObjectId(
          restaurantId
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid restaurant ID.",
        });
      }

      restaurant =
        await Restaurant.findById(
          restaurantId
        ).select("_id name");

      if (!restaurant) {
        return res.status(404).json({
          success: false,
          message:
            "Restaurant not found.",
        });
      }
    }

    const normalizedPriority =
      priority
        ? normalizeText(
            priority
          ).toLowerCase()
        : "medium";

    if (
      !VALID_PRIORITIES.includes(
        normalizedPriority
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid support ticket priority.",
      });
    }

    const ticket =
      await SupportTicket.create({
        ticketNumber:
          generateTicketNumber(),
        user: userId,
        order:
          order?._id || null,
        restaurant:
          restaurant?._id || null,
        deliveryPartner:
          deliveryPartnerId || null,
        payment:
          paymentId || null,
        category:
          normalizedCategory,
        subject:
          normalizedSubject,
        description:
          normalizedDescription,
        priority:
          normalizedPriority,
        status: "open",
        tags: Array.isArray(tags)
          ? tags
          : [],
        metadata:
          metadata &&
          typeof metadata === "object"
            ? metadata
            : {},
      });

    return res.status(201).json({
      success: true,
      message:
        "Support ticket created successfully.",
      data: safeTicket(ticket),
    });
  } catch (error) {
    if (
      error.code === 11000
    ) {
      return res.status(409).json({
        success: false,
        message:
          "Could not generate a unique ticket number. Please try again.",
      });
    }

    next(error);
  }
};

/**
 * POST /api/support/tickets/:id/messages
 */
const addMessage = async (
  req,
  res,
  next
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid support ticket ID.",
      });
    }

    const message =
      normalizeText(
        req.body.message
      );

    if (!message) {
      return res.status(400).json({
        success: false,
        message:
          "Message cannot be empty.",
      });
    }

    const ticket =
      await SupportTicket.findOne({
        _id: req.params.id,
        user: userId,
      });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message:
          "Support ticket not found.",
      });
    }

    if (
      ["closed"].includes(
        String(
          ticket.status
        ).toLowerCase()
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Closed tickets cannot receive new messages.",
      });
    }

    if (
      typeof ticket.addMessage ===
      "function"
    ) {
      ticket.addMessage({
        sender:
          "user",
        senderId:
          userId,
        message,
        attachments:
          Array.isArray(
            req.body.attachments
          )
            ? req.body.attachments
            : [],
      });
    } else {
      if (!Array.isArray(ticket.messages)) {
        ticket.messages = [];
      }

      ticket.messages.push({
        sender:
          "user",
        senderId:
          userId,
        message,
        attachments:
          Array.isArray(
            req.body.attachments
          )
            ? req.body.attachments
            : [],
        createdAt: new Date(),
      });
    }

    ticket.status =
      "open";

    await ticket.save();

    return res.status(201).json({
      success: true,
      message:
        "Message added successfully.",
      data: safeTicket(ticket),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/support/tickets/:id/close
 */
const closeTicket = async (
  req,
  res,
  next
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid support ticket ID.",
      });
    }

    const ticket =
      await SupportTicket.findOne({
        _id: req.params.id,
        user: userId,
      });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message:
          "Support ticket not found.",
      });
    }

    if (
      typeof ticket.close ===
      "function"
    ) {
      ticket.close();
    } else {
      ticket.status = "closed";
      ticket.closedAt = new Date();
    }

    await ticket.save();

    return res.status(200).json({
      success: true,
      message:
        "Support ticket closed successfully.",
      data: safeTicket(ticket),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/support/tickets/:id/reopen
 */
const reopenTicket = async (
  req,
  res,
  next
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid support ticket ID.",
      });
    }

    const ticket =
      await SupportTicket.findOne({
        _id: req.params.id,
        user: userId,
      });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message:
          "Support ticket not found.",
      });
    }

    if (
      typeof ticket.reopen ===
      "function"
    ) {
      ticket.reopen();
    } else {
      ticket.status = "open";
      ticket.closedAt = null;
      ticket.resolvedAt = null;
    }

    await ticket.save();

    return res.status(200).json({
      success: true,
      message:
        "Support ticket reopened successfully.",
      data: safeTicket(ticket),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/support/tickets/:id/feedback
 */
const submitFeedback = async (
  req,
  res,
  next
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid support ticket ID.",
      });
    }

    const rating = Number(
      req.body.rating
    );

    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Feedback rating must be an integer from 1 to 5.",
      });
    }

    const comment =
      normalizeText(
        req.body.comment
      );

    const ticket =
      await SupportTicket.findOne({
        _id: req.params.id,
        user: userId,
      });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message:
          "Support ticket not found.",
      });
    }

    if (
      typeof ticket.submitFeedback ===
      "function"
    ) {
      ticket.submitFeedback(
        rating,
        comment
      );
    } else {
      ticket.feedback = {
        rating,
        comment,
        submittedAt: new Date(),
      };
    }

    await ticket.save();

    return res.status(200).json({
      success: true,
      message:
        "Support feedback submitted successfully.",
      data: safeTicket(ticket),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/support/tickets
 */
const getAdminTickets = async (
  req,
  res,
  next
) => {
  try {
    const {
      page,
      limit,
      skip,
    } = getPagination(req);

    const filter = {};

    if (req.query.status) {
      const status =
        normalizeText(
          req.query.status
        ).toLowerCase();

      if (
        !VALID_STATUSES.includes(
          status
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid support ticket status.",
        });
      }

      filter.status = status;
    }

    if (req.query.priority) {
      const priority =
        normalizeText(
          req.query.priority
        ).toLowerCase();

      if (
        !VALID_PRIORITIES.includes(
          priority
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid support ticket priority.",
        });
      }

      filter.priority = priority;
    }

    if (req.query.category) {
      const category =
        normalizeText(
          req.query.category
        ).toLowerCase();

      if (
        !VALID_CATEGORIES.includes(
          category
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid support ticket category.",
        });
      }

      filter.category = category;
    }

    if (req.query.assignedTo) {
      if (
        !isValidObjectId(
          req.query.assignedTo
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid assigned user ID.",
        });
      }

      filter.assignedTo =
        req.query.assignedTo;
    }

    const [
      tickets,
      total,
    ] = await Promise.all([
      SupportTicket.find(filter)
        .populate(
          "user",
          "name email phone"
        )
        .populate(
          "order",
          "orderNumber status pricing"
        )
        .populate(
          "restaurant",
          "name logo"
        )
        .sort({
          priority: -1,
          updatedAt: -1,
        })
        .skip(skip)
        .limit(limit),

      SupportTicket.countDocuments(
        filter
      ),
    ]);

    return res.status(200).json({
      success: true,
      data: tickets.map(
        safeTicket
      ),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(
          total / limit
        ),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/support/tickets/:id
 */
const getAdminTicketById = async (
  req,
  res,
  next
) => {
  try {
    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid support ticket ID.",
      });
    }

    const ticket =
      await SupportTicket.findById(
        req.params.id
      )
        .populate(
          "user",
          "name email phone"
        )
        .populate(
          "order"
        )
        .populate(
          "restaurant",
          "name logo"
        );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message:
          "Support ticket not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: safeTicket(ticket),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/admin/support/tickets/:id
 */
const updateAdminTicket = async (
  req,
  res,
  next
) => {
  try {
    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid support ticket ID.",
      });
    }

    const ticket =
      await SupportTicket.findById(
        req.params.id
      );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message:
          "Support ticket not found.",
      });
    }

    if (
      req.body.status !==
      undefined
    ) {
      const status =
        normalizeText(
          req.body.status
        ).toLowerCase();

      if (
        !VALID_STATUSES.includes(
          status
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid support ticket status.",
        });
      }

      ticket.status = status;

      if (
        status === "resolved"
      ) {
        ticket.resolvedAt =
          new Date();
      }

      if (
        status === "closed"
      ) {
        ticket.closedAt =
          new Date();
      }
    }

    if (
      req.body.priority !==
      undefined
    ) {
      const priority =
        normalizeText(
          req.body.priority
        ).toLowerCase();

      if (
        !VALID_PRIORITIES.includes(
          priority
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid support ticket priority.",
        });
      }

      ticket.priority =
        priority;
    }

    if (
      req.body.assignedTo !==
      undefined
    ) {
      if (
        req.body.assignedTo ===
        null
      ) {
        ticket.assignedTo = null;
      } else if (
        isValidObjectId(
          req.body.assignedTo
        )
      ) {
        ticket.assignedTo =
          req.body.assignedTo;
      } else {
        return res.status(400).json({
          success: false,
          message:
            "Invalid assigned user ID.",
        });
      }
    }

    if (
      req.body.internalNote
    ) {
      const note =
        normalizeText(
          req.body.internalNote
        );

      if (
        typeof ticket.addInternalNote ===
        "function"
      ) {
        ticket.addInternalNote({
          note,
          addedBy:
            getUserId(req),
        });
      } else {
        if (
          !Array.isArray(
            ticket.internalNotes
          )
        ) {
          ticket.internalNotes = [];
        }

        ticket.internalNotes.push({
          note,
          addedBy:
            getUserId(req),
          createdAt: new Date(),
        });
      }
    }

    await ticket.save();

    return res.status(200).json({
      success: true,
      message:
        "Support ticket updated successfully.",
      data: safeTicket(ticket),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/admin/support/tickets/:id/message
 */
const addAdminMessage = async (
  req,
  res,
  next
) => {
  try {
    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid support ticket ID.",
      });
    }

    const message =
      normalizeText(
        req.body.message
      );

    if (!message) {
      return res.status(400).json({
        success: false,
        message:
          "Message cannot be empty.",
      });
    }

    const ticket =
      await SupportTicket.findById(
        req.params.id
      );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message:
          "Support ticket not found.",
      });
    }

    if (
      typeof ticket.addMessage ===
      "function"
    ) {
      ticket.addMessage({
        sender:
          "support",
        senderId:
          getUserId(req),
        message,
        attachments:
          Array.isArray(
            req.body.attachments
          )
            ? req.body.attachments
            : [],
      });
    } else {
      if (!Array.isArray(ticket.messages)) {
        ticket.messages = [];
      }

      ticket.messages.push({
        sender:
          "support",
        senderId:
          getUserId(req),
        message,
        attachments:
          Array.isArray(
            req.body.attachments
          )
            ? req.body.attachments
            : [],
        createdAt: new Date(),
      });
    }

    ticket.status =
      "in_progress";

    await ticket.save();

    return res.status(201).json({
      success: true,
      message:
        "Support response added successfully.",
      data: safeTicket(ticket),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/support/stats
 */
const getSupportStats = async (
  req,
  res,
  next
) => {
  try {
    const [
      byStatus,
      byCategory,
      byPriority,
    ] = await Promise.all([
      SupportTicket.aggregate([
        {
          $group: {
            _id: "$status",
            count: {
              $sum: 1,
            },
          },
        },
      ]),

      SupportTicket.aggregate([
        {
          $group: {
            _id: "$category",
            count: {
              $sum: 1,
            },
          },
        },
      ]),

      SupportTicket.aggregate([
        {
          $group: {
            _id: "$priority",
            count: {
              $sum: 1,
            },
          },
        },
      ]),
    ]);

    const format =
      (rows) =>
        rows.reduce(
          (result, item) => {
            result[
              item._id ||
                "unknown"
            ] = item.count;

            return result;
          },
          {}
        );

    return res.status(200).json({
      success: true,
      data: {
        byStatus:
          format(byStatus),
        byCategory:
          format(byCategory),
        byPriority:
          format(byPriority),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTickets,
  getTicketById,
  getTicketByNumber,
  createTicket,
  addMessage,
  closeTicket,
  reopenTicket,
  submitFeedback,
  getAdminTickets,
  getAdminTicketById,
  updateAdminTicket,
  addAdminMessage,
  getSupportStats,
};