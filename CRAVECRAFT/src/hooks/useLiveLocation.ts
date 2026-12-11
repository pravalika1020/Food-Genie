"use client";

import { useCallback, useRef, useState } from "react";
import type { ReverseGeocodeResult } from "@/app/api/location/reverse/route";

export function formatGeolocationError(err: GeolocationPositionError): string {
  switch (err.code) {
    case err.PERMISSION_DENIED:
      return "Location permission denied. Please allow location access in your browser or choose a city manually.";
    case err.POSITION_UNAVAILABLE:
      return "Live GPS position is currently unavailable on this device.";
    case err.TIMEOUT:
      return "Location detection timed out. Please try again.";
    default:
      return "Could not detect live location.";
  }
}

export function useLiveLocation() {
  const [detecting, setDetecting] = useState(false);
  const [watching, setWatching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const reverseCoords = useCallback(
    async (lat: number, lng: number): Promise<ReverseGeocodeResult> => {
      const res = await fetch("/api/location/reverse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lat, lng }),
      });
      if (!res.ok) {
        return {
          latitude: lat,
          longitude: lng,
          area: null,
          city: null,
          state: null,
          pincode: null,
          formattedAddress: null,
          displayLabel: `Live GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
          source: "coordinates",
        };
      }
      return (await res.json()) as ReverseGeocodeResult;
    },
    []
  );

  const detectOnce = useCallback((): Promise<ReverseGeocodeResult | null> => {
    setError(null);
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setError("Geolocation is not supported in this browser.");
      return Promise.resolve(null);
    }

    setDetecting(true);
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const result = await reverseCoords(
              pos.coords.latitude,
              pos.coords.longitude
            );
            resolve(result);
          } catch {
            setError("Failed to resolve coordinates.");
            resolve(null);
          } finally {
            setDetecting(false);
          }
        },
        (geoErr) => {
          setError(formatGeolocationError(geoErr));
          setDetecting(false);
          resolve(null);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 30000,
        }
      );
    });
  }, [reverseCoords]);

  const stopWatching = useCallback(() => {
    if (
      typeof window !== "undefined" &&
      "geolocation" in navigator &&
      watchIdRef.current !== null
    ) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setWatching(false);
  }, []);

  const startWatching = useCallback(
    (onUpdate: (coords: { latitude: number; longitude: number }) => void) => {
      setError(null);
      if (typeof window === "undefined" || !("geolocation" in navigator)) {
        setError("Geolocation is not supported in this browser.");
        return;
      }
      stopWatching();
      setWatching(true);
      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          onUpdate({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        },
        (geoErr) => {
          setError(formatGeolocationError(geoErr));
          stopWatching();
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
        }
      );
    },
    [stopWatching]
  );

  return {
    detecting,
    watching,
    error,
    detectOnce,
    startWatching,
    stopWatching,
  };
}
