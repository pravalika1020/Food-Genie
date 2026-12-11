const mongoose = require("mongoose");

const Cart = require("../models/Cart");
const Food = require("../models/Food");
const Restaurant = require("../models/Restaurant");
const Coupon = require("../models/Coupon");

const sendResponse = (res, statusCode, success, message, data = null) => {
  const response = {
    success,
    message,
  };

  if (data !== null) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
};

const getUserId = (req) => {
  return req.user?._id || req.user?.id || req.user?.userId || null;
};

const isValidObjectId = (value) => {
  return mongoose.Types.ObjectId.isValid(value);
};

const toNumber = (value, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};

const roundMoney = (value) => {
  return Math.round((toNumber(value) + Number.EPSILON) * 100) / 100;
};

const parseQuantity = (value) => {
  const quantity = Number.parseInt(value, 10);

  if (!Number.isInteger(quantity)) {
    return null;
  }

  return quantity;
};

const getCartSafeObject = (cart) => {
  if (!cart) {
    return null;
  }

  if (typeof cart.toSafeObject === "function") {
    return cart.toSafeObject();
  }

  if (typeof cart.toObject === "function") {
    return cart.toObject();
  }

  return cart;
};

const getFoodPrice = (food) => {
  if (!food?.pricing) {
    return 0;
  }

  return roundMoney(
    food.pricing.sellingPrice ??
      food.pricing.originalPrice ??
      0
  );
};

const getFoodOriginalPrice = (food) => {
  if (!food?.pricing) {
    return 0;
  }

  return roundMoney(
    food.pricing.originalPrice ??
      food.pricing.sellingPrice ??
      0
  );
};

const getFoodDiscount = (food) => {
  const originalPrice = getFoodOriginalPrice(food);
  const sellingPrice = getFoodPrice(food);

  return roundMoney(
    Math.max(originalPrice - sellingPrice, 0)
  );
};

const normalizeCustomization = (customization) => {
  if (!customization) {
    return undefined;
  }

  if (!Array.isArray(customization)) {
    return undefined;
  }

  return customization.map((item) => ({
    name: String(item?.name || "").trim(),
    value: String(item?.value || "").trim(),
    price: roundMoney(item?.price || 0),
  }));
};

const customizationPrice = (customization) => {
  if (!Array.isArray(customization)) {
    return 0;
  }

  return roundMoney(
    customization.reduce(
      (total, item) => total + toNumber(item?.price),
      0
    )
  );
};

const findCart = async (userId) => {
  return Cart.findOne({
    user: userId,
    isActive: true,
  });
};

const findFood = async (foodId) => {
  if (!isValidObjectId(foodId)) {
    return null;
  }

  return Food.findOne({
    _id: foodId,
    isActive: true,
  });
};

const findRestaurant = async (restaurantId) => {
  if (!isValidObjectId(restaurantId)) {
    return null;
  }

  return Restaurant.findOne({
    _id: restaurantId,
    isActive: true,
  });
};

const validateRestaurantForCart = (restaurant) => {
  if (!restaurant) {
    return "Restaurant not found or inactive.";
  }

  if (typeof restaurant.canAcceptOrders === "function") {
    if (!restaurant.canAcceptOrders()) {
      return "This restaurant is currently not accepting orders.";
    }
  } else if (
    restaurant.isActive === false ||
    restaurant.isAcceptingOrders === false
  ) {
    return "This restaurant is currently not accepting orders.";
  }

  return null;
};

const validateFoodForCart = (food) => {
  if (!food) {
    return "Food item not found.";
  }

  if (typeof food.isOrderable === "function") {
    if (!food.isOrderable()) {
      return `"${food.name}" is currently unavailable.`;
    }
  } else if (
    food.isActive === false ||
    food.isAvailable === false
  ) {
    return `"${food.name}" is currently unavailable.`;
  }

  return null;
};

const ensureCartRestaurant = async (cart, restaurant) => {
  if (!cart.restaurant) {
    cart.restaurant = restaurant._id;
    return null;
  }

  if (
    String(cart.restaurant) !== String(restaurant._id)
  ) {
    return "You can only add items from one restaurant at a time.";
  }

  return null;
};

const recalculateCart = (cart) => {
  if (!cart || cart.items.length === 0) {
    cart.subtotal = 0;
    cart.itemDiscount = 0;
    cart.couponDiscount = 0;
    cart.deliveryFee = 0;
    cart.platformFee = toNumber(
      process.env.CRAVECRAFT_PLATFORM_FEE,
      10
    );
    cart.tax = 0;
    cart.tip = 0;
    cart.totalDiscount = 0;
    cart.grandTotal = 0;
    cart.lastCalculatedAt = new Date();

    return cart;
  }

  let subtotal = 0;
  let itemDiscount = 0;

  for (const item of cart.items) {
    const quantity = Math.max(
      Number.parseInt(item.quantity, 10) || 1,
      1
    );

    const unitPrice = roundMoney(item.unitPrice);
    const originalPrice = roundMoney(
      item.originalPrice || unitPrice
    );

    const itemSubtotal = roundMoney(
      unitPrice * quantity
    );

    const itemDiscountAmount = roundMoney(
      Math.max(originalPrice - unitPrice, 0) * quantity
    );

    item.quantity = quantity;
    item.unitPrice = unitPrice;
    item.originalPrice = originalPrice;
    item.discountAmount = roundMoney(
      Math.max(originalPrice - unitPrice, 0)
    );
    item.totalPrice = itemSubtotal;

    subtotal += itemSubtotal;
    itemDiscount += itemDiscountAmount;
  }

  cart.subtotal = roundMoney(subtotal);
  cart.itemDiscount = roundMoney(itemDiscount);

  /*
   * Coupon discounts are recalculated separately by
   * applyCoupon/removeCoupon. We preserve the current
   * validated coupon discount here.
   */
  cart.couponDiscount = roundMoney(
    Math.max(toNumber(cart.couponDiscount), 0)
  );

  const freeDeliveryThreshold = toNumber(
    process.env.FREE_DELIVERY_THRESHOLD,
    99
  );

  const defaultDeliveryFee = toNumber(
    process.env.DEFAULT_DELIVERY_FEE,
    30
  );

  cart.deliveryFee =
    cart.subtotal >= freeDeliveryThreshold
      ? 0
      : roundMoney(defaultDeliveryFee);

  cart.platformFee = roundMoney(
    toNumber(
      process.env.CRAVECRAFT_PLATFORM_FEE,
      10
    )
  );

  cart.tax = roundMoney(toNumber(cart.tax));
  cart.tip = roundMoney(toNumber(cart.tip));

  cart.totalDiscount = roundMoney(
    cart.itemDiscount + cart.couponDiscount
  );

  cart.grandTotal = roundMoney(
    Math.max(
      cart.subtotal -
        cart.couponDiscount +
        cart.deliveryFee +
        cart.platformFee +
        cart.tax +
        cart.tip,
      0
    )
  );

  cart.lastCalculatedAt = new Date();

  return cart;
};

/**
 * Get the current user's cart.
 */
const getCart = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return sendResponse(
        res,
        401,
        false,
        "Authentication required."
      );
    }

    const cart = await Cart.findOne({
      user: userId,
      isActive: true,
    }).populate(
      "restaurant",
      "name slug logo images cuisines rating address delivery isOpen isAcceptingOrders"
    );

    if (!cart) {
      return sendResponse(
        res,
        200,
        true,
        "Cart is empty.",
        {
          cart: null,
          isEmpty: true,
          itemCount: 0,
        }
      );
    }

    recalculateCart(cart);
    await cart.save();

    return sendResponse(
      res,
      200,
      true,
      "Cart fetched successfully.",
      {
        cart: getCartSafeObject(cart),
        isEmpty: cart.items.length === 0,
        itemCount: cart.getItemCount
          ? cart.getItemCount()
          : cart.items.reduce(
              (total, item) =>
                total + Number(item.quantity || 0),
              0
            ),
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Add a food item to the cart.
 */
const addToCart = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return sendResponse(
        res,
        401,
        false,
        "Authentication required."
      );
    }

    const foodId = req.body.foodId;
    const restaurantId = req.body.restaurantId;
    const quantity = parseQuantity(
      req.body.quantity ?? 1
    );

    if (!isValidObjectId(foodId)) {
      return sendResponse(
        res,
        400,
        false,
        "Invalid food ID."
      );
    }

    if (!isValidObjectId(restaurantId)) {
      return sendResponse(
        res,
        400,
        false,
        "Invalid restaurant ID."
      );
    }

    if (!quantity || quantity < 1 || quantity > 50) {
      return sendResponse(
        res,
        400,
        false,
        "Quantity must be between 1 and 50."
      );
    }

    const [food, restaurant] = await Promise.all([
      findFood(foodId),
      findRestaurant(restaurantId),
    ]);

    const foodError = validateFoodForCart(food);

    if (foodError) {
      return sendResponse(
        res,
        400,
        false,
        foodError
      );
    }

    const restaurantError =
      validateRestaurantForCart(restaurant);

    if (restaurantError) {
      return sendResponse(
        res,
        400,
        false,
        restaurantError
      );
    }

    if (
      food.restaurant &&
      String(food.restaurant) !== String(restaurant._id)
    ) {
      return sendResponse(
        res,
        400,
        false,
        "This food item does not belong to the selected restaurant."
      );
    }

    let cart = await Cart.findOne({
      user: userId,
      isActive: true,
    });

    if (!cart) {
      cart = new Cart({
        user: userId,
        restaurant: restaurant._id,
        items: [],
      });
    }

    /*
     * Cart is intentionally single-restaurant.
     */
    if (
      cart.restaurant &&
      String(cart.restaurant) !== String(restaurant._id) &&
      cart.items.length > 0
    ) {
      if (req.body.replaceCart === true) {
        cart.items = [];
        cart.coupon = undefined;
        cart.couponDiscount = 0;
        cart.restaurant = restaurant._id;
      } else {
        return sendResponse(
          res,
          409,
          false,
          "Your cart contains items from another restaurant. Clear the cart before adding this item.",
          {
            requiresCartReplacement: true,
            currentRestaurantId: cart.restaurant,
            requestedRestaurantId: restaurant._id,
          }
        );
      }
    }

    const restaurantErrorAfterCart =
      await ensureCartRestaurant(cart, restaurant);

    if (restaurantErrorAfterCart) {
      return sendResponse(
        res,
        409,
        false,
        restaurantErrorAfterCart
      );
    }

    const customization = normalizeCustomization(
      req.body.customization
    );

    const extraPrice = customizationPrice(
      customization
    );

    const baseSellingPrice = getFoodPrice(food);
    const baseOriginalPrice = getFoodOriginalPrice(food);

    const unitPrice = roundMoney(
      baseSellingPrice + extraPrice
    );

    const originalPrice = roundMoney(
      baseOriginalPrice + extraPrice
    );

    const unitDiscount = roundMoney(
      Math.max(originalPrice - unitPrice, 0)
    );

    /*
     * A simple customization-aware matching strategy:
     * items are considered the same only when their food ID
     * and customization selections match.
     */
    const existingItemIndex = cart.items.findIndex(
      (item) => {
        if (
          String(item.food) !== String(food._id)
        ) {
          return false;
        }

        const existingCustomization =
          Array.isArray(item.customization)
            ? item.customization
            : [];

        const incomingCustomization =
          Array.isArray(customization)
            ? customization
            : [];

        return (
          JSON.stringify(existingCustomization) ===
          JSON.stringify(incomingCustomization)
        );
      }
    );

    if (existingItemIndex >= 0) {
      const item = cart.items[existingItemIndex];
      const newQuantity =
        Number(item.quantity || 0) + quantity;

      if (newQuantity > 50) {
        return sendResponse(
          res,
          400,
          false,
          "Maximum quantity for a food item is 50."
        );
      }

      item.quantity = newQuantity;
      item.unitPrice = unitPrice;
      item.originalPrice = originalPrice;
      item.discountAmount = unitDiscount;
      item.totalPrice = roundMoney(
        unitPrice * newQuantity
      );
    } else {
      cart.items.push({
        food: food._id,
        name: food.name,
        quantity,
        unitPrice,
        originalPrice,
        discountAmount: unitDiscount,
        totalPrice: roundMoney(
          unitPrice * quantity
        ),
        customization,
      });
    }

    /*
     * Existing coupons must be revalidated whenever cart
     * contents change.
     */
    cart.coupon = undefined;
    cart.couponDiscount = 0;

    recalculateCart(cart);

    await cart.save();

    await cart.populate(
      "restaurant",
      "name slug logo images cuisines rating address delivery isOpen isAcceptingOrders"
    );

    return sendResponse(
      res,
      200,
      true,
      "Item added to cart successfully.",
      {
        cart: getCartSafeObject(cart),
      }
    );
  } catch (error) {
    if (error?.name === "ValidationError") {
      return sendResponse(
        res,
        400,
        false,
        error.message
      );
    }

    return next(error);
  }
};

/**
 * Update quantity/customization of a cart item.
 */
const updateCartItem = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { itemId } = req.params;

    if (!userId) {
      return sendResponse(
        res,
        401,
        false,
        "Authentication required."
      );
    }

    if (!isValidObjectId(itemId)) {
      return sendResponse(
        res,
        400,
        false,
        "Invalid cart item ID."
      );
    }

    const quantity = parseQuantity(req.body.quantity);

    if (!quantity || quantity < 1 || quantity > 50) {
      return sendResponse(
        res,
        400,
        false,
        "Quantity must be between 1 and 50."
      );
    }

    const cart = await Cart.findOne({
      user: userId,
      isActive: true,
    });

    if (!cart) {
      return sendResponse(
        res,
        404,
        false,
        "Cart not found."
      );
    }

    const item = cart.items.id(itemId);

    if (!item) {
      return sendResponse(
        res,
        404,
        false,
        "Cart item not found."
      );
    }

    const food = await Food.findById(item.food);

    const foodError = validateFoodForCart(food);

    if (foodError) {
      return sendResponse(
        res,
        400,
        false,
        foodError
      );
    }

    const customization =
      req.body.customization !== undefined
        ? normalizeCustomization(req.body.customization)
        : item.customization;

    const extraPrice =
      customizationPrice(customization);

    const unitPrice = roundMoney(
      getFoodPrice(food) + extraPrice
    );

    const originalPrice = roundMoney(
      getFoodOriginalPrice(food) + extraPrice
    );

    item.quantity = quantity;
    item.unitPrice = unitPrice;
    item.originalPrice = originalPrice;
    item.discountAmount = roundMoney(
      Math.max(originalPrice - unitPrice, 0)
    );
    item.totalPrice = roundMoney(
      unitPrice * quantity
    );
    item.customization = customization;

    /*
     * Coupon values depend on the cart contents, so remove the
     * current coupon when the item changes.
     */
    cart.coupon = undefined;
    cart.couponDiscount = 0;

    recalculateCart(cart);

    await cart.save();

    return sendResponse(
      res,
      200,
      true,
      "Cart item updated successfully.",
      {
        cart: getCartSafeObject(cart),
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Remove one item from the cart.
 */
const removeCartItem = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { itemId } = req.params;

    if (!userId) {
      return sendResponse(
        res,
        401,
        false,
        "Authentication required."
      );
    }

    if (!isValidObjectId(itemId)) {
      return sendResponse(
        res,
        400,
        false,
        "Invalid cart item ID."
      );
    }

    const cart = await Cart.findOne({
      user: userId,
      isActive: true,
    });

    if (!cart) {
      return sendResponse(
        res,
        404,
        false,
        "Cart not found."
      );
    }

    const item = cart.items.id(itemId);

    if (!item) {
      return sendResponse(
        res,
        404,
        false,
        "Cart item not found."
      );
    }

    item.deleteOne();

    if (cart.items.length === 0) {
      cart.restaurant = undefined;
      cart.coupon = undefined;
      cart.couponDiscount = 0;
    } else {
      /*
       * Cart contents changed, therefore coupon needs to be
       * revalidated.
       */
      cart.coupon = undefined;
      cart.couponDiscount = 0;
    }

    recalculateCart(cart);

    await cart.save();

    return sendResponse(
      res,
      200,
      true,
      "Item removed from cart successfully.",
      {
        cart: getCartSafeObject(cart),
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Clear the entire cart.
 */
const clearCart = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return sendResponse(
        res,
        401,
        false,
        "Authentication required."
      );
    }

    const cart = await Cart.findOne({
      user: userId,
      isActive: true,
    });

    if (!cart) {
      return sendResponse(
        res,
        200,
        true,
        "Cart is already empty."
      );
    }

    if (typeof cart.clear === "function") {
      cart.clear();
    } else {
      cart.items = [];
      cart.restaurant = undefined;
      cart.coupon = undefined;
      cart.deliveryAddress = undefined;
    }

    recalculateCart(cart);

    await cart.save();

    return sendResponse(
      res,
      200,
      true,
      "Cart cleared successfully.",
      {
        cart: getCartSafeObject(cart),
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Apply a coupon to the current cart.
 */
const applyCoupon = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const code = String(
      req.body.code || ""
    )
      .trim()
      .toUpperCase();

    if (!userId) {
      return sendResponse(
        res,
        401,
        false,
        "Authentication required."
      );
    }

    if (!code) {
      return sendResponse(
        res,
        400,
        false,
        "Coupon code is required."
      );
    }

    const cart = await Cart.findOne({
      user: userId,
      isActive: true,
    });

    if (!cart || cart.items.length === 0) {
      return sendResponse(
        res,
        400,
        false,
        "Add items to your cart before applying a coupon."
      );
    }

    const coupon = await Coupon.findOne({
      code,
      isActive: true,
    });

    if (!coupon) {
      return sendResponse(
        res,
        404,
        false,
        "Invalid or inactive coupon."
      );
    }

    if (
      typeof coupon.isCurrentlyValid === "function" &&
      !coupon.isCurrentlyValid()
    ) {
      return sendResponse(
        res,
        400,
        false,
        "This coupon is expired or not currently active."
      );
    }

    if (
      typeof coupon.hasUsageRemaining === "function" &&
      !coupon.hasUsageRemaining()
    ) {
      return sendResponse(
        res,
        400,
        false,
        "This coupon has reached its usage limit."
      );
    }

    if (
      cart.restaurant &&
      typeof coupon.isRestaurantEligible === "function" &&
      !coupon.isRestaurantEligible(cart.restaurant)
    ) {
      return sendResponse(
        res,
        400,
        false,
        "This coupon is not valid for this restaurant."
      );
    }

    const minimumOrderValue = toNumber(
      coupon.minimumOrderValue
    );

    if (
      cart.subtotal < minimumOrderValue
    ) {
      return sendResponse(
        res,
        400,
        false,
        `Minimum order value for this coupon is ₹${minimumOrderValue.toFixed(
          2
        )}.`
      );
    }

    /*
     * Calculate discount using the model's coupon logic when
     * available. The service layer will later become the
     * authoritative pricing engine for checkout.
     */
    let discount = 0;

    if (
      typeof coupon.calculateDiscount === "function"
    ) {
      discount = coupon.calculateDiscount({
        subtotal: cart.subtotal,
        restaurantId: cart.restaurant,
        items: cart.items,
      });
    } else {
      if (coupon.discountType === "percentage") {
        discount =
          (cart.subtotal *
            toNumber(coupon.discountValue)) /
          100;

        if (coupon.maximumDiscount) {
          discount = Math.min(
            discount,
            toNumber(coupon.maximumDiscount)
          );
        }
      } else if (coupon.discountType === "flat") {
        discount = toNumber(coupon.discountValue);
      } else if (
        coupon.discountType === "free_delivery"
      ) {
        discount = toNumber(cart.deliveryFee);
      }
    }

    discount = roundMoney(
      Math.max(
        Math.min(discount, cart.subtotal),
        0
      )
    );

    cart.coupon = {
      coupon: coupon._id,
      code: coupon.code,
      discount: discount,
    };

    cart.couponDiscount = discount;

    recalculateCart(cart);

    await cart.save();

    return sendResponse(
      res,
      200,
      true,
      "Coupon applied successfully.",
      {
        coupon: {
          id: coupon._id,
          code: coupon.code,
          title: coupon.title,
          discountType: coupon.discountType,
          discount: discount,
        },
        cart: getCartSafeObject(cart),
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Remove the currently applied coupon.
 */
const removeCoupon = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return sendResponse(
        res,
        401,
        false,
        "Authentication required."
      );
    }

    const cart = await Cart.findOne({
      user: userId,
      isActive: true,
    });

    if (!cart) {
      return sendResponse(
        res,
        404,
        false,
        "Cart not found."
      );
    }

    cart.coupon = undefined;
    cart.couponDiscount = 0;

    recalculateCart(cart);

    await cart.save();

    return sendResponse(
      res,
      200,
      true,
      "Coupon removed successfully.",
      {
        cart: getCartSafeObject(cart),
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Set the delivery address used for cart pricing/checkout.
 */
const setDeliveryAddress = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { addressId } = req.body;

    if (!userId) {
      return sendResponse(
        res,
        401,
        false,
        "Authentication required."
      );
    }

    if (!isValidObjectId(addressId)) {
      return sendResponse(
        res,
        400,
        false,
        "Invalid address ID."
      );
    }

    const Address = require("../models/Address");

    const address = await Address.findOne({
      _id: addressId,
      user: userId,
      isActive: true,
    });

    if (!address) {
      return sendResponse(
        res,
        404,
        false,
        "Delivery address not found."
      );
    }

    const cart = await Cart.findOne({
      user: userId,
      isActive: true,
    });

    if (!cart || cart.items.length === 0) {
      return sendResponse(
        res,
        400,
        false,
        "Add items to your cart before selecting a delivery address."
      );
    }

    cart.deliveryAddress = address._id;

    recalculateCart(cart);

    await cart.save();

    return sendResponse(
      res,
      200,
      true,
      "Delivery address selected successfully.",
      {
        cart: getCartSafeObject(cart),
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Set or update the tip for the current cart.
 */
const setTip = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return sendResponse(
        res,
        401,
        false,
        "Authentication required."
      );
    }

    const tip = roundMoney(
      toNumber(req.body.tip, 0)
    );

    if (tip < 0) {
      return sendResponse(
        res,
        400,
        false,
        "Tip cannot be negative."
      );
    }

    if (tip > 10000) {
      return sendResponse(
        res,
        400,
        false,
        "Tip cannot exceed ₹10,000."
      );
    }

    const cart = await Cart.findOne({
      user: userId,
      isActive: true,
    });

    if (!cart || cart.items.length === 0) {
      return sendResponse(
        res,
        400,
        false,
        "Your cart is empty."
      );
    }

    cart.tip = tip;

    recalculateCart(cart);

    await cart.save();

    return sendResponse(
      res,
      200,
      true,
      "Tip updated successfully.",
      {
        cart: getCartSafeObject(cart),
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Recalculate cart pricing.
 *
 * This endpoint is useful before checkout. The checkout/order
 * service must independently recalculate pricing again before
 * creating the final order.
 */
const recalculateCartPricing = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return sendResponse(
        res,
        401,
        false,
        "Authentication required."
      );
    }

    const cart = await Cart.findOne({
      user: userId,
      isActive: true,
    });

    if (!cart) {
      return sendResponse(
        res,
        200,
        true,
        "Cart is empty.",
        {
          cart: null,
          isEmpty: true,
        }
      );
    }

    /*
     * Refresh food prices from the database so stale client
     * prices cannot become authoritative.
     */
    for (const item of cart.items) {
      const food = await Food.findById(item.food);

      if (!food || food.isActive === false) {
        item.deleteOne();
        continue;
      }

      const customization = Array.isArray(
        item.customization
      )
        ? item.customization
        : [];

      const extraPrice =
        customizationPrice(customization);

      const unitPrice = roundMoney(
        getFoodPrice(food) + extraPrice
      );

      const originalPrice = roundMoney(
        getFoodOriginalPrice(food) + extraPrice
      );

      item.name = food.name;
      item.unitPrice = unitPrice;
      item.originalPrice = originalPrice;
      item.discountAmount = roundMoney(
        Math.max(originalPrice - unitPrice, 0)
      );
      item.totalPrice = roundMoney(
        unitPrice * item.quantity
      );
    }

    if (cart.items.length === 0) {
      cart.restaurant = undefined;
      cart.coupon = undefined;
      cart.couponDiscount = 0;
    }

    /*
     * A cart-changing price refresh invalidates coupon discount.
     * The client can explicitly apply the coupon again after
     * recalculation.
     */
    if (req.body.revalidateCoupon !== true) {
      cart.coupon = undefined;
      cart.couponDiscount = 0;
    }

    recalculateCart(cart);

    await cart.save();

    return sendResponse(
      res,
      200,
      true,
      "Cart pricing recalculated successfully.",
      {
        cart: getCartSafeObject(cart),
      }
    );
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  applyCoupon,
  removeCoupon,
  setDeliveryAddress,
  setTip,
  recalculateCartPricing,
};