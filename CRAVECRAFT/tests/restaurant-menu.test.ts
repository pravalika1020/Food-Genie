import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { listRestaurants, searchFoodItems } from "@/lib/data/catalog-repo";
import { getDemoDb, persistDemoDb } from "@/lib/data/demo-store";
import { askCraveAI } from "@/lib/ai/crave-ai";
import {
  findHotelsPreparingDish,
  findRestaurantsPreparingSearch,
  resolveLocationCity,
} from "@/lib/data/dish-matching";

describe("Restaurant Hotel Menu Display & AP/Telangana Catalog", () => {
  it("gives every restaurant across India (54+ hotels) at least 3 available items", async () => {
    const restaurants = await listRestaurants();
    expect(restaurants.length).toBeGreaterThanOrEqual(54);

    for (const rest of restaurants) {
      const availableItems = await searchFoodItems({
        restaurantId: rest.id,
        onlyAvailable: true,
      });
      expect(availableItems.length).toBeGreaterThanOrEqual(3);
      for (const item of availableItems) {
        expect(item.restaurantId).toBe(rest.id);
        expect(item.isAvailable).toBe(true);
      }
    }
  });

  it("filters hotels cleanly across all major Andhra Pradesh and Telangana cities", async () => {
    const apHotels = await listRestaurants({ state: "Andhra Pradesh" });
    const tsHotels = await listRestaurants({ state: "Telangana" });

    expect(apHotels.length).toBeGreaterThanOrEqual(21);
    expect(tsHotels.length).toBeGreaterThanOrEqual(11);

    const apCities = new Set(apHotels.map((r) => r.city));
    for (const expectedCity of [
      "Visakhapatnam",
      "Vijayawada",
      "Tirupati",
      "Guntur",
      "Rajahmundry",
      "Kakinada",
      "Nellore",
      "Kurnool",
      "Anantapur",
      "Kadapa",
    ]) {
      expect(apCities.has(expectedCity)).toBe(true);
    }

    const tsCities = new Set(tsHotels.map((r) => r.city));
    for (const expectedCity of [
      "Hyderabad",
      "Warangal",
      "Nizamabad",
      "Karimnagar",
      "Khammam",
      "Nalgonda",
    ]) {
      expect(tsCities.has(expectedCity)).toBe(true);
    }
  });

  it("matches CraveAI natural-language queries for Andhra Pradesh and Telangana cities", async () => {
    const vijayawadaRes = await askCraveAI("Vijayawada spicy chicken pulao");
    expect(vijayawadaRes.recommendedItems.length).toBeGreaterThan(0);

    const warangalRes = await askCraveAI("Warangal biryani");
    expect(warangalRes.recommendedItems.length).toBeGreaterThan(0);
  });

  it("excludes unavailable items when fetching a hotel's available menu", async () => {
    const db = getDemoDb();
    const targetItem = db.foodItems[0];
    const targetRestId = targetItem.restaurantId;
    const originalAvailability = targetItem.isAvailable;

    try {
      targetItem.isAvailable = false;
      persistDemoDb(db);

      const availableMenu = await searchFoodItems({
        restaurantId: targetRestId,
        onlyAvailable: true,
      });
      expect(availableMenu.some((i) => i.id === targetItem.id)).toBe(false);
      for (const item of availableMenu) {
        expect(item.isAvailable).toBe(true);
        expect(item.restaurantId).toBe(targetRestId);
      }
    } finally {
      targetItem.isAvailable = originalAvailability;
      persistDemoDb(db);
    }
  });

  it("finds all hotels preparing a selected dish and resolves location cities accurately", async () => {
    expect(resolveLocationCity("All India")).toBeNull();
    expect(resolveLocationCity("Hyderabad, Telangana")).toBe("Hyderabad");
    expect(resolveLocationCity("Kadapa • Seven Roads")).toBe("Kadapa");
    expect(resolveLocationCity("Pincode • 516001")).toBe("Kadapa");

    const [restaurants, allItems] = await Promise.all([
      listRestaurants(),
      searchFoodItems({ onlyAvailable: true }),
    ]);

    const biryaniDish = allItems.find((i) =>
      i.name.toLowerCase().includes("chicken") &&
      i.name.toLowerCase().includes("biryani")
    );
    expect(biryaniDish).toBeDefined();
    if (!biryaniDish) return;

    const hotelsForBiryani = findHotelsPreparingDish(
      biryaniDish,
      allItems,
      restaurants,
      "Hyderabad"
    );
    expect(hotelsForBiryani.length).toBeGreaterThanOrEqual(5);
    expect(hotelsForBiryani[0].isSameItem).toBe(true);
    // All non-exact matches should prioritize preferred city first
    const nonSame = hotelsForBiryani.filter((h) => !h.isSameItem);
    expect(nonSame[0]?.isInPreferredCity).toBe(true);

    const kadapaBiryaniItems = await searchFoodItems({
      q: "biryani",
      city: "Kadapa",
      onlyAvailable: true,
    });
    const kadapaHotels = findRestaurantsPreparingSearch({
      query: "biryani",
      matchedItems: kadapaBiryaniItems,
      allRestaurants: restaurants,
      city: "Kadapa",
    });
    expect(kadapaHotels.length).toBeGreaterThanOrEqual(1);
    expect(
      kadapaHotels.every((h) => h.restaurant.city.toLowerCase().includes("kadapa"))
    ).toBe(true);
  });

  it("includes all 1,200 FD0001-FD1200 items hidden by default and reveals location-famous dishes when a city is selected", async () => {
    const allItems = await searchFoodItems({ onlyAvailable: true });
    const catalogCodes = allItems
      .map((i) => i.catalogCode)
      .filter((c): c is string => Boolean(c))
      .sort();
    expect(catalogCodes.length).toBe(1200);
    expect(catalogCodes[0]).toBe("FD0001");
    expect(catalogCodes[1199]).toBe("FD1200");

    // Default browse mode excludes catalog variants
    const defaultFeed = await searchFoodItems({
      onlyAvailable: true,
      includeCatalogVariants: false,
    });
    expect(defaultFeed.every((i) => !i.isCatalogVariant)).toBe(true);
    expect(defaultFeed.length).toBe(allItems.length - 1200);

    // Location-famous dishes when city is chosen/detected
    const vijFamous = await searchFoodItems({
      famousForCity: "Vijayawada",
      includeCatalogVariants: true,
      limit: 16,
    });
    expect(vijFamous.length).toBeGreaterThan(0);
    expect(
      vijFamous.some((i) => i.name.toLowerCase().includes("pesarattu") || i.name.toLowerCase().includes("punugulu"))
    ).toBe(true);

    const blrFamous = await searchFoodItems({
      famousForCity: "Bengaluru",
      includeCatalogVariants: true,
      limit: 16,
    });
    expect(
      blrFamous.some((i) =>
        /thatte idli|mysore masala|set dosa|rava idli|button idli/i.test(i.name)
      )
    ).toBe(true);
  });

  it("assigns a strictly unique local imageUrl to every dish (including duplicate dish names) with files present on disk", async () => {
    const allItems = await searchFoodItems({ onlyAvailable: false });
    expect(allItems.length).toBeGreaterThanOrEqual(1371);

    const seenUrls = new Set<string>();
    for (const item of allItems) {
      expect(item.imageUrl.startsWith("/images/dishes/unique/")).toBe(true);
      expect(seenUrls.has(item.imageUrl)).toBe(false);
      seenUrls.add(item.imageUrl);
    }
    expect(seenUrls.size).toBe(allItems.length);

    // Check duplicate-named dishes still have distinct imageUrls and exist on disk
    const burgers = allItems.filter(
      (i) => i.name.toLowerCase() === "peri-peri crispy chicken burger"
    );
    expect(burgers.length).toBe(2);
    expect(burgers[0].imageUrl).not.toBe(burgers[1].imageUrl);
    for (const b of burgers) {
      const diskPath = path.join(process.cwd(), "public", b.imageUrl.replace(/^\//, ""));
      expect(fs.existsSync(diskPath)).toBe(true);
    }
  });
});
