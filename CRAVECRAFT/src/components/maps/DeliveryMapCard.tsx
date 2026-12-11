"use client";

import React from "react";
import { MapPin, Navigation } from "lucide-react";

interface DeliveryMapCardProps {
  pickupLabel: string;
  pickupAddress: string;
  dropLabel: string;
  dropAddress: string;
  dropLatitude?: number | null;
  dropLongitude?: number | null;
  riderLatitude?: number | null;
  riderLongitude?: number | null;
}

/**
 * Integrates with Google Maps when NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is available.
 * Never fabricates live rider coordinates when permissions or API key are absent.
 */
export function DeliveryMapCard({
  pickupLabel,
  pickupAddress,
  dropLabel,
  dropAddress,
  dropLatitude,
  dropLongitude,
  riderLatitude,
  riderLongitude,
}: DeliveryMapCardProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const hasRealRiderCoords =
    typeof riderLatitude === "number" && typeof riderLongitude === "number";
  const hasDropCoords =
    typeof dropLatitude === "number" && typeof dropLongitude === "number";

  const mapQuery = hasRealRiderCoords
    ? `${riderLatitude},${riderLongitude}`
    : hasDropCoords
    ? `${dropLatitude},${dropLongitude}`
    : encodeURIComponent(dropAddress);

  return (
    <div className="cc-card overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 bg-[#EFF6FF] px-4 py-3">
        <div className="flex items-center gap-2">
          <Navigation className="h-4 w-4 text-[#155EEF]" />
          <h3 className="text-sm font-bold text-[#102A56]">
            Route & Delivery Information
          </h3>
        </div>
        <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#155EEF]">
          {hasRealRiderCoords && apiKey
            ? "Live GPS Active"
            : "Address Route Overview"}
        </span>
      </div>

      {apiKey ? (
        <div className="h-56 w-full bg-slate-100">
          <iframe
            title="Delivery Route Map"
            width="100%"
            height="100%"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={`https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${mapQuery}`}
            className="border-0"
          />
        </div>
      ) : (
        <div className="bg-slate-50 px-4 py-5 text-xs text-slate-600 border-b border-slate-100">
          <p className="font-semibold text-[#102A56]">
            Map preview fallback (Google Maps API key not configured)
          </p>
          <p className="mt-1">
            Live map tracking is shown only when a valid Google Maps key and
            delivery partner location permissions are enabled. Order status
            updates below remain real-time.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">
        <div className="flex items-start gap-2.5">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#155EEF]" />
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
              Pickup • {pickupLabel}
            </p>
            <p className="mt-0.5 text-sm font-medium text-[#172554]">
              {pickupAddress}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
              Drop • {dropLabel}
            </p>
            <p className="mt-0.5 text-sm font-medium text-[#172554]">
              {dropAddress}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
