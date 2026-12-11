/*
|--------------------------------------------------------------------------
| Calculate Distance Between Two Coordinates
|--------------------------------------------------------------------------
| Uses the Haversine formula to calculate the great-circle distance
| between two latitude/longitude points.
|
| Returns distance in kilometers.
|--------------------------------------------------------------------------
*/

const EARTH_RADIUS_KM = 6371;

/*
|--------------------------------------------------------------------------
| Validate Coordinates
|--------------------------------------------------------------------------
*/

const isValidCoordinate = (value, min, max) => {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= min &&
    value <= max
  );
};

/*
|--------------------------------------------------------------------------
| Calculate Distance
|--------------------------------------------------------------------------
*/

const calculateDistance = (
  latitude1,
  longitude1,
  latitude2,
  longitude2
) => {
  if (
    !isValidCoordinate(latitude1, -90, 90) ||
    !isValidCoordinate(latitude2, -90, 90) ||
    !isValidCoordinate(longitude1, -180, 180) ||
    !isValidCoordinate(longitude2, -180, 180)
  ) {
    throw new Error(
      "Valid latitude and longitude coordinates are required."
    );
  }

  const lat1 = (latitude1 * Math.PI) / 180;
  const lat2 = (latitude2 * Math.PI) / 180;

  const deltaLatitude =
    ((latitude2 - latitude1) * Math.PI) / 180;

  const deltaLongitude =
    ((longitude2 - longitude1) * Math.PI) / 180;

  const a =
    Math.sin(deltaLatitude / 2) ** 2 +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(deltaLongitude / 2) ** 2;

  const clampedA = Math.min(
    1,
    Math.max(0, a)
  );

  const centralAngle =
    2 * Math.atan2(
      Math.sqrt(clampedA),
      Math.sqrt(1 - clampedA)
    );

  return EARTH_RADIUS_KM * centralAngle;
};

/*
|--------------------------------------------------------------------------
| Calculate Distance From GeoJSON Points
|--------------------------------------------------------------------------
|
| GeoJSON format:
| {
|   type: "Point",
|   coordinates: [longitude, latitude]
| }
|
|--------------------------------------------------------------------------
*/

const calculateDistanceBetweenPoints = (
  point1,
  point2
) => {
  if (
    !point1 ||
    !point2 ||
    !Array.isArray(point1.coordinates) ||
    !Array.isArray(point2.coordinates)
  ) {
    throw new Error(
      "Valid GeoJSON points are required."
    );
  }

  const [longitude1, latitude1] =
    point1.coordinates;

  const [longitude2, latitude2] =
    point2.coordinates;

  return calculateDistance(
    latitude1,
    longitude1,
    latitude2,
    longitude2
  );
};

/*
|--------------------------------------------------------------------------
| Check Delivery Distance
|--------------------------------------------------------------------------
*/

const isWithinDistance = (
  latitude1,
  longitude1,
  latitude2,
  longitude2,
  maximumDistanceKm
) => {
  if (
    !Number.isFinite(maximumDistanceKm) ||
    maximumDistanceKm < 0
  ) {
    throw new Error(
      "A valid maximum distance is required."
    );
  }

  const distance = calculateDistance(
    latitude1,
    longitude1,
    latitude2,
    longitude2
  );

  return distance <= maximumDistanceKm;
};

/*
|--------------------------------------------------------------------------
| Format Distance
|--------------------------------------------------------------------------
*/

const formatDistance = (distanceKm) => {
  if (!Number.isFinite(distanceKm)) {
    return null;
  }

  if (distanceKm < 1) {
    return `${Math.round(
      distanceKm * 1000
    )} m`;
  }

  return `${distanceKm.toFixed(1)} km`;
};

/*
|--------------------------------------------------------------------------
| Exports
|--------------------------------------------------------------------------
*/

module.exports = {
  EARTH_RADIUS_KM,
  calculateDistance,
  calculateDistanceBetweenPoints,
  isWithinDistance,
  formatDistance,
};