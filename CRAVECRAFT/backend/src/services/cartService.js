const mongoose = require("mongoose");

const Cart = require("../models/Cart");
const Food = require("../models/Food");
const Restaurant = require("../models/Restaurant");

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

const normalizeQuantity = (quantity) => {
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

const getFoodPrice = (food) => {
  const pricing = food.pricing || {};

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
      "Invalid food price."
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

const sanitizeCart = (cart) => {
  if (!cart) {
    return null;
  }

  if (
    typeof cart.toSafeObject ===
    "function"
  ) {
    return cart.toSafeObject();
  }

  return cart.toObject
    ? cart.toObject()
    : cart;
};

/*
|--------------------------------------------------------------------------
| Get Or Create Cart
|--------------------------------------------------------------------------
*/

const getOrCreateCart = async (
  userId
) => {
  validateObjectId(
    userId,
    "user ID"
  );

  let cart = await Cart.findOne({
    user: userId,
    isActive: true,
  });

  if (!cart) {
    cart = await Cart.create({
      user: userId,
      items: [],
      platformFee:
        CRAVECRAFT_PLATFORM_FEE,
      isActive: true,
    });
  }

  return cart;
};

/*
|--------------------------------------------------------------------------
| Get Cart
|--------------------------------------------------------------------------
*/

const getCart = async (
  userId
) => {
  const cart =
    await getOrCreateCart(
      userId
    );

  return cart.populate([
    {
      path: "items.food",
      select:
        "name slug images pricing availability restaurant",
    },
    {
      path: "restaurant",
      select:
        "name slug images rating isActive isApproved isOpen isAcceptingOrders",
    },
    {
      path: "deliveryAddress",
    },
  ]);
};

/*
|--------------------------------------------------------------------------
| Add Item
|--------------------------------------------------------------------------
*/

const addItem = async ({
  userId,
  foodId,
  quantity = 1,
  customization = {},
} = {}) => {
  validateObjectId(
    userId,
    "user ID"
  );

  validateObjectId(
    foodId,
    "food ID"
  );

  const normalizedQuantity =
    normalizeQuantity(quantity);

  const food =
    await Food.findById(foodId);

  if (!food) {
    throw new Error(
      "Food item not found."
    );
  }

  if (
    typeof food.isOrderable ===
    "function"
      ? !food.isOrderable()
      : food.active === false
  ) {
    throw new Error(
      "This food item is currently unavailable."
    );
  }

  const restaurant =
    await Restaurant.findById(
      food.restaurant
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
      "This restaurant is currently unavailable."
    );
  }

  const cart =
    await getOrCreateCart(
      userId
    );

  /*
  |--------------------------------------------------------------------------
  | CraveCraft supports one restaurant per cart
  |--------------------------------------------------------------------------
  */

  if (
    cart.restaurant &&
    cart.restaurant.toString() !==
      restaurant._id.toString()
  ) {
    throw new Error(
      "Your cart contains items from another restaurant. Clear the cart before adding items from this restaurant."
    );
  }

  const {
    originalPrice,
    unitPrice,
    discountAmount,
  } = getFoodPrice(food);

  const existingItemIndex =
    cart.items.findIndex(
      (item) =>
        item.food &&
        item.food.toString() ===
          food._id.toString()
    );

  if (existingItemIndex >= 0) {
    const item =
      cart.items[existingItemIndex];

    item.quantity =
      normalizeQuantity(
        item.quantity +
          normalizedQuantity
      );

    item.unitPrice =
      unitPrice;

    item.originalPrice =
      originalPrice;

    item.discountAmount =
      discountAmount;

    item.totalPrice =
      Number(
        (
          unitPrice *
          item.quantity
        ).toFixed(2)
      );
  } else {
    cart.items.push({
      food: food._id,
      name: food.name,
      quantity:
        normalizedQuantity,
      unitPrice,
      originalPrice,
      discountAmount,
      totalPrice:
        Number(
          (
            unitPrice *
            normalizedQuantity
          ).toFixed(2)
        ),
      customization,
    });
  }

  cart.restaurant =
    restaurant._id;

  /*
  |--------------------------------------------------------------------------
  | Cart changes invalidate stale coupon/pricing values
  |--------------------------------------------------------------------------
  */

  cart.coupon = undefined;
  cart.couponDiscount = 0;
  cart.offerDiscount = 0;
  cart.deliveryFee = 0;
  cart.tax = 0;
  cart.platformFee =
    CRAVECRAFT_PLATFORM_FEE;
  cart.totalDiscount = 0;
  cart.grandTotal = 0;

  await cart.save();

  return getCart(userId);
};

/*
|--------------------------------------------------------------------------
| Update Item
|--------------------------------------------------------------------------
*/

const updateItem = async ({
  userId,
  foodId,
  quantity,
  customization,
} = {}) => {
  validateObjectId(
    userId,
    "user ID"
  );

  validateObjectId(
    foodId,
    "food ID"
  );

  const normalizedQuantity =
    normalizeQuantity(quantity);

  const cart =
    await getOrCreateCart(
      userId
    );

  const item =
    cart.items.find(
      (entry) =>
        entry.food &&
        entry.food.toString() ===
          foodId.toString()
    );

  if (!item) {
    throw new Error(
      "Food item is not in your cart."
    );
  }

  const food =
    await Food.findById(foodId);

  if (!food) {
    throw new Error(
      "Food item not found."
    );
  }

  if (
    food.active === false ||
    (
      food.availability &&
      food.availability.isAvailable ===
        false
    )
  ) {
    throw new Error(
      "This food item is currently unavailable."
    );
  }

  const {
    originalPrice,
    unitPrice,
    discountAmount,
  } = getFoodPrice(food);

  item.quantity =
    normalizedQuantity;

  item.name =
    food.name;

  item.unitPrice =
    unitPrice;

  item.originalPrice =
    originalPrice;

  item.discountAmount =
    discountAmount;

  item.totalPrice =
    Number(
      (
        unitPrice *
        normalizedQuantity
      ).toFixed(2)
    );

  if (
    customization !==
      undefined
  ) {
    item.customization =
      customization;
  }

  cart.coupon = undefined;
  cart.couponDiscount = 0;
  cart.offerDiscount = 0;

  await cart.save();

  return getCart(userId);
};

/*
|--------------------------------------------------------------------------
| Remove Item
|--------------------------------------------------------------------------
*/

const removeItem = async ({
  userId,
  foodId,
} = {}) => {
  validateObjectId(
    userId,
    "user ID"
  );

  validateObjectId(
    foodId,
    "food ID"
  );

  const cart =
    await getOrCreateCart(
      userId
    );

  const originalLength =
    cart.items.length;

  cart.items =
    cart.items.filter(
      (item) =>
        !item.food ||
        item.food.toString() !==
          foodId.toString()
    );

  if (
    cart.items.length ===
    originalLength
  ) {
    throw new Error(
      "Food item is not in your cart."
    );
  }

  if (cart.items.length === 0) {
    cart.clear();

    await cart.save();

    return cart;
  }

  cart.coupon = undefined;
  cart.couponDiscount = 0;
  cart.offerDiscount = 0;

  await cart.save();

  return getCart(userId);
};

/*
|--------------------------------------------------------------------------
| Clear Cart
|--------------------------------------------------------------------------
*/

const clearCart = async (
  userId
) => {
  const cart =
    await getOrCreateCart(
      userId
    );

  cart.clear();

  cart.platformFee =
    CRAVECRAFT_PLATFORM_FEE;

  await cart.save();

  return cart;
};

/*
|--------------------------------------------------------------------------
| Set Delivery Address
|--------------------------------------------------------------------------
*/

const setDeliveryAddress = async ({
  userId,
  addressId,
} = {}) => {
  validateObjectId(
    userId,
    "user ID"
  );

  validateObjectId(
    addressId,
    "address ID"
  );

  const Address =
    require("../models/Address");

  const address =
    await Address.findOne({
      _id: addressId,
      user: userId,
      active: true,
    });

  if (!address) {
    throw new Error(
      "Delivery address not found."
    );
  }

  const cart =
    await getOrCreateCart(
      userId
    );

  cart.deliveryAddress =
    address._id;

  await cart.save();

  return getCart(userId);
};

/*
|--------------------------------------------------------------------------
| Set Tip
|--------------------------------------------------------------------------
*/

const setTip = async ({
  userId,
  tip = 0,
} = {}) => {
  validateObjectId(
    userId,
    "user ID"
  );

  const normalizedTip =
    Number(tip);

  if (
    !Number.isFinite(
      normalizedTip
    ) ||
    normalizedTip < 0 ||
    normalizedTip > 1000
  ) {
    throw new Error(
      "Tip must be between ₹0 and ₹1000."
    );
  }

  const cart =
    await getOrCreateCart(
      userId
    );

  cart.tip =
    Number(
      normalizedTip.toFixed(2)
    );

  await cart.save();

  return getCart(userId);
};

/*
|--------------------------------------------------------------------------
| Recalculate Pricing
|--------------------------------------------------------------------------
*/

const recalculatePricing = async (
  userId
) => {
  const cart =
    await getOrCreateCart(
      userId
    );

  if (cart.items.length === 0) {
    cart.clear();
    cart.platformFee =
      CRAVECRAFT_PLATFORM_FEE;

    await cart.save();

    return cart;
  }

  /*
  |--------------------------------------------------------------------------
  | Refresh every item from the database
  |--------------------------------------------------------------------------
  */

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

    const pricing =
      getFoodPrice(food);

    item.name =
      food.name;

    item.unitPrice =
      pricing.unitPrice;

    item.originalPrice =
      pricing.originalPrice;

    item.discountAmount =
      pricing.discountAmount;

    item.totalPrice =
      Number(
        (
          pricing.unitPrice *
          item.quantity
        ).toFixed(2)
      );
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

  const subtotal =
    cart.items.reduce(
      (total, item) =>
        total +
        Number(
          item.totalPrice || 0
        ),
      0
    );

  const deliveryResult =
    calculateDeliveryFee({
      subtotal,
    });

  const pricing =
    calculateOrderTotal({
      items: cart.items,
      couponDiscount:
        cart.couponDiscount || 0,
      offerDiscount:
        cart.offerDiscount || 0,
      deliveryFee:
        deliveryResult.fee,
      tax: cart.tax || 0,
      tip: cart.tip || 0,
      platformFee:
        CRAVECRAFT_PLATFORM_FEE,
    });

  cart.restaurant =
    restaurant._id;

  cart.itemDiscount =
    pricing.itemDiscount;

  cart.subtotal =
    pricing.subtotal;

  cart.deliveryFee =
    pricing.deliveryFee;

  cart.platformFee =
    pricing.platformFee;

  cart.tax =
    pricing.tax;

  cart.totalDiscount =
    pricing.totalDiscount;

  cart.grandTotal =
    pricing.grandTotal;

  cart.lastCalculatedAt =
    new Date();

  await cart.save();

  return cart;
};

module.exports = {
  getOrCreateCart,
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart,
  setDeliveryAddress,
  setTip,
  recalculatePricing,
  sanitizeCart,
};