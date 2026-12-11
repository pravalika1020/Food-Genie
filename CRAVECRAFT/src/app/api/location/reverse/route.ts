import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const reverseSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

export interface ReverseGeocodeResult {
  latitude: number;
  longitude: number;
  area: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  formattedAddress: string | null;
  displayLabel: string;
  source: "google" | "nominatim" | "coordinates";
}

function buildCoordLabel(lat: number, lng: number): string {
  return `Live GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`reverse-geo:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many location requests. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = reverseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Valid latitude and longitude are required." },
        { status: 400 }
      );
    }

    const { lat, lng } = parsed.data;
    const googleKey =
      process.env.GOOGLE_MAPS_SERVER_API_KEY ||
      process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    // 1. Try Google Geocoding API if configured
    if (googleKey) {
      try {
        const res = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${googleKey}`,
          { signal: AbortSignal.timeout(4000) }
        );
        if (res.ok) {
          const data = await res.json();
          const first = data?.results?.[0];
          if (first) {
            const components: Array<{
              long_name: string;
              types: string[];
            }> = first.address_components ?? [];
            const findComp = (type: string) =>
              components.find((c) => c.types.includes(type))?.long_name ?? null;

            const area =
              findComp("sublocality_level_1") ||
              findComp("sublocality") ||
              findComp("neighborhood");
            const city =
              findComp("locality") ||
              findComp("administrative_area_level_2");
            const state = findComp("administrative_area_level_1");
            const pincode = findComp("postal_code");

            const displayLabel =
              city && area
                ? `${city} • ${area}`
                : city || first.formatted_address || buildCoordLabel(lat, lng);

            const payload: ReverseGeocodeResult = {
              latitude: lat,
              longitude: lng,
              area,
              city,
              state,
              pincode,
              formattedAddress: first.formatted_address ?? null,
              displayLabel,
              source: "google",
            };
            return NextResponse.json(payload);
          }
        }
      } catch {
        // Fall through to Nominatim / coordinates
      }
    }

    // 2. Try OpenStreetMap Nominatim when network allows
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1`,
        {
          headers: {
            "User-Agent": "CraveCraft-App/1.0",
            "Accept-Language": "en-IN,en",
          },
          signal: AbortSignal.timeout(4000),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const addr = data?.address ?? {};
        const area: string | null =
          addr.suburb ||
          addr.neighbourhood ||
          addr.city_district ||
          addr.town ||
          null;
        const city: string | null =
          addr.city || addr.town || addr.village || addr.state_district || null;
        const state: string | null = addr.state || null;
        const pincode: string | null = addr.postcode || null;
        const displayLabel =
          city && area
            ? `${city} • ${area}`
            : city || data.display_name || buildCoordLabel(lat, lng);

        const payload: ReverseGeocodeResult = {
          latitude: lat,
          longitude: lng,
          area,
          city,
          state,
          pincode,
          formattedAddress: data.display_name ?? null,
          displayLabel,
          source: "nominatim",
        };
        return NextResponse.json(payload);
      }
    } catch {
      // Offline or rate-limited — return real GPS coordinates honestly
    }

    const fallback: ReverseGeocodeResult = {
      latitude: lat,
      longitude: lng,
      area: null,
      city: null,
      state: null,
      pincode: null,
      formattedAddress: null,
      displayLabel: buildCoordLabel(lat, lng),
      source: "coordinates",
    };
    return NextResponse.json(fallback);
  } catch {
    return NextResponse.json(
      { error: "Failed to process live location." },
      { status: 500 }
    );
  }
}
