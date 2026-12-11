import { describe, expect, it } from "vitest";
import {
  ALL_INDIA_LABEL,
  extractCityFromLocation,
  INDIAN_STATES,
  isValidIndianPincode,
  PAN_INDIA_CITIES,
} from "@/lib/locations/india";
import { listRestaurants, searchFoodItems } from "@/lib/data/catalog-repo";
import { resetDemoDb } from "@/lib/data/demo-store";
import { POST as reverseGeocode } from "@/app/api/location/reverse/route";

describe("Pan-India Location System", () => {
  it("provides Pan-India states, regions, and city hubs", () => {
    expect(INDIAN_STATES.length).toBeGreaterThanOrEqual(28);
    expect(PAN_INDIA_CITIES.length).toBeGreaterThanOrEqual(15);

    const regions = new Set(PAN_INDIA_CITIES.map((c) => c.region));
    expect(regions.has("North")).toBe(true);
    expect(regions.has("South")).toBe(true);
    expect(regions.has("West")).toBe(true);
    expect(regions.has("East")).toBe(true);
    expect(regions.has("Central")).toBe(true);
    expect(regions.has("Northeast")).toBe(true);
  });

  it("validates 6-digit Indian pincodes and extracts cities cleanly", () => {
    expect(isValidIndianPincode("400001")).toBe(true);
    expect(isValidIndianPincode("110001")).toBe(true);
    expect(isValidIndianPincode("012345")).toBe(false);
    expect(isValidIndianPincode("12345")).toBe(false);

    expect(extractCityFromLocation(ALL_INDIA_LABEL)).toBeNull();
    expect(extractCityFromLocation("Mumbai • Bandra West")).toBe("Mumbai");
    expect(extractCityFromLocation("500032")).toBeNull();
  });

  it("filters restaurants across all 19 Pan-India cities including Kadapa with available items", async () => {
    resetDemoDb();
    const all = await listRestaurants();
    expect(all.length).toBeGreaterThanOrEqual(22);

    for (const city of ["Mumbai", "Hyderabad", "Kolkata", "Guwahati", "Jaipur", "Kochi", "Kadapa"]) {
      const filtered = await listRestaurants({ city });
      expect(filtered.some((r) => r.city === city)).toBe(true);
      expect(filtered.every((r) => r.city === city)).toBe(true);
    }

    const kadapaRestaurants = await listRestaurants({ city: "Kadapa" });
    expect(kadapaRestaurants.length).toBeGreaterThanOrEqual(6);
    for (const rest of kadapaRestaurants) {
      const menu = await searchFoodItems({ restaurantId: rest.id, onlyAvailable: true });
      expect(menu.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("validates coordinates and returns real coordinate fallback when reverse geocoding offline", async () => {
    const badReq = new Request("http://localhost/api/location/reverse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lat: 200, lng: 77 }),
    });
    const badRes = await reverseGeocode(badReq);
    expect(badRes.status).toBe(400);

    const goodReq = new Request("http://localhost/api/location/reverse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lat: 19.076, lng: 72.8777 }),
    });
    const goodRes = await reverseGeocode(goodReq);
    expect(goodRes.status).toBe(200);
    const json = await goodRes.json();
    expect(json.latitude).toBe(19.076);
    expect(json.longitude).toBe(72.8777);
    expect(typeof json.displayLabel).toBe("string");
  });
});
