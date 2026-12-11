const {
  CRAVECRAFT_PLATFORM_FEE,
} = require("./platformFee");
const {
  calculateDeliveryFee,
} = require("./calculateDeliveryFee");

/*
|--------------------------------------------------------------------------
| CraveCraft Order Total Calculator
|--------------------------------------------------------------------------
|
| This utility calculates the final server-side order amount.
|
| Pricing flow:
|
| Item Subtotal
|       ↓
| Item Discounts
|       ↓
| Coupon / Offer Discount
|       ↓
| Delivery Fee
|       ↓
| Platform Fee
|       ↓
| Tax
|       ↓
| Tip
|       ↓
| Grand Total
|
|--------------------------------------------------------------------------
*/

const roundMoney = (value) => {
  return Number(
    (Number(value) || 0).toFixed(2)
  );
};

const normalizeNonNegative = (
  value,
  fallback = 0
) => {
  const number = Number(value);

  if (!Number.isFinite(number) || number < 0) {
    return fallback;
  }

  return number;
};

/*
|--------------------------------------------------------------------------
| Calculate Order Total
|--------------------------------------------------------------------------
*/

const calculateOrderTotal = ({
  items = [],
  subtotal,
  itemDiscount = 0,
  couponDiscount = 0,
  offerDiscount = 0,
  deliveryFee,
  distanceKm = null,
  tax = 0,
  tip = 0,
  platformFee = CRAVECRAFT_PLATFORM_FEE,
  deliveryOptions = {},
} = {}) => {
  if (!Array.isArray(items)) {
    throw new Error(
      "Order items must be an array."
    );
  }

  /*
  |--------------------------------------------------------------------------
  | Calculate subtotal from item totals
  |--------------------------------------------------------------------------
  */

  let calculatedSubtotal = 0;
  let calculatedItemDiscount = 0;

  for (const item of items) {
    const quantity = normalizeNonNegative(
      item.quantity,
      0
    );

    if (quantity <= 0) {
      continue;
    }

    const unitPrice = normalizeNonNegative(
      item.unitPrice,
      0
    );

    const originalPrice =
      normalizeNonNegative(
        item.originalPrice,
        unitPrice
      );

    calculatedSubtotal +=
      unitPrice * quantity;

    calculatedItemDiscount +=
      Math.max(
        0,
        originalPrice - unitPrice
      ) * quantity;
  }

  calculatedSubtotal = roundMoney(
    calculatedSubtotal
  );

  /*
  |--------------------------------------------------------------------------
  | Optional supplied subtotal
  |--------------------------------------------------------------------------
  |
  | When provided, it is compared with the server-calculated
  | subtotal. The server-calculated value remains authoritative.
  |
  */

  const suppliedSubtotal =
    subtotal === undefined
      ? null
      : normalizeNonNegative(
          subtotal,
          null
        );

  /*
  |--------------------------------------------------------------------------
  | Discounts
  |--------------------------------------------------------------------------
  */

  const normalizedItemDiscount =
    roundMoney(
      Math.max(
        0,
        calculatedItemDiscount
      )
    );

  const normalizedCouponDiscount =
    roundMoney(
      normalizeNonNegative(
        couponDiscount
      )
    );

  const normalizedOfferDiscount =
    roundMoney(
      normalizeNonNegative(
        offerDiscount
      )
    );

  const totalDiscount = roundMoney(
    Math.min(
      calculatedSubtotal,
      normalizedItemDiscount +
        normalizedCouponDiscount +
        normalizedOfferDiscount
    )
  );

  const discountedSubtotal = roundMoney(
    Math.max(
      0,
      calculatedSubtotal -
        totalDiscount
    )
  );

  /*
  |--------------------------------------------------------------------------
  | Delivery Fee
  |--------------------------------------------------------------------------
  */

  let calculatedDeliveryFee;

  if (
    deliveryFee !== undefined &&
    deliveryFee !== null
  ) {
    calculatedDeliveryFee =
      normalizeNonNegative(
        deliveryFee
      );
  } else {
    const deliveryResult =
      calculateDeliveryFee({
        subtotal: calculatedSubtotal,
        distanceKm,
        ...deliveryOptions,
      });

    calculatedDeliveryFee =
      deliveryResult.fee;
  }

  calculatedDeliveryFee = roundMoney(
    calculatedDeliveryFee
  );

  /*
  |--------------------------------------------------------------------------
  | Platform Fee
  |--------------------------------------------------------------------------
  */

  const normalizedPlatformFee =
    roundMoney(
      normalizeNonNegative(
        platformFee,
        CRAVECRAFT_PLATFORM_FEE
      )
    );

  /*
  |--------------------------------------------------------------------------
  | Tax
  |--------------------------------------------------------------------------
  */

  const normalizedTax = roundMoney(
    normalizeNonNegative(tax)
  );

  /*
  |--------------------------------------------------------------------------
  | Tip
  |--------------------------------------------------------------------------
  */

  const normalizedTip = roundMoney(
    normalizeNonNegative(tip)
  );

  /*
  |--------------------------------------------------------------------------
  | Grand Total
  |--------------------------------------------------------------------------
  */

  const grandTotal = roundMoney(
    discountedSubtotal +
      calculatedDeliveryFee +
      normalizedPlatformFee +
      normalizedTax +
      normalizedTip
  );

  return {
    subtotal: calculatedSubtotal,

    itemDiscount:
      normalizedItemDiscount,

    couponDiscount:
      normalizedCouponDiscount,

    offerDiscount:
      normalizedOfferDiscount,

    totalDiscount,

    discountedSubtotal,

    deliveryFee:
      calculatedDeliveryFee,

    platformFee:
      normalizedPlatformFee,

    tax: normalizedTax,

    tip: normalizedTip,

    grandTotal,

    distanceKm:
      distanceKm === null
        ? null
        : Number(distanceKm),

    suppliedSubtotal,

    subtotalDifference:
      suppliedSubtotal === null
        ? null
        : roundMoney(
            suppliedSubtotal -
              calculatedSubtotal
          ),
  };
};

/*
|--------------------------------------------------------------------------
| Calculate Total From Cart
|--------------------------------------------------------------------------
*/

const calculateCartTotal = (cart) => {
  if (!cart) {
    throw new Error(
      "Cart is required."
    );
  }

  return calculateOrderTotal({
    items: cart.items || [],
    couponDiscount:
      cart.couponDiscount || 0,
    offerDiscount:
      cart.offerDiscount || 0,
    deliveryFee:
      cart.deliveryFee,
    tax: cart.tax || 0,
    tip: cart.tip || 0,
    platformFee:
      cart.platformFee ??
      CRAVECRAFT_PLATFORM_FEE,
  });
};

/*
|--------------------------------------------------------------------------
| Calculate Payable Amount
|--------------------------------------------------------------------------
*/

const getPayableAmount = (pricing) => {
  if (!pricing) {
    return 0;
  }

  return roundMoney(
    pricing.grandTotal
  );
};

/*
|--------------------------------------------------------------------------
| Exports
|--------------------------------------------------------------------------
*/

module.exports = {
  roundMoney,
  calculateOrderTotal,
  calculateCartTotal,
  getPayableAmount,
};