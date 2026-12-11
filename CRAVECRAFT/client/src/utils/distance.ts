export type Coordinates = {
  latitude: number;
  longitude: number;
};

const EARTH_RADIUS_KM = 6371;

export const calculateDistance = (
  point1: Coordinates,
  point2: Coordinates
): number => {
  const latitude1 =
    (point1.latitude * Math.PI) / 180;

  const latitude2 =
    (point2.latitude * Math.PI) / 180;

  const latitudeDifference =
    ((point2.latitude - point1.latitude) * Math.PI) / 180;

  const longitudeDifference =
    ((point2.longitude - point1.longitude) * Math.PI) /
    180;

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(latitude1) *
      Math.cos(latitude2) *
      Math.sin(longitudeDifference / 2) ** 2;

  const c =
    2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_KM * c;
};

export const calculateDistanceInMeters = (
  point1: Coordinates,
  point2: Coordinates
): number => {
  return calculateDistance(point1, point2) * 1000;
};

export const formatDistance = (
  distanceKm: number | null | undefined
): string => {
  if (
    distanceKm === null ||
    distanceKm === undefined ||
    Number.isNaN(distanceKm)
  ) {
    return "";
  }

  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m`;
  }

  if (distanceKm < 10) {
    return `${distanceKm.toFixed(1)} km`;
  }

  return `${Math.round(distanceKm)} km`;
};

export const formatDistanceInMeters = (
  distanceMeters: number | null | undefined
): string => {
  if (
    distanceMeters === null ||
    distanceMeters === undefined ||
    Number.isNaN(distanceMeters)
  ) {
    return "";
  }

  if (distanceMeters < 1000) {
    return `${Math.round(distanceMeters)} m`;
  }

  return formatDistance(distanceMeters / 1000);
};

export const isWithinRadius = (
  point1: Coordinates,
  point2: Coordinates,
  radiusKm: number
): boolean => {
  return calculateDistance(point1, point2) <= radiusKm;
};

export const getDistanceInKm = (
  latitude1: number,
  longitude1: number,
  latitude2: number,
  longitude2: number
): number => {
  return calculateDistance(
    {
      latitude: latitude1,
      longitude: longitude1,
    },
    {
      latitude: latitude2,
      longitude: longitude2,
    }
  );
};