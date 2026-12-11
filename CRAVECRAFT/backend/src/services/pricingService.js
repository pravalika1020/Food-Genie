const {
  calculateOrderTotal,
} = require("../utils/calculateOrderTotal");

const {
  calculateDeliveryFee,
} = require("../utils/calculateDeliveryFee");

const {
  CRAVECRAFT_PLATFORM_FEE,
} = require("../utils/platformFee");

const {
  roundMoney,
} = require("../utils/calculateOrderTotal");

/*
|--------------------------------------------------------------------------
| CraveCraft Pricing Service
|--------------------------------------------------------------------------
|
| Single server-side source for:
| - item subtotal
| - item discounts
| - coupon discounts
| - offer discounts
| - delivery fee
| - ₹10 platform fee
| - tax
| - tip
| - grand total
|
|--------------------------------------------------------------------------
*/

/*
|--------------------------------------------------------------------------
| Normalize Money
|--------------------------------------------------------------------------
*/

const normalizeMoney = (
  value,
  fallback = 0
) => {
  const number = Number(value);

  if (
    !Number.isFinite(number) ||
    number < 0
  ) {
    return fallback;
  }

  return roundMoney(number);
};

/*
|--------------------------------------------------------------------------
| Calculate Item Pricing
|--------------------------------------------------------------------------
*/

const calculateItemsPricing = (
  items = []
) => {
  if (!Array.isArray(items)) {
    throw new Error(
      "Items must be an array."
    );
  }

  let subtotal = 0;
  let itemDiscount = 0;

  const normalizedItems =
    items.map((item) => {
      const quantity = Number(
        item.quantity
      );

      const unitPrice = normalizeMoney(
        item.unitPrice
      );

      const originalPrice =
        normalizeMoney(
          item.originalPrice,
          unitPrice
        );

      if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 50
      ) {
        throw new Error(
          "Each item quantity must be between 1 and 50."
        );
      }

      const itemTotal =
        roundMoney(
          unitPrice * quantity
        );

      const itemDiscountAmount =
        roundMoney(
          Math.max(
            0,
            originalPrice -
              unitPrice
          ) * quantity
        );

      subtotal += itemTotal;
      itemDiscount +=
        itemDiscountAmount;

      return {
        ...item,

        quantity,

        unitPrice,

        originalPrice,

        discountAmount:
          roundMoney(
            Math.max(
              0,
              originalPrice -
                unitPrice
            )
          ),

        itemDiscount:
          itemDiscountAmount,

        subtotal:
          itemTotal,

        totalPrice:
          itemTotal,
      };
    });

  return {
    items: normalizedItems,

    subtotal:
      roundMoney(subtotal),

    itemDiscount:
      roundMoney(itemDiscount),
  };
};

/*
|--------------------------------------------------------------------------
| Calculate Delivery
|--------------------------------------------------------------------------
*/

const calculateDelivery = ({
  subtotal,
  distanceKm = null,
  restaurantLocation = null,
  deliveryLocation = null,
} = {}) => {
  return calculateDeliveryFee({
    subtotal,
    distanceKm,
    restaurantLocation,
    deliveryLocation,
  });
};

/*
|--------------------------------------------------------------------------
| Calculate Complete Pricing
|--------------------------------------------------------------------------
*/

const calculatePricing = ({
  items = [],
  couponDiscount = 0,
  offerDiscount = 0,
  distanceKm = null,
  restaurantLocation = null,
  deliveryLocation = null,
  tax = 0,
  tip = 0,
} = {}) => {
  const itemPricing =
    calculateItemsPricing(items);

  const delivery =
    calculateDelivery({
      subtotal:
        itemPricing.subtotal,
      distanceKm,
      restaurantLocation,
      deliveryLocation,
    });

  /*
  |--------------------------------------------------------------------------
  | Let calculateOrderTotal enforce the final discount cap
  |--------------------------------------------------------------------------
  */

  const pricing =
    calculateOrderTotal({
      items:
        itemPricing.items,

      couponDiscount:
        normalizeMoney(
          couponDiscount
        ),

      offerDiscount:
        normalizeMoney(
          offerDiscount
        ),

      deliveryFee:
        delivery.fee,

      tax:
        normalizeMoney(tax),

      tip:
        normalizeMoney(tip),

      platformFee:
        CRAVECRAFT_PLATFORM_FEE,
    });

  return {
    ...pricing,

    items:
      itemPricing.items,

    delivery: {
      fee:
        delivery.fee,

      isFree:
        delivery.isFree,

      reason:
        delivery.reason,

      distanceKm:
        delivery.distanceKm,
    },

    platformFee:
      CRAVECRAFT_PLATFORM_FEE,
  };
};

/*
|--------------------------------------------------------------------------
| Recalculate Cart Pricing
|--------------------------------------------------------------------------
*/

const calculateCartPricing = (
  cart,
  options = {}
) => {
  if (!cart) {
    throw new Error(
      "Cart is required."
    );
  }

  const pricing =
    calculatePricing({
      items:
        cart.items || [],

      couponDiscount:
        cart.couponDiscount || 0,

      offerDiscount:
        cart.offerDiscount || 0,

      tax:
        cart.tax || 0,

      tip:
        cart.tip || 0,

      ...options,
    });

  return pricing;
};

/*
|--------------------------------------------------------------------------
| Apply Pricing to Cart
|--------------------------------------------------------------------------
*/

const applyPricingToCart = (
  cart,
  options = {}
) => {
  if (!cart) {
    throw new Error(
      "Cart is required."
    );
  }

  const pricing =
    calculateCartPricing(
      cart,
      options
    );

  cart.items =
    pricing.items;

  cart.subtotal =
    pricing.subtotal;

  cart.itemDiscount =
    pricing.itemDiscount;

  cart.couponDiscount =
    pricing.couponDiscount;

  cart.offerDiscount =
    pricing.offerDiscount;

  cart.deliveryFee =
    pricing.deliveryFee;

  cart.platformFee =
    pricing.platformFee;

  cart.tax =
    pricing.tax;

  cart.tip =
    pricing.tip;

  cart.totalDiscount =
    pricing.totalDiscount;

  cart.grandTotal =
    pricing.grandTotal;

  cart.lastCalculatedAt =
    new Date();

  return cart;
};

/*
|--------------------------------------------------------------------------
| Apply Pricing to Order
|--------------------------------------------------------------------------
*/

const applyPricingToOrder = (
  order,
  options = {}
) => {
  if (!order) {
    throw new Error(
      "Order is required."
    );
  }

  const pricing =
    calculatePricing({
      items:
        order.items || [],

      couponDiscount:
        order.pricing
          ?.couponDiscount || 0,

      offerDiscount:
        order.pricing
          ?.offerDiscount || 0,

      tax:
        order.pricing?.tax || 0,

      tip:
        order.pricing?.tip || 0,

      ...options,
    });

  if (!order.pricing) {
    order.pricing = {};
  }

  order.pricing.subtotal =
    pricing.subtotal;

  order.pricing.itemDiscount =
    pricing.itemDiscount;

  order.pricing.couponDiscount =
    pricing.couponDiscount;

  order.pricing.offerDiscount =
    pricing.offerDiscount;

  order.pricing.deliveryFee =
    pricing.deliveryFee;

  order.pricing.platformFee =
    pricing.platformFee;

  order.pricing.tax =
    pricing.tax;

  order.pricing.tip =
    pricing.tip;

  order.pricing.totalDiscount =
    pricing.totalDiscount;

  order.pricing.grandTotal =
    pricing.grandTotal;

  return order;
};

/*
|--------------------------------------------------------------------------
| Verify Pricing
|--------------------------------------------------------------------------
|
| Useful at checkout to detect stale client/cart totals.
|--------------------------------------------------------------------------
*/

const verifyPricing = (
  expected,
  actual
) => {
  const fields = [
    "subtotal",
    "itemDiscount",
    "couponDiscount",
    "offerDiscount",
    "deliveryFee",
    "platformFee",
    "tax",
    "tip",
    "totalDiscount",
    "grandTotal",
  ];

  const differences = {};

  for (const field of fields) {
    const expectedValue =
      normalizeMoney(
        expected?.[field]
      );

    const actualValue =
      normalizeMoney(
        actual?.[field]
      );

    if (
      expectedValue !==
      actualValue
    ) {
      differences[field] = {
        expected:
          expectedValue,
        actual:
          actualValue,
      };
    }
  }

  return {
    valid:
      Object.keys(
        differences
      ).length === 0,

    differences,
  };
};

/*
|--------------------------------------------------------------------------
| Exports
|--------------------------------------------------------------------------
*/

module.exports = {
  normalizeMoney,
  calculateItemsPricing,
  calculateDelivery,
  calculatePricing,
  calculateCartPricing,
  applyPricingToCart,
  applyPricingToOrder,
  verifyPricing,
};