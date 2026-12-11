import {
  Linking,
  PermissionsAndroid,
  Platform,
} from "react-native";

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface LocationResult {
  coordinates: Coordinates;
  timestamp: number;
}

export interface LocationPermissionResult {
  granted: boolean;
  message?: string;
}

export interface LocationTrackingOptions {
  enableHighAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
}

export type LocationUpdateCallback = (
  location: LocationResult,
) => void;

export type LocationErrorCallback = (
  error: Error,
) => void;

type LocationWatchId = number;

const DEFAULT_LOCATION: Coordinates = {
  latitude: 17.385,
  longitude: 78.4867,
};

let activeWatchId: LocationWatchId | null = null;

export async function requestLocationPermission(): Promise<LocationPermissionResult> {
  if (Platform.OS === "android") {
    try {
      const result =
        await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: "CraveCraft Location Permission",
            message:
              "CraveCraft needs your location to help you navigate to restaurants and customers.",
            buttonPositive: "Allow",
            buttonNegative: "Cancel",
          },
        );

      if (
        result ===
        PermissionsAndroid.RESULTS.GRANTED
      ) {
        return {
          granted: true,
        };
      }

      return {
        granted: false,
        message:
          "Location permission was not granted.",
      };
    } catch (error) {
      return {
        granted: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to request location permission.",
      };
    }
  }

  return {
    granted: true,
  };
}

export async function getCurrentLocation(): Promise<LocationResult> {
  const permission =
    await requestLocationPermission();

  if (!permission.granted) {
    throw new Error(
      permission.message ||
        "Location permission is required.",
    );
  }

  return new Promise<LocationResult>(
    (resolve, reject) => {
      if (
        typeof navigator === "undefined" ||
        !navigator.geolocation
      ) {
        reject(
          new Error(
            "Geolocation is not available on this device.",
          ),
        );
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            coordinates: {
              latitude:
                position.coords.latitude,
              longitude:
                position.coords.longitude,
            },
            timestamp:
              position.timestamp || Date.now(),
          });
        },
        (error) => {
          reject(
            new Error(
              error.message ||
                "Unable to get current location.",
            ),
          );
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
        },
      );
    },
  );
}

/**
 * Start continuous location tracking.
 *
 * Returns a cleanup function that stops
 * tracking when called.
 */
export async function startLocationTracking(
  onLocation: LocationUpdateCallback,
  onError?: LocationErrorCallback,
  options: LocationTrackingOptions = {},
): Promise<() => void> {
  if (
    typeof onLocation !== "function"
  ) {
    throw new Error(
      "onLocation callback is required.",
    );
  }

  const permission =
    await requestLocationPermission();

  if (!permission.granted) {
    const error = new Error(
      permission.message ||
        "Location permission is required.",
    );

    onError?.(error);

    throw error;
  }

  if (
    typeof navigator === "undefined" ||
    !navigator.geolocation
  ) {
    const error = new Error(
      "Geolocation is not available on this device.",
    );

    onError?.(error);

    throw error;
  }

  // Prevent multiple active watchers.
  stopLocationTracking();

  const {
    enableHighAccuracy = true,
    timeout = 15000,
    maximumAge = 5000,
  } = options;

  activeWatchId =
    navigator.geolocation.watchPosition(
      (position) => {
        onLocation({
          coordinates: {
            latitude:
              position.coords.latitude,
            longitude:
              position.coords.longitude,
          },
          timestamp:
            position.timestamp || Date.now(),
        });
      },
      (error) => {
        const locationError =
          new Error(
            error.message ||
              "Unable to track location.",
          );

        onError?.(locationError);
      },
      {
        enableHighAccuracy,
        timeout,
        maximumAge,
      },
    );

  return () => {
    stopLocationTracking();
  };
}

/**
 * Stop the currently active location watcher.
 */
export function stopLocationTracking(): void {
  if (
    activeWatchId !== null &&
    typeof navigator !== "undefined" &&
    navigator.geolocation
  ) {
    navigator.geolocation.clearWatch(
      activeWatchId,
    );

    activeWatchId = null;
  }
}

/**
 * Check whether location tracking
 * is currently active.
 */
export function isLocationTracking(): boolean {
  return activeWatchId !== null;
}

export function calculateDistance(
  first: Coordinates,
  second: Coordinates,
): number {
  const earthRadiusKm = 6371;

  const latitudeDifference =
    toRadians(
      second.latitude - first.latitude,
    );

  const longitudeDifference =
    toRadians(
      second.longitude - first.longitude,
    );

  const latitude1 =
    toRadians(first.latitude);

  const latitude2 =
    toRadians(second.latitude);

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(latitude1) *
      Math.cos(latitude2) *
      Math.sin(longitudeDifference / 2) ** 2;

  const c =
    2 *
    Math.atan2(
      Math.sqrt(a),
      Math.sqrt(1 - a),
    );

  return earthRadiusKm * c;
}

function toRadians(value: number): number {
  return (value * Math.PI) / 180;
}

export function formatDistance(
  distanceKm: number,
): string {
  if (!Number.isFinite(distanceKm)) {
    return "0 km";
  }

  if (distanceKm < 1) {
    return `${Math.round(
      distanceKm * 1000,
    )} m`;
  }

  return `${distanceKm.toFixed(1)} km`;
}

export function getDefaultLocation(): Coordinates {
  return {
    ...DEFAULT_LOCATION,
  };
}

export function openLocationInMaps(
  coordinates: Coordinates,
): Promise<void> {
  const {
    latitude,
    longitude,
  } = coordinates;

  const url =
    Platform.OS === "ios"
      ? `maps://?ll=${latitude},${longitude}`
      : `geo:${latitude},${longitude}?q=${latitude},${longitude}`;

  return Linking.openURL(url);
}

export function openDirectionsInMaps(
  destination: Coordinates,
  origin?: Coordinates,
): Promise<void> {
  const {
    latitude,
    longitude,
  } = destination;

  let url: string;

  if (origin) {
    url =
      `https://www.google.com/maps/dir/?api=1` +
      `&origin=${origin.latitude},${origin.longitude}` +
      `&destination=${latitude},${longitude}` +
      `&travelmode=driving`;
  } else {
    url =
      `https://www.google.com/maps/dir/?api=1` +
      `&destination=${latitude},${longitude}` +
      `&travelmode=driving`;
  }

  return Linking.openURL(url);
}

const locationService = {
  requestLocationPermission,
  getCurrentLocation,
  startLocationTracking,
  stopLocationTracking,
  isLocationTracking,
  calculateDistance,
  formatDistance,
  getDefaultLocation,
  openLocationInMaps,
  openDirectionsInMaps,
};

export default locationService;