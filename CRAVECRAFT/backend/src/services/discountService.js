const mongoose = require("mongoose");

const Coupon = require("../models/Coupon");
const Offer = require("../models/Offer");

const {
  calculateDiscount,
} = require("../utils/applyDiscount");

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

const normalizeMoney = (
  value
) => {
  const number = Number(value);

  if (
    !Number.isFinite(number) ||
    number < 0
  ) {
    return 0;
  }

  return Number(
    number.toFixed(2)
  );
};

const normalizeCode = (
  code
) => {
  if (!code) {
    return "";
  }

  return String(code)
    .trim()
    .toUpperCase();
};

/*
|--------------------------------------------------------------------------
| Calculate Item Subtotal
|--------------------------------------------------------------------------
*/

const calculateSubtotal = (
  items = []
) => {
  if (!Array.isArray(items)) {
    throw new Error(
      "Items must be an array."
    );
  }

  return Number(
    items
      .reduce(
        (total, item) => {
          const quantity =
            Number(
              item.quantity
            ) || 0;

          const unitPrice =
            Number(
              item.unitPrice
            ) || 0;

          return (
            total +
            quantity *
              unitPrice
          );
        },
        0
      )
      .toFixed(2)
  );
};

/*
|--------------------------------------------------------------------------
| Check Restaurant Scope
|--------------------------------------------------------------------------
*/

const isRestaurantEligible = (
  discount,
  restaurantId
) => {
  if (!restaurantId) {
    return true;
  }

  if (
    typeof discount.isRestaurantEligible ===
    "function"
  ) {
    return discount.isRestaurantEligible(
      restaurantId
    );
  }

  const restaurants =
    discount.restaurants || [];

  if (
    !Array.isArray(restaurants) ||
    restaurants.length === 0
  ) {
    return true;
  }

  return restaurants.some(
    (id) =>
      id &&
      id.toString() ===
        restaurantId.toString()
  );
};

/*
|--------------------------------------------------------------------------
| Check Food Scope
|--------------------------------------------------------------------------
*/

const isFoodEligible = (
  discount,
  items = []
) => {
  const foodIds = items
    .map((item) =>
      item.food
        ? item.food.toString()
        : null
    )
    .filter(Boolean);

  const configuredFoods =
    discount.foods || [];

  if (
    !Array.isArray(
      configuredFoods
    ) ||
    configuredFoods.length === 0
  ) {
    return true;
  }

  return configuredFoods.some(
    (foodId) =>
      foodId &&
      foodIds.includes(
        foodId.toString()
      )
  );
};

/*
|--------------------------------------------------------------------------
| Check Category Scope
|--------------------------------------------------------------------------
*/

const isCategoryEligible = (
  discount,
  items = []
) => {
  const configuredCategories =
    discount.categories || [];

  if (
    !Array.isArray(
      configuredCategories
    ) ||
    configuredCategories.length === 0
  ) {
    return true;
  }

  const categoryIds = items
    .map((item) =>
      item.category
        ? item.category.toString()
        : null
    )
    .filter(Boolean);

  return configuredCategories.some(
    (categoryId) =>
      categoryId &&
      categoryIds.includes(
        categoryId.toString()
      )
  );
};

/*
|--------------------------------------------------------------------------
| Generic Discount Calculation
|--------------------------------------------------------------------------
*/

const calculateDiscountAmount = ({
  discount,
  subtotal,
  deliveryFee = 0,
} = {}) => {
  if (!discount) {
    return 0;
  }

  const normalizedSubtotal =
    normalizeMoney(subtotal);

  const normalizedDeliveryFee =
    normalizeMoney(
      deliveryFee
    );

  /*
  |--------------------------------------------------------------------------
  | Prefer model calculation
  |--------------------------------------------------------------------------
  */

  if (
    typeof discount.calculateDiscount ===
    "function"
  ) {
    try {
      const amount =
        discount.calculateDiscount(
          normalizedSubtotal
        );

      if (
        Number.isFinite(
          Number(amount)
        )
      ) {
        return Math.min(
          normalizedSubtotal,
          normalizeMoney(amount)
        );
      }
    } catch (error) {
      /*
      |--------------------------------------------------------------------------
      | Fall back to generic calculation.
      |--------------------------------------------------------------------------
      */
    }
  }

  /*
  |--------------------------------------------------------------------------
  | Generic calculation
  |--------------------------------------------------------------------------
  */

  const discountType =
    String(
      discount.discountType ||
        discount.offerType ||
        ""
    ).toLowerCase();

  const value =
    normalizeMoney(
      discount.value
    );

  const maximumDiscount =
    normalizeMoney(
      discount.maxDiscount ??
        discount.maximumDiscount ??
        0
    );

  if (
    discountType ===
      "free_delivery" ||
    discountType ===
      "free-delivery"
  ) {
    return Math.min(
      normalizedDeliveryFee,
      normalizedSubtotal
    );
  }

  if (
    discountType ===
      "percentage"
  ) {
    let amount =
      (normalizedSubtotal *
        value) /
      100;

    if (
      maximumDiscount > 0
    ) {
      amount = Math.min(
        amount,
        maximumDiscount
      );
    }

    return Math.min(
      normalizedSubtotal,
      normalizeMoney(amount)
    );
  }

  if (
    [
      "fixed",
      "flat",
      "amount",
    ].includes(discountType)
  ) {
    return Math.min(
      normalizedSubtotal,
      value
    );
  }

  return 0;
};

/*
|--------------------------------------------------------------------------
| Validate Coupon
|--------------------------------------------------------------------------
*/

const validateCoupon = async ({
  code,
  userId,
  restaurantId,
  items = [],
  subtotal,
  deliveryFee = 0,
  paymentMethod,
} = {}) => {
  const normalizedCode =
    normalizeCode(code);

  if (!normalizedCode) {
    return {
      valid: false,
      message:
        "Coupon code is required.",
    };
  }

  if (userId) {
    validateObjectId(
      userId,
      "user ID"
    );
  }

  if (restaurantId) {
    validateObjectId(
      restaurantId,
      "restaurant ID"
    );
  }

  const coupon =
    await Coupon.findOne({
      code: normalizedCode,
    });

  if (!coupon) {
    return {
      valid: false,
      message:
        "Invalid coupon code.",
    };
  }

  if (
    typeof coupon.isCurrentlyValid ===
    "function" &&
    !coupon.isCurrentlyValid()
  ) {
    return {
      valid: false,
      message:
        "This coupon is expired or inactive.",
    };
  }

  if (
    typeof coupon.hasUsageRemaining ===
    "function" &&
    !coupon.hasUsageRemaining()
  ) {
    return {
      valid: false,
      message:
        "This coupon has reached its usage limit.",
    };
  }

  const normalizedSubtotal =
    normalizeMoney(
      subtotal ??
        calculateSubtotal(
          items
        )
    );

  const minimumOrder =
    normalizeMoney(
      coupon.minOrderValue ??
        coupon.minimumOrderValue ??
        coupon.minOrderAmount ??
        0
    );

  if (
    normalizedSubtotal <
    minimumOrder
  ) {
    return {
      valid: false,
      message: `Minimum order value for this coupon is ₹${minimumOrder}.`,
    };
  }

  if (
    !isRestaurantEligible(
      coupon,
      restaurantId
    )
  ) {
    return {
      valid: false,
      message:
        "This coupon is not valid for this restaurant.",
    };
  }

  if (
    !isFoodEligible(
      coupon,
      items
    )
  ) {
    return {
      valid: false,
      message:
        "This coupon is not valid for the selected food items.",
    };
  }

  if (
    !isCategoryEligible(
      coupon,
      items
    )
  ) {
    return {
      valid: false,
      message:
        "This coupon is not valid for the selected categories.",
    };
  }

  if (
    paymentMethod &&
    Array.isArray(
      coupon.paymentMethods
    ) &&
    coupon.paymentMethods.length >
      0 &&
    !coupon.paymentMethods.includes(
      paymentMethod
    )
  ) {
    return {
      valid: false,
      message:
        "This coupon is not valid for the selected payment method.",
    };
  }

  const discount =
    calculateDiscountAmount({
      discount: coupon,
      subtotal:
        normalizedSubtotal,
      deliveryFee,
    });

  if (discount <= 0) {
    return {
      valid: false,
      message:
        "This coupon does not provide a discount for the current cart.",
    };
  }

  return {
    valid: true,
    coupon,
    discount:
      normalizeMoney(discount),
    message:
      "Coupon applied successfully.",
  };
};

/*
|--------------------------------------------------------------------------
| Validate Offer
|--------------------------------------------------------------------------
*/

const validateOffer = async ({
  code,
  restaurantId,
  items = [],
  subtotal,
  deliveryFee = 0,
  paymentMethod,
} = {}) => {
  const normalizedCode =
    normalizeCode(code);

  if (!normalizedCode) {
    return {
      valid: false,
      message:
        "Offer code is required.",
    };
  }

  const offer =
    await Offer.findOne({
      code: normalizedCode,
    });

  if (!offer) {
    return {
      valid: false,
      message:
        "Invalid offer code.",
    };
  }

  if (
    typeof offer.isCurrentlyValid ===
      "function" &&
    !offer.isCurrentlyValid()
  ) {
    return {
      valid: false,
      message:
        "This offer is expired or inactive.",
    };
  }

  if (
    typeof offer.hasUsageRemaining ===
      "function" &&
    !offer.hasUsageRemaining()
  ) {
    return {
      valid: false,
      message:
        "This offer has reached its usage limit.",
    };
  }

  const normalizedSubtotal =
    normalizeMoney(
      subtotal ??
        calculateSubtotal(
          items
        )
    );

  const minimumOrder =
    normalizeMoney(
      offer.minOrderValue ??
        offer.minimumOrderValue ??
        offer.minOrderAmount ??
        0
    );

  if (
    normalizedSubtotal <
    minimumOrder
  ) {
    return {
      valid: false,
      message: `Minimum order value for this offer is ₹${minimumOrder}.`,
    };
  }

  if (
    !isRestaurantEligible(
      offer,
      restaurantId
    )
  ) {
    return {
      valid: false,
      message:
        "This offer is not valid for this restaurant.",
    };
  }

  if (
    !isFoodEligible(
      offer,
      items
    )
  ) {
    return {
      valid: false,
      message:
        "This offer is not valid for the selected food items.",
    };
  }

  if (
    !isCategoryEligible(
      offer,
      items
    )
  ) {
    return {
      valid: false,
      message:
        "This offer is not valid for the selected categories.",
    };
  }

  if (
    paymentMethod &&
    Array.isArray(
      offer.paymentMethods
    ) &&
    offer.paymentMethods.length >
      0 &&
    !offer.paymentMethods.includes(
      paymentMethod
    )
  ) {
    return {
      valid: false,
      message:
        "This offer is not valid for the selected payment method.",
    };
  }

  const discount =
    calculateDiscountAmount({
      discount: offer,
      subtotal:
        normalizedSubtotal,
      deliveryFee,
    });

  if (discount <= 0) {
    return {
      valid: false,
      message:
        "This offer does not provide a discount for the current cart.",
    };
  }

  return {
    valid: true,
    offer,
    discount:
      normalizeMoney(discount),
    message:
      "Offer applied successfully.",
  };
};

/*
|--------------------------------------------------------------------------
| Calculate Best Discount
|--------------------------------------------------------------------------
*/

const calculateBestDiscount = ({
  coupons = [],
  offers = [],
  subtotal = 0,
  deliveryFee = 0,
} = {}) => {
  const candidates = [];

  for (const coupon of coupons) {
    const discount =
      calculateDiscountAmount({
        discount: coupon,
        subtotal,
        deliveryFee,
      });

    if (discount > 0) {
      candidates.push({
        type: "coupon",
        discount:
          normalizeMoney(
            discount
          ),
        source: coupon,
      });
    }
  }

  for (const offer of offers) {
    const discount =
      calculateDiscountAmount({
        discount: offer,
        subtotal,
        deliveryFee,
      });

    if (discount > 0) {
      candidates.push({
        type: "offer",
        discount:
          normalizeMoney(
            discount
          ),
        source: offer,
      });
    }
  }

  candidates.sort(
    (a, b) =>
      b.discount -
      a.discount
  );

  return (
    candidates[0] || null
  );
};

/*
|--------------------------------------------------------------------------
| Exports
|--------------------------------------------------------------------------
*/

module.exports = {
  validateObjectId,
  normalizeCode,
  normalizeMoney,
  calculateSubtotal,
  calculateDiscountAmount,
  validateCoupon,
  validateOffer,
  calculateBestDiscount,
};