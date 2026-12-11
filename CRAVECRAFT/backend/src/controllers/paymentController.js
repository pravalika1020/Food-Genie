const mongoose = require("mongoose");
const crypto = require("crypto");

const Payment = require("../models/Payment");
const Order = require("../models/Order");

const getUserId = (req) => req.user?._id || req.user?.id;

const isValidObjectId = (value) =>
  mongoose.Types.ObjectId.isValid(value);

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

const getSafePayment = (payment) => {
  if (!payment) return null;

  return typeof payment.toSafeObject === "function"
    ? payment.toSafeObject()
    : payment;
};

const normalizeProvider = (value) =>
  String(value || "razorpay")
    .trim()
    .toLowerCase();

const normalizeMethod = (value) =>
  String(value || "online")
    .trim()
    .toLowerCase();

const normalizeAmount = (value) => {
  const amount = Number(value);

  if (!Number.isFinite(amount) || amount < 0) {
    return null;
  }

  return Math.round(amount * 100) / 100;
};

const getExpectedOrderAmount = (order) => {
  const amount =
    order.pricing?.grandTotal ??
    order.grandTotal ??
    order.totalAmount ??
    0;

  return normalizeAmount(amount);
};

const generateReceipt = (orderId) =>
  `CC_${String(orderId).slice(-12)}_${Date.now()}`;

/**
 * GET /api/payments
 * Get the authenticated user's payments.
 */
const getPayments = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const { page, limit, skip } = getPagination(req);

    const filter = {
      user: userId,
    };

    if (req.query.status) {
      filter.status = String(
        req.query.status
      )
        .trim()
        .toLowerCase();
    }

    if (req.query.method) {
      filter.method = normalizeMethod(
        req.query.method
      );
    }

    const [payments, total] = await Promise.all([
      Payment.find(filter)
        .populate(
          "order",
          "orderNumber status pricing createdAt"
        )
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Payment.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: payments.map(getSafePayment),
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
 * GET /api/payments/:id
 * Get one payment belonging to the authenticated user.
 */
const getPaymentById = async (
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

    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID.",
      });
    }

    const payment =
      await Payment.findOne({
        _id: req.params.id,
        user: userId,
      }).populate(
        "order",
        "orderNumber status pricing createdAt"
      );

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: getSafePayment(payment),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/payments/order/:orderId
 * Get payment information for an authenticated user's order.
 */
const getPaymentByOrder = async (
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

    if (!isValidObjectId(req.params.orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findOne({
      _id: req.params.orderId,
      user: userId,
    }).select(
      "_id orderNumber pricing status"
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const payment =
      await Payment.findOne({
        order: order._id,
        user: userId,
      }).sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      data: payment
        ? getSafePayment(payment)
        : null,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/payments/create-order
 * Create a Razorpay order.
 *
 * Razorpay SDK is loaded lazily so the backend can still
 * start when credentials are not configured.
 */
const createPaymentOrder = async (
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
      orderId,
      method = "online",
    } = req.body;

    if (
      !orderId ||
      !isValidObjectId(orderId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid order ID is required.",
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      user: userId,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (
      ["cancelled", "canceled"].includes(
        String(order.status).toLowerCase()
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Payment cannot be created for a cancelled order.",
      });
    }

    const amount = getExpectedOrderAmount(
      order
    );

    if (
      amount === null ||
      amount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Order does not have a valid payable amount.",
      });
    }

    const provider =
      normalizeProvider(
        req.body.provider
      );

    const paymentMethod =
      normalizeMethod(method);

    if (
      paymentMethod === "cod" ||
      paymentMethod === "cash_on_delivery"
    ) {
      const payment =
        await Payment.findOneAndUpdate(
          {
            order: order._id,
            user: userId,
          },
          {
            $set: {
              amount,
              currency: "INR",
              provider: "cod",
              method: "cod",
              status: "pending",
            },
          },
          {
            new: true,
            upsert: true,
            setDefaultsOnInsert: true,
            runValidators: true,
          }
        );

      return res.status(201).json({
        success: true,
        message:
          "Cash on delivery payment initialized.",
        data: getSafePayment(payment),
      });
    }

    if (provider !== "razorpay") {
      return res.status(400).json({
        success: false,
        message:
          "Unsupported payment provider.",
      });
    }

    if (
      !process.env.RAZORPAY_KEY_ID ||
      !process.env.RAZORPAY_KEY_SECRET ||
      process.env.RAZORPAY_KEY_ID.startsWith(
        "your_"
      )
    ) {
      return res.status(503).json({
        success: false,
        message:
          "Razorpay is not configured on the server.",
      });
    }

    const Razorpay = require("razorpay");

    const razorpay =
      new Razorpay({
        key_id:
          process.env.RAZORPAY_KEY_ID,
        key_secret:
          process.env.RAZORPAY_KEY_SECRET,
      });

    const receipt =
      generateReceipt(order._id);

    const razorpayOrder =
      await razorpay.orders.create({
        amount: Math.round(
          amount * 100
        ),
        currency: "INR",
        receipt,
        notes: {
          cravecraftOrderId:
            String(order._id),
          userId: String(userId),
        },
      });

    const payment =
      await Payment.findOneAndUpdate(
        {
          order: order._id,
          user: userId,
        },
        {
          $set: {
            amount,
            currency: "INR",
            provider: "razorpay",
            method: paymentMethod,
            status: "pending",
            razorpayOrderId:
              razorpayOrder.id,
            attempts: 0,
          },
        },
        {
          new: true,
          upsert: true,
          setDefaultsOnInsert: true,
          runValidators: true,
        }
      );

    return res.status(201).json({
      success: true,
      message:
        "Payment order created successfully.",
      data: {
        payment:
          getSafePayment(payment),
        razorpay: {
          id: razorpayOrder.id,
          amount:
            razorpayOrder.amount,
          currency:
            razorpayOrder.currency,
          receipt:
            razorpayOrder.receipt,
          keyId:
            process.env.RAZORPAY_KEY_ID,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/payments/verify
 * Verify a Razorpay payment signature.
 */
const verifyPayment = async (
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
      orderId,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    } = req.body;

    if (
      !orderId ||
      !isValidObjectId(orderId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid order ID is required.",
      });
    }

    if (
      !razorpayOrderId ||
      !razorpayPaymentId ||
      !razorpaySignature
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Razorpay order ID, payment ID and signature are required.",
      });
    }

    if (
      !process.env.RAZORPAY_KEY_SECRET ||
      process.env.RAZORPAY_KEY_SECRET.startsWith(
        "your_"
      )
    ) {
      return res.status(503).json({
        success: false,
        message:
          "Razorpay is not configured on the server.",
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      user: userId,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const payment =
      await Payment.findOne({
        order: order._id,
        user: userId,
      });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message:
          "Payment record not found.",
      });
    }

    if (
      payment.razorpayOrderId &&
      payment.razorpayOrderId !==
        razorpayOrderId
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Razorpay order does not match the payment record.",
      });
    }

    const payload = `${razorpayOrderId}|${razorpayPaymentId}`;

    const expectedSignature =
      crypto
        .createHmac(
          "sha256",
          process.env.RAZORPAY_KEY_SECRET
        )
        .update(payload)
        .digest("hex");

    const signatureMatches =
      expectedSignature.length ===
        razorpaySignature.length &&
      crypto.timingSafeEqual(
        Buffer.from(
          expectedSignature,
          "utf8"
        ),
        Buffer.from(
          razorpaySignature,
          "utf8"
        )
      );

    if (!signatureMatches) {
      payment.status = "failed";
      payment.failureReason =
        "Invalid Razorpay signature.";

      if (
        typeof payment.attempts ===
        "number"
      ) {
        payment.attempts += 1;
      }

      await payment.save();

      return res.status(400).json({
        success: false,
        message:
          "Payment verification failed.",
      });
    }

    payment.status = "successful";
    payment.razorpayPaymentId =
      razorpayPaymentId;
    payment.razorpaySignature =
      razorpaySignature;

    if (
      typeof payment.attempts ===
      "number"
    ) {
      payment.attempts += 1;
    }

    await payment.save();

    if (
      order.payment &&
      typeof order.payment === "object"
    ) {
      order.payment.status =
        "paid";
      order.payment.paymentId =
        payment._id;
      order.payment.provider =
        "razorpay";
      order.payment.razorpayPaymentId =
        razorpayPaymentId;
      order.payment.razorpayOrderId =
        razorpayOrderId;
      order.payment.paidAt =
        new Date();
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message:
        "Payment verified successfully.",
      data: {
        payment:
          getSafePayment(payment),
        order: getSafeOrder(order),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/payments/cod
 * Confirm cash-on-delivery payment method.
 */
const createCODPayment = async (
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

    const { orderId } = req.body;

    if (
      !orderId ||
      !isValidObjectId(orderId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid order ID is required.",
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      user: userId,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const amount = getExpectedOrderAmount(
      order
    );

    if (amount === null) {
      return res.status(400).json({
        success: false,
        message:
          "Order amount is invalid.",
      });
    }

    const payment =
      await Payment.findOneAndUpdate(
        {
          order: order._id,
          user: userId,
        },
        {
          $set: {
            amount,
            currency: "INR",
            provider: "cod",
            method: "cod",
            status: "pending",
          },
        },
        {
          new: true,
          upsert: true,
          setDefaultsOnInsert: true,
          runValidators: true,
        }
      );

    return res.status(201).json({
      success: true,
      message:
        "Cash on delivery selected successfully.",
      data: getSafePayment(payment),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/payments/:id/refund
 * Initiate a refund.
 *
 * This should normally be restricted to admin/payment-service
 * authorization.
 */
const refundPayment = async (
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

    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID.",
      });
    }

    const payment =
      await Payment.findById(
        req.params.id
      );

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    if (
      payment.user &&
      payment.user.toString() !==
        String(userId)
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You are not authorized to refund this payment.",
      });
    }

    if (
      typeof payment.isSuccessful ===
        "function" &&
      !payment.isSuccessful()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Only successful payments can be refunded.",
      });
    }

    if (
      typeof payment.isRefunded ===
      "function" &&
      payment.isRefunded()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Payment has already been refunded.",
      });
    }

    const requestedAmount =
      req.body.amount !== undefined
        ? normalizeAmount(
            req.body.amount
          )
        : null;

    const refundableAmount =
      typeof payment.getRefundableAmount ===
      "function"
        ? normalizeAmount(
            payment.getRefundableAmount()
          )
        : normalizeAmount(
            payment.amount || 0
          );

    if (
      refundableAmount === null ||
      refundableAmount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "No refundable amount is available.",
      });
    }

    const refundAmount =
      requestedAmount === null
        ? refundableAmount
        : requestedAmount;

    if (
      refundAmount <= 0 ||
      refundAmount > refundableAmount
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid refund amount.",
      });
    }

    if (
      payment.provider !==
      "razorpay"
    ) {
      payment.status = "refunded";

      if (!payment.refunds) {
        payment.refunds = [];
      }

      payment.refunds.push({
        amount: refundAmount,
        reason:
          req.body.reason ||
          "Refund requested",
        status: "processed",
        processedAt: new Date(),
      });

      await payment.save();

      return res.status(200).json({
        success: true,
        message:
          "Refund recorded successfully.",
        data: getSafePayment(payment),
      });
    }

    if (
      !payment.razorpayPaymentId
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Razorpay payment ID is missing.",
      });
    }

    if (
      !process.env.RAZORPAY_KEY_ID ||
      !process.env.RAZORPAY_KEY_SECRET ||
      process.env.RAZORPAY_KEY_ID.startsWith(
        "your_"
      )
    ) {
      return res.status(503).json({
        success: false,
        message:
          "Razorpay is not configured on the server.",
      });
    }

    const Razorpay = require("razorpay");

    const razorpay =
      new Razorpay({
        key_id:
          process.env.RAZORPAY_KEY_ID,
        key_secret:
          process.env.RAZORPAY_KEY_SECRET,
      });

    const refund =
      await razorpay.payments.refund(
        payment.razorpayPaymentId,
        {
          amount: Math.round(
            refundAmount * 100
          ),
          notes: {
            reason:
              req.body.reason ||
              "CraveCraft refund",
          },
        }
      );

    if (!payment.refunds) {
      payment.refunds = [];
    }

    payment.refunds.push({
      amount: refundAmount,
      refundId: refund.id,
      reason:
        req.body.reason ||
        "Refund requested",
      status: "processed",
      processedAt: new Date(),
    });

    const totalRefunded =
      payment.refunds.reduce(
        (sum, item) =>
          sum +
          Number(item.amount || 0),
        0
      );

    payment.status =
      totalRefunded >=
      Number(payment.amount || 0)
        ? "refunded"
        : "partially_refunded";

    await payment.save();

    return res.status(200).json({
      success: true,
      message:
        "Refund processed successfully.",
      data: {
        payment:
          getSafePayment(payment),
        refund: {
          id: refund.id,
          amount:
            refund.amount,
          status:
            refund.status,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/payments/webhook
 * Razorpay webhook handler.
 *
 * The webhook route should use raw request body middleware
 * and validate the Razorpay webhook signature before this
 * controller is called.
 */
const handleWebhook = async (
  req,
  res,
  next
) => {
  try {
    const signature =
      req.headers[
        "x-razorpay-signature"
      ];

    if (!signature) {
      return res.status(400).json({
        success: false,
        message:
          "Webhook signature is missing.",
      });
    }

    if (
      !process.env.RAZORPAY_KEY_SECRET
    ) {
      return res.status(503).json({
        success: false,
        message:
          "Webhook secret is not configured.",
      });
    }

    const rawBody =
      Buffer.isBuffer(req.body)
        ? req.body
        : Buffer.from(
            typeof req.body === "string"
              ? req.body
              : JSON.stringify(
                  req.body
                )
          );

    const expectedSignature =
      crypto
        .createHmac(
          "sha256",
          process.env.RAZORPAY_KEY_SECRET
        )
        .update(rawBody)
        .digest("hex");

    if (
      expectedSignature.length !==
        signature.length ||
      !crypto.timingSafeEqual(
        Buffer.from(
          expectedSignature,
          "utf8"
        ),
        Buffer.from(
          signature,
          "utf8"
        )
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid webhook signature.",
      });
    }

    const event =
      typeof req.body === "object" &&
      !Buffer.isBuffer(req.body)
        ? req.body
        : JSON.parse(
            rawBody.toString("utf8")
          );

    const eventName =
      event.event;

    const paymentEntity =
      event.payload?.payment?.entity;

    const razorpayPaymentId =
      paymentEntity?.id;

    const razorpayOrderId =
      paymentEntity?.order_id;

    if (
      !razorpayPaymentId &&
      !razorpayOrderId
    ) {
      return res.status(200).json({
        success: true,
        message:
          "Webhook received without payment identifiers.",
      });
    }

    const payment =
      await Payment.findOne({
        $or: [
          razorpayPaymentId
            ? {
                razorpayPaymentId,
              }
            : null,

          razorpayOrderId
            ? {
                razorpayOrderId,
              }
            : null,
        ].filter(Boolean),
      });

    if (!payment) {
      return res.status(200).json({
        success: true,
        message:
          "Webhook received. Payment record not found.",
      });
    }

    if (
      eventName ===
        "payment.captured" ||
      eventName ===
        "order.paid"
    ) {
      payment.status = "successful";

      if (razorpayPaymentId) {
        payment.razorpayPaymentId =
          razorpayPaymentId;
      }

      if (paymentEntity) {
        payment.providerResponse =
          paymentEntity;
      }

      await payment.save();
    }

    if (
      eventName ===
        "payment.failed"
    ) {
      payment.status = "failed";

      payment.failureReason =
        paymentEntity?.error_description ||
        "Razorpay payment failed.";

      if (paymentEntity) {
        payment.providerResponse =
          paymentEntity;
      }

      await payment.save();
    }

    return res.status(200).json({
      success: true,
      message: "Webhook processed.",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/payments
 * Admin payment listing.
 */
const getAdminPayments = async (
  req,
  res,
  next
) => {
  try {
    const { page, limit, skip } = getPagination(req);

    const filter = {};

    if (req.query.status) {
      filter.status = String(
        req.query.status
      )
        .trim()
        .toLowerCase();
    }

    if (req.query.provider) {
      filter.provider =
        normalizeProvider(
          req.query.provider
        );
    }

    if (req.query.method) {
      filter.method =
        normalizeMethod(
          req.query.method
        );
    }

    if (req.query.orderId) {
      if (
        !isValidObjectId(
          req.query.orderId
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid order ID.",
        });
      }

      filter.order =
        req.query.orderId;
    }

    const [payments, total] = await Promise.all([
      Payment.find(filter)
        .populate(
          "order",
          "orderNumber status pricing"
        )
        .populate(
          "user",
          "name email phone"
        )
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Payment.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: payments.map(
        getSafePayment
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
 * GET /api/admin/payments/stats
 * Basic payment statistics.
 */
const getPaymentStats = async (
  req,
  res,
  next
) => {
  try {
    const result =
      await Payment.aggregate([
        {
          $group: {
            _id: "$status",
            count: {
              $sum: 1,
            },
            amount: {
              $sum: {
                $ifNull: [
                  "$amount",
                  0,
                ],
              },
            },
          },
        },
      ]);

    const data = result.reduce(
      (acc, item) => {
        acc[item._id || "unknown"] = {
          count: item.count,
          amount: item.amount,
        };

        return acc;
      },
      {}
    );

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPayments,
  getPaymentById,
  getPaymentByOrder,
  createPaymentOrder,
  verifyPayment,
  createCODPayment,
  refundPayment,
  handleWebhook,
  getAdminPayments,
  getPaymentStats,
};