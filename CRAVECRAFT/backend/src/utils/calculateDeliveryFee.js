const {
  calculateDistance,
} = require("./calculateDistance");

/*
|--------------------------------------------------------------------------
| CraveCraft Delivery Fee Configuration
|--------------------------------------------------------------------------
*/

const getNumberFromEnv = (
  name,
  fallback
) => {
  const value = Number(process.env[name]);

  return Number.isFinite(value)
    ? value
    : fallback;
};

const FREE_DELIVERY_THRESHOLD = getNumberFromEnv(
  "FREE_DELIVERY_THRESHOLD",
  99
);

const DEFAULT_DELIVERY_FEE = getNumberFromEnv(
  "DEFAULT_DELIVERY_FEE",
  30
);

const MAX_FREE_DELIVERY_DISTANCE_KM =
  getNumberFromEnv(
    "MAX_FREE_DELIVERY_DISTANCE_KM",
    5
);

/*
|--------------------------------------------------------------------------
| Calculate Delivery Fee
|--------------------------------------------------------------------------
|
| Business rules:
|
| 1. Orders >= ₹99 receive free delivery.
| 2. Free delivery applies within the configured service distance.
| 3. Orders below ₹99 use the configured base delivery fee.
| 4. An explicitly supplied delivery fee can be used by trusted
|    server-side callers when required.
|
|--------------------------------------------------------------------------
*/

const calculateDeliveryFee = ({
  subtotal = 0,
  distanceKm = null,
  restaurantLocation = null,
  deliveryLocation = null,
  baseDeliveryFee = DEFAULT_DELIVERY_FEE,
  freeDeliveryThreshold =
    FREE_DELIVERY_THRESHOLD,
  maxFreeDeliveryDistanceKm =
    MAX_FREE_DELIVERY_DISTANCE_KM,
} = {}) => {
  const normalizedSubtotal = Number(subtotal);
  const normalizedBaseFee =
    Number(baseDeliveryFee);

  if (
    !Number.isFinite(normalizedSubtotal) ||
    normalizedSubtotal < 0
  ) {
    throw new Error(
      "A valid subtotal is required."
    );
  }

  if (
    !Number.isFinite(normalizedBaseFee) ||
    normalizedBaseFee < 0
  ) {
    throw new Error(
      "A valid base delivery fee is required."
    );
  }

  let calculatedDistanceKm = distanceKm;

  /*
  |--------------------------------------------------------------------------
  | Calculate distance when GeoJSON locations are supplied
  |--------------------------------------------------------------------------
  */

  if (
    calculatedDistanceKm === null &&
    restaurantLocation &&
    deliveryLocation
  ) {
    calculatedDistanceKm =
      calculateDistance(
        restaurantLocation.coordinates[1],
        restaurantLocation.coordinates[0],
        deliveryLocation.coordinates[1],
        deliveryLocation.coordinates[0]
      );
  }

  if (
    calculatedDistanceKm !== null &&
    (!Number.isFinite(
      Number(calculatedDistanceKm)
    ) ||
      Number(calculatedDistanceKm) < 0)
  ) {
    throw new Error(
      "Invalid delivery distance."
    );
  }

  calculatedDistanceKm =
    calculatedDistanceKm === null
      ? null
      : Number(calculatedDistanceKm);

  /*
  |--------------------------------------------------------------------------
  | Free delivery
  |--------------------------------------------------------------------------
  */

  const qualifiesByOrderValue =
    normalizedSubtotal >=
    Number(freeDeliveryThreshold);

  const qualifiesByDistance =
    calculatedDistanceKm === null ||
    calculatedDistanceKm <=
      Number(maxFreeDeliveryDistanceKm);

  if (
    qualifiesByOrderValue &&
    qualifiesByDistance
  ) {
    return {
      fee: 0,
      isFree: true,
      reason: "minimum_order_value",
      subtotal: normalizedSubtotal,
      distanceKm: calculatedDistanceKm,
      freeDeliveryThreshold:
        Number(freeDeliveryThreshold),
      maxFreeDeliveryDistanceKm:
        Number(maxFreeDeliveryDistanceKm),
    };
  }

  /*
  |--------------------------------------------------------------------------
  | Standard delivery
  |--------------------------------------------------------------------------
  */

  return {
    fee: Number(
      normalizedBaseFee.toFixed(2)
    ),
    isFree: false,
    reason: qualifiesByOrderValue
      ? "distance_limit"
      : "minimum_order_not_met",
    subtotal: normalizedSubtotal,
    distanceKm: calculatedDistanceKm,
    freeDeliveryThreshold:
      Number(freeDeliveryThreshold),
    maxFreeDeliveryDistanceKm:
      Number(maxFreeDeliveryDistanceKm),
  };
};

/*
|--------------------------------------------------------------------------
| Simple Fee Helper
|--------------------------------------------------------------------------
*/

const getDeliveryFee = (
  subtotal,
  distanceKm = null
) => {
  return calculateDeliveryFee({
    subtotal,
    distanceKm,
  }).fee;
};

/*
|--------------------------------------------------------------------------
| Free Delivery Check
|--------------------------------------------------------------------------
*/

const qualifiesForFreeDelivery = (
  subtotal,
  distanceKm = null
) => {
  const result = calculateDeliveryFee({
    subtotal,
    distanceKm,
  });

  return result.isFree;
};

/*
|--------------------------------------------------------------------------
| Delivery Serviceability Check
|--------------------------------------------------------------------------
*/

const isDeliveryServiceable = (
  distanceKm,
  maximumDistanceKm =
    MAX_FREE_DELIVERY_DISTANCE_KM
) => {
  if (
    !Number.isFinite(Number(distanceKm)) ||
    Number(distanceKm) < 0
  ) {
    return false;
  }

  return (
    Number(distanceKm) <=
    Number(maximumDistanceKm)
  );
};

/*
|--------------------------------------------------------------------------
| Exports
|--------------------------------------------------------------------------
*/

module.exports = {
  FREE_DELIVERY_THRESHOLD,
  DEFAULT_DELIVERY_FEE,
  MAX_FREE_DELIVERY_DISTANCE_KM,
  calculateDeliveryFee,
  getDeliveryFee,
  qualifiesForFreeDelivery,
  isDeliveryServiceable,
};