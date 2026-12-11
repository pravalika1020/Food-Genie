const mongoose = require("mongoose");

const Coupon = require("../../models/Coupon");
const Offer = require("../../models/Offer");

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

const validateObjectId = (value) => {
  return mongoose.Types.ObjectId.isValid(value);
};

const normalizeLimit = (value) => {
  const parsed = Number.parseInt(value, 10);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return DEFAULT_LIMIT;
  }

  return Math.min(parsed, MAX_LIMIT);
};

const normalizeCode = (value) => {
  if (!value) return "";

  return String(value).trim().toUpperCase();
};

const normalizeId = (value) => {
  if (!value) return null;

  const id = String(value).trim();

  return validateObjectId(id) ? id : null;
};

const calculateSubtotal = (items = []) => {
  return items.reduce((total, item) => {
    const quantity = Number(item.quantity) || 0;
    const price =
      Number(
        item.price ??
          item.finalPrice ??
          item.unitPrice ??
          item.pricing?.finalPrice ??
          0
      ) || 0;

    return total + price * quantity;
  }, 0);
};

const getRestaurantIdFromItems = (items = []) => {
  for (const item of items) {
    const restaurantId =
      item.restaurant ||
      item.restaurantId ||
      item.food?.restaurant ||
      item.food?.restaurantId;

    const normalized = normalizeId(restaurantId);

    if (normalized) {
      return normalized;
    }
  }

  return null;
};

const getFoodIdsFromItems = (items = []) => {
  return items
    .map(
      (item) =>
        item.food ||
        item.foodId ||
        item.product ||
        item.productId
    )
    .map(normalizeId)
    .filter(Boolean);
};

const getCategoryIdsFromItems = (items = []) => {
  return items
    .map(
      (item) =>
        item.category ||
        item.categoryId ||
        item.food?.category ||
        item.food?.categoryId
    )
    .map(normalizeId)
    .filter(Boolean);
};

const getUserId = (user) => {
  if (!user) return null;

  const id = user._id || user.id;

  return normalizeId(id);
};

const getOfferValidityFilter = () => {
  const now = new Date();

  return {
    active: { $ne: false },
    isActive: { $ne: false },
    startDate: { $lte: now },
    endDate: { $gte: now },
  };
};

const isCurrentlyValid = (document) => {
  if (!document) return false;

  if (typeof document.isCurrentlyValid === "function") {
    return document.isCurrentlyValid();
  }

  const now = new Date();

  if (document.active === false || document.isActive === false) {
    return false;
  }

  if (document.startDate && new Date(document.startDate) > now) {
    return false;
  }

  if (document.endDate && new Date(document.endDate) < now) {
    return false;
  }

  if (
    document.validFrom &&
    new Date(document.validFrom) > now
  ) {
    return false;
  }

  if (
    document.validUntil &&
    new Date(document.validUntil) < now
  ) {
    return false;
  }

  return true;
};

const getUsageRemaining = (document) => {
  if (!document) return null;

  if (typeof document.hasUsageRemaining === "function") {
    return document.hasUsageRemaining()
      ? null
      : 0;
  }

  if (
    document.usageLimit !== undefined &&
    document.usedCount !== undefined
  ) {
    return Math.max(
      Number(document.usageLimit) - Number(document.usedCount),
      0
    );
  }

  if (
    document.maxUsage !== undefined &&
    document.usageCount !== undefined
  ) {
    return Math.max(
      Number(document.maxUsage) - Number(document.usageCount),
      0
    );
  }

  return null;
};

const isRestaurantEligible = (document, restaurantId) => {
  if (!restaurantId || !document) {
    return true;
  }

  const restaurant = normalizeId(restaurantId);

  if (!restaurant) {
    return true;
  }

  const allowedRestaurants = [
    ...(Array.isArray(document.restaurants)
      ? document.restaurants
      : []),
    ...(Array.isArray(document.restaurantIds)
      ? document.restaurantIds
      : []),
  ]
    .map(normalizeId)
    .filter(Boolean);

  if (allowedRestaurants.length === 0) {
    return true;
  }

  return allowedRestaurants.includes(restaurant);
};

const isFoodEligible = (document, foodIds = []) => {
  if (!document || foodIds.length === 0) {
    return true;
  }

  const allowedFoods = [
    ...(Array.isArray(document.foods)
      ? document.foods
      : []),
    ...(Array.isArray(document.foodIds)
      ? document.foodIds
      : []),
  ]
    .map(normalizeId)
    .filter(Boolean);

  if (allowedFoods.length === 0) {
    return true;
  }

  return foodIds.some((id) => allowedFoods.includes(id));
};

const isCategoryEligible = (document, categoryIds = []) => {
  if (!document || categoryIds.length === 0) {
    return true;
  }

  const allowedCategories = [
    ...(Array.isArray(document.categories)
      ? document.categories
      : []),
    ...(Array.isArray(document.categoryIds)
      ? document.categoryIds
      : []),
  ]
    .map(normalizeId)
    .filter(Boolean);

  if (allowedCategories.length === 0) {
    return true;
  }

  return categoryIds.some((id) =>
    allowedCategories.includes(id)
  );
};

const getMinimumOrderValue = (document) => {
  if (!document) return 0;

  return Number(
    document.minimumOrderValue ??
      document.minOrderValue ??
      document.minimumOrderAmount ??
      0
  );
};

const meetsMinimumOrderValue = (document, subtotal) => {
  const minimum = getMinimumOrderValue(document);

  return subtotal >= minimum;
};

const calculateDocumentDiscount = (
  document,
  subtotal,
  deliveryFee = 0
) => {
  if (!document) return 0;

  if (typeof document.calculateDiscount === "function") {
    try {
      const discount = document.calculateDiscount(
        subtotal,
        deliveryFee
      );

      if (Number.isFinite(Number(discount))) {
        return Math.max(Number(discount), 0);
      }
    } catch (error) {
      // Fall through to generic calculation.
    }
  }

  const type = String(
    document.discountType ||
      document.type ||
      document.offerType ||
      ""
  ).toLowerCase();

  const value = Number(
    document.discountValue ??
      document.value ??
      document.discount ??
      0
  );

  if (!Number.isFinite(value) || value <= 0) {
    return 0;
  }

  let discount = 0;

  if (
    type === "percentage" ||
    type === "percent" ||
    type === "percentage_discount"
  ) {
    discount = (subtotal * value) / 100;
  } else if (
    type === "fixed" ||
    type === "flat" ||
    type === "amount" ||
    type === "fixed_amount"
  ) {
    discount = value;
  } else if (
    type === "free_delivery" ||
    type === "free-delivery"
  ) {
    discount = deliveryFee;
  }

  const maximumDiscount = Number(
    document.maxDiscount ??
      document.maximumDiscount ??
      document.discountCap
  );

  if (
    Number.isFinite(maximumDiscount) &&
    maximumDiscount > 0
  ) {
    discount = Math.min(discount, maximumDiscount);
  }

  return Math.min(Math.max(discount, 0), subtotal);
};

const toSafeDiscount = (document, type) => {
  if (!document) return null;

  const data =
    typeof document.toObject === "function"
      ? document.toObject()
      : { ...document };

  delete data.__v;

  return {
    id: data._id,
    type,
    code: data.code || null,
    name: data.name || data.title || null,
    title: data.title || data.name || null,
    description: data.description || null,
    discountType:
      data.discountType ||
      data.type ||
      data.offerType ||
      null,
    discountValue:
      data.discountValue ??
      data.value ??
      data.discount ??
      0,
    maxDiscount:
      data.maxDiscount ??
      data.maximumDiscount ??
      data.discountCap ??
      null,
    minimumOrderValue: getMinimumOrderValue(data),
    startDate:
      data.startDate ||
      data.validFrom ||
      null,
    endDate:
      data.endDate ||
      data.validUntil ||
      null,
    usageRemaining: getUsageRemaining(data),
    active:
      data.active !== false &&
      data.isActive !== false,
    featured: Boolean(data.featured),
    raw: data,
  };
};

const validateCoupon = async ({
  code,
  user,
  restaurantId,
  items = [],
  subtotal,
} = {}) => {
  const normalizedCode = normalizeCode(code);

  if (!normalizedCode) {
    return {
      valid: false,
      message: "Coupon code is required.",
      coupon: null,
      discount: 0,
    };
  }

  const filter = {
    code: normalizedCode,
  };

  const coupon = await Coupon.findOne(filter);

  if (!coupon) {
    return {
      valid: false,
      message: "Coupon not found.",
      coupon: null,
      discount: 0,
    };
  }

  if (!isCurrentlyValid(coupon)) {
    return {
      valid: false,
      message: "This coupon is not currently valid.",
      coupon: null,
      discount: 0,
    };
  }

  if (getUsageRemaining(coupon) === 0) {
    return {
      valid: false,
      message: "This coupon has reached its usage limit.",
      coupon: null,
      discount: 0,
    };
  }

  const userId = getUserId(user);

  if (
    typeof coupon.isUserEligible === "function" &&
    userId
  ) {
    const eligible = coupon.isUserEligible(userId);

    if (!eligible) {
      return {
        valid: false,
        message: "You are not eligible for this coupon.",
        coupon: null,
        discount: 0,
      };
    }
  }

  if (!meetsMinimumOrderValue(coupon, subtotal)) {
    return {
      valid: false,
      message: `Minimum order value is ₹${getMinimumOrderValue(
        coupon
      )}.`,
      coupon: null,
      discount: 0,
    };
  }

  if (!isRestaurantEligible(coupon, restaurantId)) {
    return {
      valid: false,
      message: "This coupon is not valid for this restaurant.",
      coupon: null,
      discount: 0,
    };
  }

  const foodIds = getFoodIdsFromItems(items);
  const categoryIds = getCategoryIdsFromItems(items);

  if (!isFoodEligible(coupon, foodIds)) {
    return {
      valid: false,
      message: "This coupon is not valid for the selected items.",
      coupon: null,
      discount: 0,
    };
  }

  if (!isCategoryEligible(coupon, categoryIds)) {
    return {
      valid: false,
      message:
        "This coupon is not valid for the selected categories.",
      coupon: null,
      discount: 0,
    };
  }

  const discount = calculateDocumentDiscount(coupon, subtotal);

  return {
    valid: discount > 0,
    message:
      discount > 0
        ? "Coupon is valid."
        : "Coupon does not provide a discount for this order.",
    coupon: toSafeDiscount(coupon, "coupon"),
    discount,
  };
};

const getAvailableCoupons = async ({
  user,
  restaurantId,
  items = [],
  subtotal,
  limit = DEFAULT_LIMIT,
} = {}) => {
  const safeLimit = normalizeLimit(limit);

  const coupons = await Coupon.find({
    ...getOfferValidityFilter(),
  })
    .sort({
      featured: -1,
      createdAt: -1,
    })
    .limit(safeLimit * 2);

  const results = [];

  for (const coupon of coupons) {
    if (!isCurrentlyValid(coupon)) continue;

    if (
      getUsageRemaining(coupon) !== null &&
      getUsageRemaining(coupon) <= 0
    ) {
      continue;
    }

    if (!meetsMinimumOrderValue(coupon, subtotal)) {
      continue;
    }

    if (!isRestaurantEligible(coupon, restaurantId)) {
      continue;
    }

    const foodIds = getFoodIdsFromItems(items);
    const categoryIds = getCategoryIdsFromItems(items);

    if (!isFoodEligible(coupon, foodIds)) continue;
    if (!isCategoryEligible(coupon, categoryIds)) continue;

    const discount = calculateDocumentDiscount(
      coupon,
      subtotal
    );

    if (discount <= 0) continue;

    results.push({
      ...toSafeDiscount(coupon, "coupon"),
      calculatedDiscount: discount,
    });

    if (results.length >= safeLimit) {
      break;
    }
  }

  return {
    success: true,
    coupons: results,
    count: results.length,
  };
};

const validateOffer = async ({
  offerId,
  user,
  restaurantId,
  items = [],
  subtotal,
  deliveryFee = 0,
} = {}) => {
  const normalizedId = normalizeId(offerId);

  if (!normalizedId) {
    return {
      valid: false,
      message: "Valid offer ID is required.",
      offer: null,
      discount: 0,
    };
  }

  const offer = await Offer.findById(normalizedId);

  if (!offer) {
    return {
      valid: false,
      message: "Offer not found.",
      offer: null,
      discount: 0,
    };
  }

  if (!isCurrentlyValid(offer)) {
    return {
      valid: false,
      message: "This offer is not currently active.",
      offer: null,
      discount: 0,
    };
  }

  if (getUsageRemaining(offer) === 0) {
    return {
      valid: false,
      message: "This offer has reached its usage limit.",
      offer: null,
      discount: 0,
    };
  }

  const userId = getUserId(user);

  if (
    typeof offer.isUserEligible === "function" &&
    userId
  ) {
    const eligible = offer.isUserEligible(userId);

    if (!eligible) {
      return {
        valid: false,
        message: "You are not eligible for this offer.",
        offer: null,
        discount: 0,
      };
    }
  }

  if (!meetsMinimumOrderValue(offer, subtotal)) {
    return {
      valid: false,
      message: `Minimum order value is ₹${getMinimumOrderValue(
        offer
      )}.`,
      offer: null,
      discount: 0,
    };
  }

  if (!isRestaurantEligible(offer, restaurantId)) {
    return {
      valid: false,
      message: "This offer is not valid for this restaurant.",
      offer: null,
      discount: 0,
    };
  }

  const foodIds = getFoodIdsFromItems(items);
  const categoryIds = getCategoryIdsFromItems(items);

  if (!isFoodEligible(offer, foodIds)) {
    return {
      valid: false,
      message: "This offer is not valid for the selected items.",
      offer: null,
      discount: 0,
    };
  }

  if (!isCategoryEligible(offer, categoryIds)) {
    return {
      valid: false,
      message:
        "This offer is not valid for the selected categories.",
      offer: null,
      discount: 0,
    };
  }

  const discount = calculateDocumentDiscount(
    offer,
    subtotal,
    deliveryFee
  );

  return {
    valid: discount > 0,
    message:
      discount > 0
        ? "Offer is valid."
        : "Offer does not apply to this order.",
    offer: toSafeDiscount(offer, "offer"),
    discount,
  };
};

const getAvailableOffers = async ({
  user,
  restaurantId,
  items = [],
  subtotal,
  deliveryFee = 0,
  limit = DEFAULT_LIMIT,
} = {}) => {
  const safeLimit = normalizeLimit(limit);

  const offers = await Offer.find({
    ...getOfferValidityFilter(),
  })
    .sort({
      featured: -1,
      priority: -1,
      createdAt: -1,
    })
    .limit(safeLimit * 2);

  const results = [];

  for (const offer of offers) {
    if (!isCurrentlyValid(offer)) continue;

    if (
      getUsageRemaining(offer) !== null &&
      getUsageRemaining(offer) <= 0
    ) {
      continue;
    }

    if (!meetsMinimumOrderValue(offer, subtotal)) {
      continue;
    }

    if (!isRestaurantEligible(offer, restaurantId)) {
      continue;
    }

    const foodIds = getFoodIdsFromItems(items);
    const categoryIds = getCategoryIdsFromItems(items);

    if (!isFoodEligible(offer, foodIds)) continue;
    if (!isCategoryEligible(offer, categoryIds)) continue;

    const discount = calculateDocumentDiscount(
      offer,
      subtotal,
      deliveryFee
    );

    if (discount <= 0) continue;

    results.push({
      ...toSafeDiscount(offer, "offer"),
      calculatedDiscount: discount,
    });

    if (results.length >= safeLimit) {
      break;
    }
  }

  return {
    success: true,
    offers: results,
    count: results.length,
  };
};

const checkOffers = async ({
  user,
  restaurantId,
  items = [],
  subtotal,
  deliveryFee = 0,
  couponCode,
  offerId,
  limit = DEFAULT_LIMIT,
} = {}) => {
  const resolvedSubtotal =
    subtotal !== undefined && subtotal !== null
      ? Number(subtotal)
      : calculateSubtotal(items);

  const normalizedRestaurantId =
    normalizeId(restaurantId) ||
    getRestaurantIdFromItems(items);

  const result = {
    success: true,
    subtotal: Math.max(resolvedSubtotal, 0),
    coupons: [],
    offers: [],
    appliedCoupon: null,
    appliedOffer: null,
    bestDiscount: null,
  };

  if (couponCode) {
    const couponResult = await validateCoupon({
      code: couponCode,
      user,
      restaurantId: normalizedRestaurantId,
      items,
      subtotal: result.subtotal,
    });

    result.appliedCoupon = couponResult;
  } else {
    const couponsResult = await getAvailableCoupons({
      user,
      restaurantId: normalizedRestaurantId,
      items,
      subtotal: result.subtotal,
      limit,
    });

    result.coupons = couponsResult.coupons;
  }

  if (offerId) {
    const offerResult = await validateOffer({
      offerId,
      user,
      restaurantId: normalizedRestaurantId,
      items,
      subtotal: result.subtotal,
      deliveryFee,
    });

    result.appliedOffer = offerResult;
  } else {
    const offersResult = await getAvailableOffers({
      user,
      restaurantId: normalizedRestaurantId,
      items,
      subtotal: result.subtotal,
      deliveryFee,
      limit,
    });

    result.offers = offersResult.offers;
  }

  const candidates = [
    ...(result.coupons || []).map((coupon) => ({
      ...coupon,
      source: "coupon",
    })),
    ...(result.offers || []).map((offer) => ({
      ...offer,
      source: "offer",
    })),
  ];

  if (result.appliedCoupon?.valid) {
    candidates.push({
      ...result.appliedCoupon.coupon,
      calculatedDiscount: result.appliedCoupon.discount,
      source: "coupon",
    });
  }

  if (result.appliedOffer?.valid) {
    candidates.push({
      ...result.appliedOffer.offer,
      calculatedDiscount: result.appliedOffer.discount,
      source: "offer",
    });
  }

  candidates.sort(
    (a, b) =>
      Number(b.calculatedDiscount || 0) -
      Number(a.calculatedDiscount || 0)
  );

  if (candidates.length > 0) {
    const best = candidates[0];

    result.bestDiscount = {
      source: best.source,
      id: best.id || best._id,
      code: best.code || null,
      name: best.name || best.title || null,
      discount: Number(best.calculatedDiscount || 0),
    };
  }

  return result;
};

module.exports = {
  validateObjectId,
  normalizeLimit,
  normalizeCode,
  calculateSubtotal,
  getRestaurantIdFromItems,
  getFoodIdsFromItems,
  getCategoryIdsFromItems,
  isCurrentlyValid,
  getUsageRemaining,
  calculateDocumentDiscount,
  toSafeDiscount,
  validateCoupon,
  getAvailableCoupons,
  validateOffer,
  getAvailableOffers,
  checkOffers,
};