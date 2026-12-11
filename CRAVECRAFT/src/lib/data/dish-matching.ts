import type { FoodItem, Restaurant } from "@/types/domain";
import { extractCityFromLocation } from "@/lib/locations/india";

const PINCODE_PREFIX_CITY: Array<{ prefix: string; city: string }> = [
  { prefix: "500", city: "Hyderabad" },
  { prefix: "501", city: "Hyderabad" },
  { prefix: "502", city: "Hyderabad" },
  { prefix: "503", city: "Nizamabad" },
  { prefix: "505", city: "Karimnagar" },
  { prefix: "506", city: "Warangal" },
  { prefix: "507", city: "Khammam" },
  { prefix: "508", city: "Nalgonda" },
  { prefix: "515", city: "Anantapur" },
  { prefix: "516", city: "Kadapa" },
  { prefix: "517", city: "Tirupati" },
  { prefix: "518", city: "Kurnool" },
  { prefix: "520", city: "Vijayawada" },
  { prefix: "521", city: "Vijayawada" },
  { prefix: "522", city: "Guntur" },
  { prefix: "524", city: "Nellore" },
  { prefix: "530", city: "Visakhapatnam" },
  { prefix: "531", city: "Visakhapatnam" },
  { prefix: "533", city: "Rajahmundry" },
  { prefix: "560", city: "Bengaluru" },
  { prefix: "600", city: "Chennai" },
  { prefix: "400", city: "Mumbai" },
  { prefix: "411", city: "Pune" },
  { prefix: "110", city: "Delhi" },
  { prefix: "700", city: "Kolkata" },
  { prefix: "302", city: "Jaipur" },
  { prefix: "380", city: "Ahmedabad" },
  { prefix: "682", city: "Kochi" },
  { prefix: "800", city: "Patna" },
];

export function resolveLocationCity(
  locationArea: string,
  liveCity?: string | null
): string | null {
  const trimmed = locationArea.trim();
  if (!trimmed || trimmed.toLowerCase() === "all india") {
    return null;
  }

  const pinMatch = trimmed.match(/\b([1-9]\d{5})\b/);
  if (pinMatch) {
    const pin = pinMatch[1];
    const hit = PINCODE_PREFIX_CITY.find((p) => pin.startsWith(p.prefix));
    if (hit) return hit.city;
  }

  const fromLabel = extractCityFromLocation(trimmed);
  if (fromLabel && fromLabel.toLowerCase() !== "pincode") {
    const commaClean = fromLabel.split(",")[0]?.trim() || fromLabel;
    if (commaClean.toLowerCase() === "delhi ncr") return "Delhi";
    if (commaClean.toLowerCase() === "bangalore") return "Bengaluru";
    if (commaClean.toLowerCase() === "vizag") return "Visakhapatnam";
    return commaClean;
  }

  if (liveCity && liveCity.trim() && liveCity.toLowerCase() !== "all india") {
    return liveCity.trim();
  }
  return null;
}

const DISH_KEYWORDS = [
  "butter chicken",
  "chicken biryani",
  "egg biryani",
  "fry-piece biryani",
  "fry piece",
  "masala dosa",
  "gulab jamun",
  "mango lassi",
  "cold coffee",
  "masala chai",
  "chocolate cake",
  "biryani",
  "pulao",
  "pulav",
  "dosa",
  "pesarattu",
  "idli",
  "vada",
  "tikka",
  "paneer",
  "chicken",
  "mutton",
  "thali",
  "meals",
  "sangati",
  "mudde",
  "millet",
  "ragi",
  "pongal",
  "upma",
  "samosa",
  "punugulu",
  "bajji",
  "momos",
  "noodles",
  "pizza",
  "burger",
  "rasmalai",
  "jalebi",
  "kaja",
  "lassi",
  "chai",
  "coffee",
  "cake",
  "pastry",
  "sundae",
  "ice cream",
  "parotta",
  "kulcha",
  "dal",
  "poha",
  "litti",
  "misal",
  "roll",
  "kathi",
];

function extractDishSignatures(name: string): string[] {
  const lower = name.toLowerCase();
  const hits = DISH_KEYWORDS.filter((kw) => lower.includes(kw));
  if (hits.length > 0) return hits;

  const stop = new Set([
    "special",
    "royal",
    "classic",
    "crispy",
    "spicy",
    "fresh",
    "hot",
    "mini",
    "grand",
    "homestyle",
    "combo",
    "box",
    "plate",
    "pcs",
    "bowl",
    "warm",
    "chilled",
    "style",
    "and",
    "with",
  ]);
  return lower
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stop.has(w))
    .slice(0, 3);
}

export interface DishHotelMatch {
  restaurant: Restaurant;
  dish: FoodItem;
  matchScore: number;
  isSameItem: boolean;
  isInPreferredCity: boolean;
}

/**
 * Finds all approved open hotels/restaurants preparing the selected dish or closest equivalent
 * across the platform, grouped cleanly by hotel and sorted with local city + exact matches first.
 */
export function findHotelsPreparingDish(
  targetItem: FoodItem,
  allItems: FoodItem[],
  allRestaurants: Restaurant[],
  preferredCity?: string | null
): DishHotelMatch[] {
  const restMap = new Map(
    allRestaurants
      .filter((r) => r.isApproved && r.isOpen)
      .map((r) => [r.id, r])
  );
  const signatures = extractDishSignatures(targetItem.name);
  const cityLower = preferredCity?.trim().toLowerCase() || "";

  const bestPerRestaurant = new Map<string, DishHotelMatch>();

  for (const candidate of allItems) {
    if (!candidate.isAvailable) continue;
    const rest = restMap.get(candidate.restaurantId);
    if (!rest) continue;

    const text = `${candidate.name} ${candidate.description}`.toLowerCase();
    let keywordScore = 0;
    for (let i = 0; i < signatures.length; i++) {
      if (text.includes(signatures[i])) {
        keywordScore += i === 0 ? 40 : 22;
      }
    }

    const sameCategory = candidate.categoryId === targetItem.categoryId;
    if (keywordScore === 0 && !sameCategory) continue;

    const score =
      (candidate.id === targetItem.id ? 500 : 0) +
      keywordScore +
      (sameCategory ? 20 : 0) +
      (candidate.dietaryType === targetItem.dietaryType ? 12 : 0) +
      candidate.rating * 3;

    const existing = bestPerRestaurant.get(rest.id);
    if (!existing || score > existing.matchScore) {
      const isInPreferredCity = Boolean(
        cityLower && rest.city.toLowerCase().includes(cityLower)
      );
      bestPerRestaurant.set(rest.id, {
        restaurant: rest,
        dish: candidate,
        matchScore: score,
        isSameItem: candidate.id === targetItem.id,
        isInPreferredCity,
      });
    }
  }

  return Array.from(bestPerRestaurant.values()).sort((a, b) => {
    if (a.isSameItem !== b.isSameItem) return a.isSameItem ? -1 : 1;
    if (a.isInPreferredCity !== b.isInPreferredCity) {
      return a.isInPreferredCity ? -1 : 1;
    }
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    return b.restaurant.rating - a.restaurant.rating;
  });
}

export interface SearchRestaurantMatch {
  restaurant: Restaurant;
  matchedDishCount: number;
  sampleDishes: FoodItem[];
}

/**
 * Finds all approved open hotels matching a food search, category, or city.
 */
export function findRestaurantsPreparingSearch(options: {
  query?: string;
  matchedItems: FoodItem[];
  allRestaurants: Restaurant[];
  city?: string | null;
}): SearchRestaurantMatch[] {
  const restDishes = new Map<string, FoodItem[]>();
  for (const item of options.matchedItems) {
    const arr = restDishes.get(item.restaurantId) ?? [];
    arr.push(item);
    restDishes.set(item.restaurantId, arr);
  }

  const cityLower = options.city?.trim().toLowerCase() || "";
  const queryLower = options.query?.trim().toLowerCase() || "";

  const matches: SearchRestaurantMatch[] = [];
  for (const rest of options.allRestaurants) {
    if (!rest.isApproved || !rest.isOpen) continue;
    if (
      cityLower &&
      cityLower !== "all" &&
      cityLower !== "all india" &&
      !rest.city.toLowerCase().includes(cityLower)
    ) {
      continue;
    }

    const dishes = restDishes.get(rest.id) ?? [];
    const directRestMatch =
      queryLower.length > 0 &&
      (rest.name.toLowerCase().includes(queryLower) ||
        rest.area.toLowerCase().includes(queryLower) ||
        rest.cuisines.some((c) => c.toLowerCase().includes(queryLower)));

    if (dishes.length === 0 && !directRestMatch) continue;

    matches.push({
      restaurant: rest,
      matchedDishCount: dishes.length,
      sampleDishes: dishes.slice(0, 3),
    });
  }

  matches.sort((a, b) => {
    if (b.matchedDishCount !== a.matchedDishCount) {
      return b.matchedDishCount - a.matchedDishCount;
    }
    return b.restaurant.rating - a.restaurant.rating;
  });

  return matches;
}

/**
 * Returns dishes famous in a chosen or detected location, mixing the city's
 * signature hotel specialties with authentic regional dishes from the 1,200-item catalog,
 * keeping variety across distinct bases before repeating variants.
 */
export function getFamousDishesForCity(
  city: string,
  allItems: FoodItem[],
  allRestaurants: Restaurant[],
  limit = 16
): FoodItem[] {
  const cityLower = city.trim().toLowerCase();
  if (!cityLower || cityLower === "all india") {
    return allItems.filter((i) => i.isAvailable && !i.isCatalogVariant).slice(0, limit);
  }

  const restMap = new Map(
    allRestaurants
      .filter((r) => r.isApproved && r.isOpen)
      .map((r) => [r.id, r])
  );

  const candidates = allItems.filter((item) => {
    if (!item.isAvailable) return false;
    const rest = restMap.get(item.restaurantId);
    if (!rest) return false;
    const inHotelCity = rest.city.toLowerCase().includes(cityLower);
    const inFamousList = Boolean(
      item.famousCities?.some((fc) => fc.toLowerCase().includes(cityLower))
    );
    return inHotelCity || inFamousList;
  });

  // Score by: local hotel in city > flagship signature dish > recommended regional variant > rating
  const scored = candidates.map((item) => {
    const rest = restMap.get(item.restaurantId);
    const inHotelCity = rest?.city.toLowerCase().includes(cityLower) ? 1 : 0;
    const inFamousList = item.famousCities?.some((fc) =>
      fc.toLowerCase().includes(cityLower)
    )
      ? 1
      : 0;
    const isSignature = !item.isCatalogVariant ? 1 : 0;
    const isFlagshipVariant = item.isCatalogVariant && item.isRecommended ? 1 : 0;

    const score =
      inHotelCity * 100 +
      inFamousList * 70 +
      isSignature * 60 +
      isFlagshipVariant * 30 +
      item.rating * 5;
    return { item, score };
  });

  scored.sort((a, b) => b.score - a.score);

  // Deduplicate similar 1,200-item catalog base suffixes when curating famous location picks
  const picked: FoodItem[] = [];
  const seenBaseSignatures = new Set<string>();

  for (const { item } of scored) {
    if (item.isCatalogVariant) {
      const sig = extractDishSignatures(item.name)[0] ?? item.categoryId;
      if (seenBaseSignatures.has(sig)) continue;
      seenBaseSignatures.add(sig);
    }
    picked.push(item);
    if (picked.length >= limit) break;
  }

  if (picked.length < limit) {
    const pickedIds = new Set(picked.map((p) => p.id));
    for (const { item } of scored) {
      if (pickedIds.has(item.id)) continue;
      picked.push(item);
      if (picked.length >= limit) break;
    }
  }

  return picked;
}
