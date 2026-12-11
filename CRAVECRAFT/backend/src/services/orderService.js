const mongoose = require("mongoose");

const Cart = require("../models/Cart");
const Food = require("../models/Food");
const Order = require("../models/Order");
const Restaurant = require("../models/Restaurant");
const Address = require("../models/Address");

const {
  recalculatePricing,
} = require("./cartService");

const {
  calculateOrderTotal,
} = require("../utils/calculateOrderTotal");

const {
  calculateDeliveryFee,
} = require("../utils/calculateDeliveryFee");

const {
  CRAVECRAFT_PLATFORM_FEE,
} = require("../utils/platformFee");

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

const validateObjectId = (
  id,
  fieldName = "ID"
) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error(
      `Invalid ${fieldName}.`
    );
  }

  return id;
};

const roundMoney = (value) =>
  Number(
    (Number(value) || 0).toFixed(2)
  );

const normalizeQuantity = (
  quantity
) => {
  const value = Number(quantity);

  if (
    !Number.isInteger(value) ||
    value < 1 ||
    value > 50
  ) {
    throw new Error(
      "Quantity must be between 1 and 50."
    );
  }

  return value;
};

const getFoodPricing = (food) => {
  const pricing =
    food.pricing || {};

  const originalPrice = Number(
    pricing.originalPrice ??
      pricing.basePrice ??
      pricing.finalPrice ??
      0
  );

  const unitPrice = Number(
    pricing.finalPrice ??
      pricing.basePrice ??
      originalPrice
  );

  if (
    !Number.isFinite(unitPrice) ||
    unitPrice < 0
  ) {
    throw new Error(
      `Invalid price for ${food.name}.`
    );
  }

  return {
    originalPrice,
    unitPrice,
    discountAmount: Math.max(
      0,
      originalPrice - unitPrice
    ),
  };
};

const getSafeOrder = (order) => {
  if (!order) {
    return null;
  }

  if (
    typeof order.toSafeObject ===
    "function"
  ) {
    return order.toSafeObject();
  }

  return order.toObject
    ? order.toObject()
    : order;
};

/*
|--------------------------------------------------------------------------
| Delivery Address Snapshot
|--------------------------------------------------------------------------
*/

const createAddressSnapshot = (
  address
) => {
  if (!address) {
    throw new Error(
      "Delivery address is required."
    );
  }

  return {
    addressType:
      address.addressType,
    label: address.label,
    recipientName:
      address.recipientName,
    recipientPhone:
      address.recipientPhone,
    houseBuilding:
      address.houseBuilding,
    street:
      address.street,
    area:
      address.area,
    landmark:
      address.landmark,
    city:
      address.city,
    state:
      address.state,
    pincode:
      address.pincode,
    country:
      address.country,
    location:
      address.location,
    deliveryInstructions:
      address.deliveryInstructions,
  };
};

/*
|--------------------------------------------------------------------------
| Validate Cart
|--------------------------------------------------------------------------
*/

const validateCartForOrder = async (
  cart
) => {
  if (!cart) {
    throw new Error(
      "Cart not found."
    );
  }

  if (
    !cart.items ||
    cart.items.length === 0
  ) {
    throw new Error(
      "Your cart is empty."
    );
  }

  let restaurantId = null;

  for (const item of cart.items) {
    const food =
      await Food.findById(
        item.food
      );

    if (!food) {
      throw new Error(
        `Food item "${item.name}" is no longer available.`
      );
    }

    if (
      food.active === false ||
      (
        food.availability &&
        food.availability
          .isAvailable === false
      )
    ) {
      throw new Error(
        `${food.name} is currently unavailable.`
      );
    }

    if (!restaurantId) {
      restaurantId =
        food.restaurant;
    } else if (
      restaurantId.toString() !==
      food.restaurant.toString()
    ) {
      throw new Error(
        "Cart contains items from multiple restaurants."
      );
    }
  }

  const restaurant =
    await Restaurant.findById(
      restaurantId
    );

  if (!restaurant) {
    throw new Error(
      "Restaurant not found."
    );
  }

  if (
    restaurant.isActive === false ||
    restaurant.isApproved === false
  ) {
    throw new Error(
      "Restaurant is currently unavailable."
    );
  }

  if (
    restaurant.isOpen === false ||
    restaurant.isAcceptingOrders ===
      false
  ) {
    throw new Error(
      "Restaurant is not accepting orders."
    );
  }

  return restaurant;
};

/*
|--------------------------------------------------------------------------
| Build Order Items
|--------------------------------------------------------------------------
*/

const buildOrderItems = async (
  cart
) => {
  const items = [];

  for (const cartItem of cart.items) {
    const food =
      await Food.findById(
        cartItem.food
      );

    if (!food) {
      throw new Error(
        `Food item "${cartItem.name}" is unavailable.`
      );
    }

    if (
      food.active === false ||
      (
        food.availability &&
        food.availability
          .isAvailable === false
      )
    ) {
      throw new Error(
        `${food.name} is currently unavailable.`
      );
    }

    const quantity =
      normalizeQuantity(
        cartItem.quantity
      );

    const pricing =
      getFoodPricing(food);

    const itemSubtotal =
      roundMoney(
        pricing.unitPrice *
          quantity
      );

    const itemDiscount =
      roundMoney(
        pricing.discountAmount *
          quantity
      );

    items.push({
      food: food._id,
      name: food.name,
      description:
        food.description,
      image:
        Array.isArray(
          food.images
        )
          ? food.images[0]
          : undefined,

      quantity,

      unitPrice:
        pricing.unitPrice,

      originalPrice:
        pricing.originalPrice,

      discountAmount:
        pricing.discountAmount,

      itemDiscount,

      subtotal:
        itemSubtotal,

      totalPrice:
        itemSubtotal,

      customization:
        cartItem.customization,

      instructions:
        cartItem.instructions,
    });
  }

  return items;
};

/*
|--------------------------------------------------------------------------
| Create Order From Cart
|--------------------------------------------------------------------------
*/

const createOrderFromCart = async ({
  userId,
  deliveryAddressId,
  orderType = "delivery",
  paymentMethod = "cod",
  tip = 0,
  notes,
} = {}) => {
  validateObjectId(
    userId,
    "user ID"
  );

  validateObjectId(
    deliveryAddressId,
    "delivery address ID"
  );

  /*
  |--------------------------------------------------------------------------
  | Validate delivery address ownership
  |--------------------------------------------------------------------------
  */

  const address =
    await Address.findOne({
      _id: deliveryAddressId,
      user: userId,
      active: true,
    });

  if (!address) {
    throw new Error(
      "Delivery address not found."
    );
  }

  /*
  |--------------------------------------------------------------------------
  | Load cart
  |--------------------------------------------------------------------------
  */

  let cart =
    await Cart.findOne({
      user: userId,
      isActive: true,
    });

  if (!cart) {
    throw new Error(
      "Cart not found."
    );
  }

  /*
  |--------------------------------------------------------------------------
  | Refresh prices and availability
  |--------------------------------------------------------------------------
  */

  cart.deliveryAddress =
    address._id;

  await cart.save();

  cart =
    await recalculatePricing(
      userId
    );

  const restaurant =
    await validateCartForOrder(
      cart
    );

  /*
  |--------------------------------------------------------------------------
  | Build authoritative order items
  |--------------------------------------------------------------------------
  */

  const items =
    await buildOrderItems(
      cart
    );

  /*
  |--------------------------------------------------------------------------
  | Delivery fee
  |--------------------------------------------------------------------------
  */

  const subtotal =
    roundMoney(
      items.reduce(
        (total, item) =>
          total +
          item.totalPrice,
        0
      )
    );

  const deliveryResult =
    calculateDeliveryFee({
      subtotal,
    });

  /*
  |--------------------------------------------------------------------------
  | Order pricing
  |--------------------------------------------------------------------------
  */

  const pricing =
    calculateOrderTotal({
      items,
      couponDiscount:
        cart.couponDiscount || 0,
      offerDiscount:
        cart.offerDiscount || 0,
      deliveryFee:
        deliveryResult.fee,
      tax: cart.tax || 0,
      tip,
      platformFee:
        CRAVECRAFT_PLATFORM_FEE,
    });

  /*
  |--------------------------------------------------------------------------
  | Create order
  |--------------------------------------------------------------------------
  */

  const order =
    await Order.create({
      user: userId,
      restaurant:
        restaurant._id,

      items,

      deliveryAddress:
        createAddressSnapshot(
          address
        ),

      orderType,

      pricing: {
        subtotal:
          pricing.subtotal,

        itemDiscount:
          pricing.itemDiscount,

        couponDiscount:
          pricing.couponDiscount,

        offerDiscount:
          pricing.offerDiscount,

        deliveryFee:
          pricing.deliveryFee,

        platformFee:
          pricing.platformFee,

        tax:
          pricing.tax,

        tip:
          pricing.tip,

        totalDiscount:
          pricing.totalDiscount,

        grandTotal:
          pricing.grandTotal,
      },

      coupon:
        cart.coupon || undefined,

      payment: {
        method:
          paymentMethod,
        status:
          paymentMethod === "cod"
            ? "pending"
            : "pending",
      },

      status: "pending",

      notes,
    });

  /*
  |--------------------------------------------------------------------------
  | Clear cart after successful order creation
  |--------------------------------------------------------------------------
  */

  cart.clear();

  await cart.save();

  return order;
};

/*
|--------------------------------------------------------------------------
| Get User Order
|--------------------------------------------------------------------------
*/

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
    })
      .populate(
        "restaurant",
        "name slug images phone rating"
      )
      .populate(
        "deliveryPartner",
        "name phone profileImage location"
      );

  if (!order) {
    throw new Error(
      "Order not found."
    );
  }

  return order;
};

/*
|--------------------------------------------------------------------------
| Get Order By Number
|--------------------------------------------------------------------------
*/

const getOrderByNumber = async ({
  userId,
  orderNumber,
} = {}) => {
  validateObjectId(
    userId,
    "user ID"
  );

  if (!orderNumber) {
    throw new Error(
      "Order number is required."
    );
  }

  const order =
    await Order.findOne({
      user: userId,
      orderNumber:
        String(orderNumber)
          .trim(),
    })
      .populate(
        "restaurant",
        "name slug images phone rating"
      )
      .populate(
        "deliveryPartner",
        "name phone profileImage location"
      );

  if (!order) {
    throw new Error(
      "Order not found."
    );
  }

  return order;
};

/*
|--------------------------------------------------------------------------
| Cancel Order
|--------------------------------------------------------------------------
*/

const cancelOrder = async ({
  userId,
  orderId,
  reason,
} = {}) => {
  const order =
    await getUserOrder({
      userId,
      orderId,
    });

  if (
    typeof order.cancel !==
    "function"
  ) {
    throw new Error(
      "Order cancellation is not configured."
    );
  }

  await order.cancel({
    reason:
      reason ||
      "Cancelled by customer",
    cancelledBy: userId,
  });

  await order.save();

  return order;
};

/*
|--------------------------------------------------------------------------
| Update Order Status
|--------------------------------------------------------------------------
*/

const updateOrderStatus = async ({
  orderId,
  status,
  userId,
  note,
} = {}) => {
  validateObjectId(
    orderId,
    "order ID"
  );

  const order =
    await Order.findById(
      orderId
    );

  if (!order) {
    throw new Error(
      "Order not found."
    );
  }

  if (!status) {
    throw new Error(
      "Order status is required."
    );
  }

  /*
  |--------------------------------------------------------------------------
  | Use model status-history method when available
  |--------------------------------------------------------------------------
  */

  if (
    typeof order.addStatusHistory ===
    "function"
  ) {
    order.addStatusHistory(
      status,
      userId,
      note
    );
  }

  order.status =
    status;

  await order.save();

  return order;
};

/*
|--------------------------------------------------------------------------
| Assign Delivery Partner
|--------------------------------------------------------------------------
*/

const assignDeliveryPartner = async ({
  orderId,
  deliveryPartnerId,
} = {}) => {
  validateObjectId(
    orderId,
    "order ID"
  );

  validateObjectId(
    deliveryPartnerId,
    "delivery partner ID"
  );

  const DeliveryPartner =
    require("../models/DeliveryPartner");

  const partner =
    await DeliveryPartner.findById(
      deliveryPartnerId
    );

  if (!partner) {
    throw new Error(
      "Delivery partner not found."
    );
  }

  if (
    typeof partner.canReceiveOrders ===
    "function" &&
    !partner.canReceiveOrders()
  ) {
    throw new Error(
      "Delivery partner is not available for orders."
    );
  }

  const order =
    await Order.findById(
      orderId
    );

  if (!order) {
    throw new Error(
      "Order not found."
    );
  }

  if (order.deliveryPartner) {
    throw new Error(
      "A delivery partner is already assigned to this order."
    );
  }

  order.deliveryPartner =
    partner._id;

  if (
    typeof order.addStatusHistory ===
    "function"
  ) {
    order.addStatusHistory(
      "assigned",
      null,
      "Delivery partner assigned."
    );
  }

  order.status =
    "assigned";

  await order.save();

  if (
    typeof partner.assignOrder ===
    "function"
  ) {
    partner.assignOrder(
      order._id
    );
  } else {
    partner.currentOrder =
      order._id;
  }

  partner.available = false;

  await partner.save();

  return order;
};

/*
|--------------------------------------------------------------------------
| Get Order Status
|--------------------------------------------------------------------------
*/

const getOrderStatus = async ({
  userId,
  orderId,
} = {}) => {
  const order =
    await getUserOrder({
      userId,
      orderId,
    });

  return {
    orderId:
      order._id,
    orderNumber:
      order.orderNumber,
    status:
      order.status,
    statusHistory:
      order.statusHistory || [],
  };
};

/*
|--------------------------------------------------------------------------
| Get Order History
|--------------------------------------------------------------------------
*/

const getOrderHistory = async ({
  userId,
  page = 1,
  limit = 20,
} = {}) => {
  validateObjectId(
    userId,
    "user ID"
  );

  const currentPage = Math.max(
    1,
    Number(page) || 1
  );

  const pageSize = Math.min(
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
    orders,
    total,
  ] = await Promise.all([
    Order.find(filter)
      .populate(
        "restaurant",
        "name slug images rating"
      )
      .sort({
        createdAt: -1,
      })
      .skip(skip)
      .limit(pageSize),

    Order.countDocuments(filter),
  ]);

  return {
    orders,
    pagination: {
      page: currentPage,
      limit: pageSize,
      total,
      totalPages: Math.ceil(
        total / pageSize
      ),
      hasNextPage:
        currentPage * pageSize <
        total,
    },
  };
};

/*
|--------------------------------------------------------------------------
| Reorder
|--------------------------------------------------------------------------
*/

const reorder = async ({
  userId,
  orderId,
} = {}) => {
  const order =
    await getUserOrder({
      userId,
      orderId,
    });

  const cart =
    await Cart.findOne({
      user: userId,
      isActive: true,
    }) ||
    await Cart.create({
      user: userId,
      items: [],
      isActive: true,
      platformFee:
        CRAVECRAFT_PLATFORM_FEE,
    });

  if (order.restaurant) {
    if (
      cart.restaurant &&
      cart.restaurant.toString() !==
        order.restaurant._id.toString()
    ) {
      cart.clear();
    }

    cart.restaurant =
      order.restaurant._id;
  }

  cart.items = [];

  for (const orderItem of order.items) {
    const food =
      await Food.findById(
        orderItem.food
      );

    if (!food) {
      continue;
    }

    if (
      food.active === false ||
      (
        food.availability &&
        food.availability
          .isAvailable === false
      )
    ) {
      continue;
    }

    const quantity =
      normalizeQuantity(
        orderItem.quantity
      );

    const pricing =
      getFoodPricing(food);

    cart.items.push({
      food: food._id,
      name: food.name,
      quantity,
      unitPrice:
        pricing.unitPrice,
      originalPrice:
        pricing.originalPrice,
      discountAmount:
        pricing.discountAmount,
      totalPrice:
        roundMoney(
          pricing.unitPrice *
            quantity
        ),
      customization:
        orderItem.customization,
    });
  }

  if (cart.items.length === 0) {
    throw new Error(
      "None of the previous order items are currently available."
    );
  }

  cart.coupon = undefined;
  cart.couponDiscount = 0;
  cart.offerDiscount = 0;

  await cart.save();

  return recalculatePricing(
    userId
  );
};

module.exports = {
  validateObjectId,
  getSafeOrder,
  createAddressSnapshot,
  validateCartForOrder,
  buildOrderItems,
  createOrderFromCart,
  getUserOrder,
  getOrderByNumber,
  cancelOrder,
  updateOrderStatus,
  assignDeliveryPartner,
  getOrderStatus,
  getOrderHistory,
  reorder,
};