const crypto = require("crypto");
const mongoose = require("mongoose");
const Razorpay = require("razorpay");

const Payment = require("../models/Payment");
const Order = require("../models/Order");

const {
  normalizeMoney,
} = require("../utils/response");

/*
|--------------------------------------------------------------------------
| Razorpay Configuration
|--------------------------------------------------------------------------
*/

const getRazorpay = () => {
  const keyId =
    process.env.RAZORPAY_KEY_ID;

  const keySecret =
    process.env.RAZORPAY_KEY_SECRET;

  if (
    !keyId ||
    !keySecret ||
    keyId ===
      "your_razorpay_key_id_here" ||
    keySecret ===
      "your_razorpay_key_secret_here"
  ) {
    throw new Error(
      "Razorpay credentials are not configured."
    );
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
};

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

const validateObjectId = (
  id,
  fieldName = "ID"
) => {
  if (
    !mongoose.Types.ObjectId.isValid(id)
  ) {
    throw new Error(
      `Invalid ${fieldName}.`
    );
  }

  return id;
};

const getUserPayment = async ({
  userId,
  paymentId,
} = {}) => {
  validateObjectId(
    userId,
    "user ID"
  );

  validateObjectId(
    paymentId,
    "payment ID"
  );

  const payment =
    await Payment.findOne({
      _id: paymentId,
      user: userId,
    });

  if (!payment) {
    throw new Error(
      "Payment not found."
    );
  }

  return payment;
};

const getUserOrder = async ({
  userId,
  orderId,
} = {}) => {
  validateObjectId(
    userId,
    "user ID"
  );

  validateObjectId(
    orderId,
    "order ID"
  );

  const order =
    await Order.findOne({
      _id: orderId,
      user: userId,
    });

  if (!order) {
    throw new Error(
      "Order not found."
    );
  }

  return order;
};

/*
|--------------------------------------------------------------------------
| Create Razorpay Order
|--------------------------------------------------------------------------
*/

const createPaymentOrder = async ({
  userId,
  orderId,
} = {}) => {
  const order =
    await getUserOrder({
      userId,
      orderId,
    });

  const amount = normalizeMoney(
    order.pricing?.grandTotal ||
      order.getTotal?.() ||
      0
  );

  if (amount <= 0) {
    throw new Error(
      "Invalid order amount."
    );
  }

  const existingPayment =
    await Payment.findOne({
      order: order._id,
      user: userId,
      status: {
        $in: [
          "pending",
          "successful",
        ],
      },
    });

  if (
    existingPayment?.status ===
    "successful"
  ) {
    return {
      payment:
        existingPayment,
      alreadyPaid: true,
    };
  }

  const razorpay =
    getRazorpay();

  const razorpayOrder =
    await razorpay.orders.create({
      amount: Math.round(
        amount * 100
      ),
      currency:
        "INR",
      receipt:
        String(
          order.orderNumber ||
            order._id
        ),
      notes: {
        orderId:
          order._id.toString(),
        userId:
          userId.toString(),
      },
    });

  let payment =
    existingPayment;

  if (!payment) {
    payment =
      await Payment.create({
        order:
          order._id,
        user:
          userId,
        provider:
          "razorpay",
        method:
          "online",
        amount,
        currency:
          "INR",
        status:
          "pending",
        razorpayOrderId:
          razorpayOrder.id,
        attempts: 1,
      });
  } else {
    payment.razorpayOrderId =
      razorpayOrder.id;

    payment.amount =
      amount;

    payment.status =
      "pending";

    payment.attempts =
      Number(
        payment.attempts || 0
      ) + 1;

    await payment.save();
  }

  return {
    payment,
    razorpayOrder: {
      id:
        razorpayOrder.id,
      amount:
        razorpayOrder.amount,
      currency:
        razorpayOrder.currency,
      receipt:
        razorpayOrder.receipt,
    },
    keyId:
      process.env.RAZORPAY_KEY_ID,
    alreadyPaid: false,
  };
};

/*
|--------------------------------------------------------------------------
| Verify Razorpay Signature
|--------------------------------------------------------------------------
*/

const verifySignature = ({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
} = {}) => {
  if (
    !razorpayOrderId ||
    !razorpayPaymentId ||
    !razorpaySignature
  ) {
    return false;
  }

  const secret =
    process.env.RAZORPAY_KEY_SECRET;

  if (!secret) {
    throw new Error(
      "Razorpay secret is not configured."
    );
  }

  const generatedSignature =
    crypto
      .createHmac(
        "sha256",
        secret
      )
      .update(
        `${razorpayOrderId}|${razorpayPaymentId}`
      )
      .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(
      generatedSignature
    ),
    Buffer.from(
      razorpaySignature
    )
  );
};

/*
|--------------------------------------------------------------------------
| Verify Payment
|--------------------------------------------------------------------------
*/

const verifyPayment = async ({
  userId,
  paymentId,
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
} = {}) => {
  const payment =
    await getUserPayment({
      userId,
      paymentId,
    });

  if (
    payment.status ===
    "successful"
  ) {
    return payment;
  }

  if (
    payment.razorpayOrderId !==
    razorpayOrderId
  ) {
    throw new Error(
      "Razorpay order ID does not match."
    );
  }

  const valid =
    verifySignature({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

  if (!valid) {
    payment.status =
      "failed";

    payment.failureReason =
      "Invalid Razorpay payment signature.";

    await payment.save();

    throw new Error(
      "Payment verification failed."
    );
  }

  payment.razorpayPaymentId =
    razorpayPaymentId;

  payment.razorpaySignature =
    razorpaySignature;

  payment.status =
    "successful";

  payment.paidAt =
    new Date();

  payment.failureReason =
    undefined;

  await payment.save();

  const order =
    await Order.findById(
      payment.order
    );

  if (order) {
    if (!order.payment) {
      order.payment = {};
    }

    order.payment.status =
      "successful";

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

    await order.save();
  }

  return payment;
};

/*
|--------------------------------------------------------------------------
| Create COD Payment
|--------------------------------------------------------------------------
*/

const createCODPayment = async ({
  userId,
  orderId,
} = {}) => {
  const order =
    await getUserOrder({
      userId,
      orderId,
    });

  if (
    order.payment?.status ===
    "successful"
  ) {
    throw new Error(
      "Payment has already been completed."
    );
  }

  const amount =
    normalizeMoney(
      order.pricing?.grandTotal ||
        0
    );

  if (amount <= 0) {
    throw new Error(
      "Invalid order amount."
    );
  }

  const existing =
    await Payment.findOne({
      order:
        order._id,
      user:
        userId,
      method:
        "cod",
    });

  if (existing) {
    return existing;
  }

  const payment =
    await Payment.create({
      order:
        order._id,
      user:
        userId,
      provider:
        "cod",
      method:
        "cod",
      amount,
      currency:
        "INR",
      status:
        "pending",
    });

  if (!order.payment) {
    order.payment = {};
  }

  order.payment.status =
    "pending";

  order.payment.paymentId =
    payment._id;

  order.payment.provider =
    "cod";

  await order.save();

  return payment;
};

/*
|--------------------------------------------------------------------------
| Mark COD Payment Successful
|--------------------------------------------------------------------------
*/

const completeCODPayment = async ({
  paymentId,
} = {}) => {
  validateObjectId(
    paymentId,
    "payment ID"
  );

  const payment =
    await Payment.findOne({
      _id: paymentId,
      method:
        "cod",
    });

  if (!payment) {
    throw new Error(
      "COD payment not found."
    );
  }

  if (
    payment.status ===
    "successful"
  ) {
    return payment;
  }

  payment.status =
    "successful";

  payment.paidAt =
    new Date();

  await payment.save();

  const order =
    await Order.findById(
      payment.order
    );

  if (order) {
    if (!order.payment) {
      order.payment = {};
    }

    order.payment.status =
      "successful";

    order.payment.paymentId =
      payment._id;

    order.payment.provider =
      "cod";

    order.payment.paidAt =
      new Date();

    await order.save();
  }

  return payment;
};

/*
|--------------------------------------------------------------------------
| Refund Payment
|--------------------------------------------------------------------------
*/

const refundPayment = async ({
  paymentId,
  amount,
  reason,
} = {}) => {
  validateObjectId(
    paymentId,
    "payment ID"
  );

  const payment =
    await Payment.findById(
      paymentId
    ).select(
      "+razorpayOrderId +razorpayPaymentId"
    );

  if (!payment) {
    throw new Error(
      "Payment not found."
    );
  }

  if (
    payment.status !==
    "successful"
  ) {
    throw new Error(
      "Only successful payments can be refunded."
    );
  }

  const refundableAmount =
    typeof payment.getRefundableAmount ===
      "function"
      ? Number(
          payment.getRefundableAmount()
        )
      : Number(
          payment.amount || 0
        );

  const refundAmount =
    amount === undefined
      ? refundableAmount
      : normalizeMoney(
          amount
        );

  if (
    refundAmount <= 0 ||
    refundAmount >
      refundableAmount
  ) {
    throw new Error(
      "Invalid refund amount."
    );
  }

  if (
    payment.provider !==
    "razorpay"
  ) {
    throw new Error(
      "Refunds are only supported for Razorpay payments."
    );
  }

  if (
    !payment.razorpayPaymentId
  ) {
    throw new Error(
      "Razorpay payment ID is missing."
    );
  }

  const razorpay =
    getRazorpay();

  const refund =
    await razorpay.payments.refund(
      payment.razorpayPaymentId,
      {
        amount:
          Math.round(
            refundAmount * 100
          ),
        notes: {
          reason:
            reason ||
            "CraveCraft refund",
        },
      }
    );

  if (
    !Array.isArray(
      payment.refunds
    )
  ) {
    payment.refunds = [];
  }

  payment.refunds.push({
    refundId:
      refund.id,
    amount:
      refundAmount,
    status:
      refund.status,
    reason,
    createdAt:
      new Date(),
  });

  const totalRefunded =
    payment.refunds.reduce(
      (total, item) =>
        total +
        Number(
          item.amount || 0
        ),
      0
    );

  payment.status =
    totalRefunded >=
    Number(payment.amount)
      ? "refunded"
      : "partially_refunded";

  await payment.save();

  return {
    payment,
    refund,
  };
};

/*
|--------------------------------------------------------------------------
| Razorpay Webhook Signature
|--------------------------------------------------------------------------
|
| Production should use RAZORPAY_WEBHOOK_SECRET,
| not the API key secret.
|--------------------------------------------------------------------------
*/

const verifyWebhookSignature = (
  rawBody,
  signature
) => {
  if (
    !rawBody ||
    !signature
  ) {
    return false;
  }

  const webhookSecret =
    process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!webhookSecret) {
    throw new Error(
      "RAZORPAY_WEBHOOK_SECRET is not configured."
    );
  }

  const generatedSignature =
    crypto
      .createHmac(
        "sha256",
        webhookSecret
      )
      .update(rawBody)
      .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(
      generatedSignature
    ),
    Buffer.from(signature)
  );
};

/*
|--------------------------------------------------------------------------
| Handle Razorpay Webhook
|--------------------------------------------------------------------------
*/

const handleWebhook = async ({
  rawBody,
  signature,
  event,
  payload,
} = {}) => {
  const valid =
    verifyWebhookSignature(
      rawBody,
      signature
    );

  if (!valid) {
    throw new Error(
      "Invalid Razorpay webhook signature."
    );
  }

  const paymentEntity =
    payload?.payment?.entity ||
    payload?.paymentEntity;

  const orderId =
    paymentEntity?.order_id;

  const paymentId =
    paymentEntity?.id;

  if (!paymentId) {
    return {
      received: true,
      processed: false,
      message:
        "Webhook received without a payment ID.",
    };
  }

  const payment =
    await Payment.findOne({
      razorpayPaymentId:
        paymentId,
    });

  /*
  |--------------------------------------------------------------------------
  | Webhook can arrive before verifyPayment
  |--------------------------------------------------------------------------
  */

  if (!payment) {
    return {
      received: true,
      processed: false,
      message:
        "Payment record not found.",
    };
  }

  switch (event) {
    case "payment.captured":
    case "order.paid":
      payment.status =
        "successful";

      payment.razorpayPaymentId =
        paymentId;

      if (orderId) {
        payment.razorpayOrderId =
          orderId;
      }

      payment.paidAt =
        new Date();

      await payment.save();

      break;

    case "payment.failed":
      payment.status =
        "failed";

      payment.failureReason =
        paymentEntity?.error_description ||
        "Razorpay payment failed.";

      await payment.save();

      break;

    case "refund.created":
    case "refund.processed":
      if (
        paymentEntity?.refund_id
      ) {
        if (
          !Array.isArray(
            payment.refunds
          )
        ) {
          payment.refunds = [];
        }

        const alreadyExists =
          payment.refunds.some(
            (refund) =>
              refund.refundId ===
              paymentEntity.refund_id
          );

        if (!alreadyExists) {
          payment.refunds.push({
            refundId:
              paymentEntity.refund_id,
            amount:
              Number(
                paymentEntity.amount ||
                  0
              ) / 100,
            status:
              paymentEntity.status ||
              "processed",
            createdAt:
              new Date(),
          });
        }
      }

      await payment.save();

      break;

    default:
      return {
        received: true,
        processed: false,
        event,
      };
  }

  /*
  |--------------------------------------------------------------------------
  | Synchronize order payment state
  |--------------------------------------------------------------------------
  */

  const order =
    await Order.findById(
      payment.order
    );

  if (order) {
    if (!order.payment) {
      order.payment = {};
    }

    order.payment.paymentId =
      payment._id;

    order.payment.provider =
      payment.provider;

    order.payment.status =
      payment.status;

    order.payment.razorpayOrderId =
      payment.razorpayOrderId;

    order.payment.razorpayPaymentId =
      payment.razorpayPaymentId;

    if (
      payment.status ===
      "successful"
    ) {
      order.payment.paidAt =
        payment.paidAt ||
        new Date();
    }

    await order.save();
  }

  return {
    received: true,
    processed: true,
    event,
    paymentId,
  };
};

/*
|--------------------------------------------------------------------------
| Get Payment By Order
|--------------------------------------------------------------------------
*/

const getPaymentByOrder = async ({
  userId,
  orderId,
} = {}) => {
  const order =
    await getUserOrder({
      userId,
      orderId,
    });

  const payment =
    await Payment.findOne({
      order:
        order._id,
      user:
        userId,
    });

  return payment;
};

/*
|--------------------------------------------------------------------------
| Get User Payments
|--------------------------------------------------------------------------
*/

const getUserPayments = async ({
  userId,
  page = 1,
  limit = 20,
} = {}) => {
  validateObjectId(
    userId,
    "user ID"
  );

  const currentPage =
    Math.max(
      1,
      Number(page) || 1
    );

  const pageSize =
    Math.min(
      100,
      Math.max(
        1,
        Number(limit) || 20
      )
    );

  const filter = {
    user: userId,
  };

  const skip =
    (currentPage - 1) *
    pageSize;

  const [
    payments,
    total,
  ] = await Promise.all([
    Payment.find(filter)
      .sort({
        createdAt: -1,
      })
      .skip(skip)
      .limit(pageSize),

    Payment.countDocuments(
      filter
    ),
  ]);

  return {
    payments,
    pagination: {
      page:
        currentPage,
      limit:
        pageSize,
      total,
      totalPages:
        Math.ceil(
          total / pageSize
        ),
      hasNextPage:
        currentPage *
          pageSize <
        total,
    },
  };
};

module.exports = {
  validateObjectId,
  createPaymentOrder,
  verifySignature,
  verifyPayment,
  createCODPayment,
  completeCODPayment,
  refundPayment,
  verifyWebhookSignature,
  handleWebhook,
  getPaymentByOrder,
  getUserPayments,
};