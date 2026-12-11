import OpenAI from "openai";
import type { Coupon, FoodItem, Restaurant } from "@/types/domain";
import { isOpenAIConfigured } from "@/lib/env";
import {
  getRestaurantById,
  listCoupons,
  listRestaurants,
  searchFoodItems,
} from "@/lib/data/catalog-repo";
import {
  calculateCouponDiscountPaise,
  calculateOrderPricing,
  DEFAULT_PRICING_SETTINGS,
  formatPaise,
} from "@/lib/pricing/calculator";

export type AiOrderingMode = "concierge" | "party" | "healthy" | "budget";

export interface TasteProfile {
  dietary?: "veg" | "non_veg" | "egg";
  spiceLevel?: "mild" | "medium" | "spicy";
  maxBudgetRupees?: number;
  healthyOnly?: boolean;
  avoidIngredients?: string[];
  favoriteCuisines?: string[];
  householdSize?: number;
  preferredCity?: string;
}

export interface AiCartContext {
  restaurantId?: string | null;
  restaurantName?: string | null;
  subtotalPaise?: number;
  items?: Array<{
    id: string;
    name: string;
    quantity: number;
    sellingPricePaise: number;
  }>;
}

export interface CustomerRequirements {
  city?: string;
  dietary?: "veg" | "non_veg" | "egg";
  maxBudgetRupees?: number;
  spiceLevel?: "mild" | "medium" | "spicy";
  guestCount?: number;
  cravings?: string[];
  mealType?: "breakfast" | "lunch" | "snacks" | "dinner" | "dessert";
  healthyOnly?: boolean;
  specialNotes?: string[];
  avoidIngredients?: string[];
}

export interface SuggestedMealCombo {
  restaurantId: string;
  restaurantName: string;
  items: FoodItem[];
  itemQuantities?: Record<string, number>;
  totalSellingPaise: number;
  couponCode?: string | null;
  couponSavingsPaise?: number;
  estimatedPayablePaise?: number;
  qualifiesFreeDelivery: boolean;
  reason: string;
}

export type AiOrderActionType =
  | "build_combo"
  | "add_items"
  | "optimize_free_delivery"
  | "apply_coupon"
  | "checkout_ready";

export interface SuggestedOrderAction {
  type: AiOrderActionType;
  title: string;
  description: string;
  restaurantId?: string;
  restaurantName?: string;
  items: Array<{ item: FoodItem; quantity: number }>;
  couponCode?: string | null;
  couponSavingsPaise?: number;
  subtotalPaise: number;
  estimatedPayablePaise: number;
  qualifiesFreeDelivery: boolean;
  needsForFreeDeliveryPaise: number;
  autoProceedToCheckout?: boolean;
}

export interface BestCouponSuggestion {
  code: string;
  title: string;
  savingsPaise: number;
}

export interface CraveAIResponse {
  reply: string;
  recommendedItems: FoodItem[];
  recommendedRestaurants: Restaurant[];
  suggestedCombo: SuggestedMealCombo | null;
  suggestedAction: SuggestedOrderAction | null;
  bestCoupon: BestCouponSuggestion | null;
  itemMatchReasons: Record<string, string[]>;
  notedRequirements: CustomerRequirements;
  followUpQuestions: string[];
  usedOpenAI: boolean;
  quickFilters: {
    maxPriceRupees?: number;
    dietary?: string;
    query?: string;
    city?: string;
  };
}

interface ParsedIntent {
  maxPricePaise?: number;
  dietary?: "veg" | "non_veg" | "egg";
  spiceLevel?: "mild" | "medium" | "spicy";
  healthy?: boolean;
  guestCount?: number;
  requestedQty?: number;
  mealType?: "breakfast" | "lunch" | "snacks" | "dinner" | "dessert";
  cheapest?: boolean;
  highlyRated?: boolean;
  city?: string;
  keywords: string[];
  specialNotes: string[];
  avoidIngredients: string[];
  actionIntent?: AiOrderActionType;
  clearCity?: boolean;
  clearBudget?: boolean;
  clearDietary?: boolean;
}

const KNOWN_CITIES = [
  "kadapa",
  "hyderabad",
  "vijayawada",
  "bezawada",
  "tirupati",
  "guntur",
  "rajahmundry",
  "kakinada",
  "nellore",
  "kurnool",
  "anantapur",
  "warangal",
  "hanamkonda",
  "kazipet",
  "nizamabad",
  "karimnagar",
  "khammam",
  "nalgonda",
  "proddatur",
  "ongole",
  "nandyal",
  "eluru",
  "chittoor",
  "siddipet",
  "mahabubnagar",
  "bengaluru",
  "bangalore",
  "chennai",
  "mumbai",
  "delhi",
  "kolkata",
  "pune",
  "ahmedabad",
  "jaipur",
  "kochi",
  "chandigarh",
  "lucknow",
  "indore",
  "bhubaneswar",
  "guwahati",
  "goa",
  "visakhapatnam",
  "vizag",
  "patna",
];

function findBestCouponForSubtotal(
  subtotalPaise: number,
  coupons: Coupon[]
): BestCouponSuggestion | null {
  if (subtotalPaise <= 0) return null;
  let best: BestCouponSuggestion | null = null;
  for (const coupon of coupons) {
    const savingsPaise = calculateCouponDiscountPaise(subtotalPaise, coupon);
    if (savingsPaise > 0 && (!best || savingsPaise > best.savingsPaise)) {
      best = {
        code: coupon.code,
        title: coupon.title,
        savingsPaise,
      };
    }
  }
  return best;
}

function parseUserFoodIntent(
  prompt: string,
  extraCities: string[] = []
): ParsedIntent {
  const lower = prompt.toLowerCase();
  const intent: ParsedIntent = {
    keywords: [],
    specialNotes: [],
    avoidIngredients: [],
  };

  if (/\b(any city|all cities|anywhere)\b/i.test(lower)) {
    intent.clearCity = true;
  }
  if (/\b(no budget|any budget|unlimited budget)\b/i.test(lower)) {
    intent.clearBudget = true;
  }
  if (/\b(both veg and non[\s-]?veg|either veg or non[\s-]?veg)\b/i.test(lower)) {
    intent.clearDietary = true;
  }

  const budgetMatch = lower.match(
    /(?:₹|rs\.?|inr|under|below|within|budget|max|upto|up to|have)\s*(\d{2,4})/i
  );
  if (budgetMatch) {
    const rupees = parseInt(budgetMatch[1], 10);
    if (!Number.isNaN(rupees) && rupees > 0) {
      intent.maxPricePaise = rupees * 100;
    }
  }

  if (
    /\b(veg|vegetarian|pure veg|vegan)\b/i.test(lower) &&
    !/non[\s-]?veg/i.test(lower)
  ) {
    intent.dietary = "veg";
  } else if (/\b(non[\s-]?veg|chicken|mutton|meat|fish|prawn)\b/i.test(lower)) {
    intent.dietary = "non_veg";
  } else if (/\begg\b/i.test(lower)) {
    intent.dietary = "egg";
  }

  if (/\b(mild|not spicy|less spicy|no spice|low spice|kid friendly)\b/i.test(lower)) {
    intent.spiceLevel = "mild";
  } else if (/\b(medium spice|medium spicy|moderately spicy)\b/i.test(lower)) {
    intent.spiceLevel = "medium";
  } else if (/\b(spicy|hot|fiery|peri|schezwan|pepper|karam|andhra style|gongura)\b/i.test(lower)) {
    intent.spiceLevel = "spicy";
  }

  if (
    /\b(healthy|protein|salad|millet|ragi|quinoa|light|low cal|wellness|diet|less oil|post workout|gym)\b/i.test(
      lower
    )
  ) {
    intent.healthy = true;
  }

  const explicitGuestMatch = lower.match(
    /\b(?:for\s+)?(\d{1,2})\s*(?:people|persons|guests|members|pax|friends)\b/i
  );
  const mealForMatch = lower.match(
    /\b(?:dinner|lunch|breakfast|meal|table|combo|order|party|feast)\s+for\s+([1-9]|1[0-5])\b/i
  );
  const forSmallCountMatch = lower.match(
    /\bfor\s+([1-9]|1[0-2])\b(?!\s*(?:rs|rupees|inr|₹|\d))/i
  );
  const guestRaw =
    explicitGuestMatch?.[1] ?? mealForMatch?.[1] ?? forSmallCountMatch?.[1];
  if (guestRaw) {
    const count = parseInt(guestRaw, 10);
    if (!Number.isNaN(count) && count >= 1 && count <= 30) {
      intent.guestCount = count;
    }
  } else if (/\b(two|2 people|couple|dinner for two|sharing)\b/i.test(lower)) {
    intent.guestCount = 2;
  } else if (/\b(family|group|party|feast)\b/i.test(lower)) {
    intent.guestCount = 4;
  } else if (/\b(solo|just me|single|for one|1 person)\b/i.test(lower)) {
    intent.guestCount = 1;
  }

  const qtyMatch = lower.match(
    /\b(?:order|add|want|get|give me)\s+([1-9]|10)\s+(?!(?:people|persons|guests|rs|rupees|₹))[a-z]/i
  );
  if (qtyMatch) {
    intent.requestedQty = parseInt(qtyMatch[1], 10);
  }

  if (/\b(breakfast|tiffin|morning)\b/i.test(lower)) {
    intent.mealType = "breakfast";
  } else if (/\b(lunch|afternoon)\b/i.test(lower)) {
    intent.mealType = "lunch";
  } else if (/\b(snack|snacks|evening|chai time|tea time)\b/i.test(lower)) {
    intent.mealType = "snacks";
  } else if (/\b(dinner|night|supper)\b/i.test(lower)) {
    intent.mealType = "dinner";
  } else if (/\b(dessert|sweet|sweets|after meal)\b/i.test(lower)) {
    intent.mealType = "dessert";
  }

  if (/\b(cheap|cheapest|lowest|budget|affordable|value)\b/i.test(lower)) {
    intent.cheapest = true;
  }
  if (
    /\b(highly rated|top rated|best rated|popular|top restaurants|best hotel|hotels|restaurants)\b/i.test(
      lower
    )
  ) {
    intent.highlyRated = true;
  }

  // Action intents for agentic ordering
  if (/\b(checkout|place order|place my order|proceed to pay|pay now|buy now)\b/i.test(lower)) {
    intent.actionIntent = "checkout_ready";
  } else if (/\b(free delivery|unlock delivery|optimize cart|optimize my cart)\b/i.test(lower)) {
    intent.actionIntent = "optimize_free_delivery";
  } else if (/\b(best coupon|apply coupon|promo|discount code|save more)\b/i.test(lower)) {
    intent.actionIntent = "apply_coupon";
  } else if (/\b(add to cart|add\s+\d*\s*[a-z]+|put in cart|include)\b/i.test(lower)) {
    intent.actionIntent = "add_items";
  } else if (/\b(order|build|combo|meal plan|feast|prepare)\b/i.test(lower)) {
    intent.actionIntent = "build_combo";
  }

  const allCities = Array.from(
    new Set([...KNOWN_CITIES, ...extraCities.map((c) => c.toLowerCase())])
  );
  for (const city of allCities) {
    if (!city) continue;
    if (lower.includes(city)) {
      intent.city =
        city === "bangalore"
          ? "bengaluru"
          : city === "vizag"
          ? "visakhapatnam"
          : city === "bezawada"
          ? "vijayawada"
          : city === "hanamkonda" || city === "kazipet"
          ? "warangal"
          : city;
      break;
    }
  }

  const avoidChecks: Array<{ pattern: RegExp; term: string; note: string }> = [
    { pattern: /\bno onion|without onion\b/i, term: "onion", note: "No onion" },
    { pattern: /\bno garlic|without garlic\b/i, term: "garlic", note: "No garlic" },
    { pattern: /\bno peanut|peanut allergy|nut free|no nuts\b/i, term: "peanut", note: "Nut-free" },
    { pattern: /\bno dairy|dairy free|lactose\b/i, term: "dairy", note: "Dairy-free" },
    { pattern: /\bjain\b/i, term: "onion", note: "Jain friendly" },
  ];
  for (const ac of avoidChecks) {
    if (ac.pattern.test(lower)) {
      intent.avoidIngredients.push(ac.term);
      intent.specialNotes.push(ac.note);
    }
  }

  const notePatterns: Array<{ pattern: RegExp; label: string }> = [
    { pattern: /\bless oil\b/i, label: "Less oil" },
    { pattern: /\bno sugar|sugar[\s-]?free|less sugar\b/i, label: "Low/no sugar" },
    { pattern: /\bextra spicy|double spice\b/i, label: "Extra spicy" },
    { pattern: /\bquick|fast delivery|urgent|20 min\b/i, label: "Fast delivery" },
    { pattern: /\bdiscount|deal|offer|coupon|free delivery\b/i, label: "Best deals/offers" },
    { pattern: /\bhigh protein|gym|fitness|post workout\b/i, label: "High protein" },
  ];
  for (const np of notePatterns) {
    if (np.pattern.test(lower)) {
      intent.specialNotes.push(np.label);
    }
  }

  const foodTerms = [
    "biryani",
    "butter chicken",
    "chicken",
    "mutton",
    "paneer",
    "dosa",
    "masala dosa",
    "idli",
    "vada",
    "samosa",
    "thali",
    "millet",
    "ragi",
    "pizza",
    "burger",
    "momos",
    "noodles",
    "fried rice",
    "khichdi",
    "bowl",
    "gulab jamun",
    "rasmalai",
    "jalebi",
    "sweets",
    "ice cream",
    "sundae",
    "cake",
    "lassi",
    "mango lassi",
    "cold coffee",
    "filter coffee",
    "coffee",
    "chai",
    "drink",
    "dessert",
    "south indian",
    "north indian",
    "andhra",
    "telangana",
    "chinese",
    "dinner",
    "breakfast",
    "lunch",
    "pongal",
    "sangati",
    "kebab",
    "tikka",
    "curd rice",
    "pulav",
    "pulao",
  ];
  for (const term of foodTerms) {
    if (lower.includes(term)) {
      intent.keywords.push(term);
    }
  }

  return intent;
}

export function mergeCustomerRequirements(
  previous: CustomerRequirements | undefined,
  message: string,
  reset = false,
  knownCities: string[] = [],
  tasteProfile?: TasteProfile
): CustomerRequirements {
  const shouldReset =
    reset ||
    /\b(start over|clear requirements|reset preferences|fresh start)\b/i.test(
      message
    );
  const base: CustomerRequirements = shouldReset
    ? {}
    : {
        ...previous,
        cravings: previous?.cravings ? [...previous.cravings] : undefined,
        specialNotes: previous?.specialNotes
          ? [...previous.specialNotes]
          : undefined,
        avoidIngredients: previous?.avoidIngredients
          ? [...previous.avoidIngredients]
          : undefined,
      };

  // Seed missing defaults from persistent AI Taste Profile when not explicitly reset
  if (!shouldReset && tasteProfile) {
    if (!base.dietary && tasteProfile.dietary) base.dietary = tasteProfile.dietary;
    if (!base.spiceLevel && tasteProfile.spiceLevel)
      base.spiceLevel = tasteProfile.spiceLevel;
    if (!base.maxBudgetRupees && tasteProfile.maxBudgetRupees)
      base.maxBudgetRupees = tasteProfile.maxBudgetRupees;
    if (!base.healthyOnly && tasteProfile.healthyOnly)
      base.healthyOnly = tasteProfile.healthyOnly;
    if (!base.guestCount && tasteProfile.householdSize && tasteProfile.householdSize > 1)
      base.guestCount = tasteProfile.householdSize;
    if (!base.city && tasteProfile.preferredCity)
      base.city = tasteProfile.preferredCity.toLowerCase();
    if (tasteProfile.avoidIngredients?.length) {
      base.avoidIngredients = Array.from(
        new Set([...(base.avoidIngredients ?? []), ...tasteProfile.avoidIngredients])
      );
    }
  }

  const intent = parseUserFoodIntent(message, knownCities);

  if (intent.clearCity) delete base.city;
  else if (intent.city) base.city = intent.city;

  if (intent.clearBudget) delete base.maxBudgetRupees;
  else if (intent.maxPricePaise) {
    base.maxBudgetRupees = Math.round(intent.maxPricePaise / 100);
  }

  if (intent.clearDietary) delete base.dietary;
  else if (intent.dietary) base.dietary = intent.dietary;

  if (intent.spiceLevel) base.spiceLevel = intent.spiceLevel;
  if (intent.guestCount) base.guestCount = intent.guestCount;
  if (intent.mealType) base.mealType = intent.mealType;
  if (intent.healthy) base.healthyOnly = true;

  if (intent.keywords.length > 0) {
    const merged = Array.from(
      new Set([...intent.keywords, ...(base.cravings ?? [])])
    ).slice(0, 5);
    base.cravings = merged;
  }

  if (intent.specialNotes.length > 0) {
    const mergedNotes = Array.from(
      new Set([...(base.specialNotes ?? []), ...intent.specialNotes])
    ).slice(0, 5);
    base.specialNotes = mergedNotes;
  }

  if (intent.avoidIngredients.length > 0) {
    base.avoidIngredients = Array.from(
      new Set([...(base.avoidIngredients ?? []), ...intent.avoidIngredients])
    ).slice(0, 8);
  }

  return base;
}

function buildEffectiveIntent(
  prompt: string,
  requirements: CustomerRequirements,
  knownCities: string[],
  mode: AiOrderingMode = "concierge"
): ParsedIntent {
  const fresh = parseUserFoodIntent(prompt, knownCities);
  const modeGuest =
    mode === "party" ? requirements.guestCount ?? fresh.guestCount ?? 4 : undefined;
  const modeBudget =
    mode === "budget"
      ? requirements.maxBudgetRupees
        ? Math.min(requirements.maxBudgetRupees * 100, 14900)
        : 14900
      : undefined;

  return {
    maxPricePaise:
      modeBudget ??
      (requirements.maxBudgetRupees
        ? requirements.maxBudgetRupees * 100
        : fresh.maxPricePaise),
    dietary: requirements.dietary ?? fresh.dietary,
    spiceLevel: requirements.spiceLevel ?? fresh.spiceLevel,
    healthy:
      mode === "healthy" ? true : requirements.healthyOnly ?? fresh.healthy,
    guestCount: modeGuest ?? requirements.guestCount ?? fresh.guestCount,
    requestedQty: fresh.requestedQty,
    mealType: requirements.mealType ?? fresh.mealType,
    cheapest: mode === "budget" ? true : fresh.cheapest,
    highlyRated: fresh.highlyRated,
    city: requirements.city ?? fresh.city,
    keywords: Array.from(
      new Set([...fresh.keywords, ...(requirements.cravings ?? [])])
    ),
    specialNotes: requirements.specialNotes ?? fresh.specialNotes,
    avoidIngredients: Array.from(
      new Set([
        ...fresh.avoidIngredients,
        ...(requirements.avoidIngredients ?? []),
      ])
    ),
    actionIntent: fresh.actionIntent,
  };
}

function containsAvoidedIngredient(
  item: FoodItem,
  avoidTerms: string[]
): boolean {
  if (avoidTerms.length === 0) return false;
  const text = [item.name, item.description, ...item.ingredients]
    .join(" ")
    .toLowerCase();
  return avoidTerms.some((term) => {
    const clean = term.trim().toLowerCase();
    if (!clean) return false;
    return text.includes(clean);
  });
}

function computeItemMatchReasons(
  item: FoodItem,
  intent: ParsedIntent,
  cartContext?: AiCartContext
): string[] {
  const reasons: string[] = [];
  if (intent.dietary && item.dietaryType === intent.dietary) {
    reasons.push(
      item.dietaryType === "veg"
        ? "Pure Veg"
        : item.dietaryType === "non_veg"
        ? "Non-Veg"
        : "Egg"
    );
  }
  if (intent.spiceLevel && item.spiceLevel === intent.spiceLevel) {
    reasons.push(`${item.spiceLevel} spice`);
  }
  if (intent.maxPricePaise && item.sellingPricePaise <= intent.maxPricePaise) {
    reasons.push(`Under ${formatPaise(intent.maxPricePaise)}`);
  }
  if (item.calories && item.calories <= 450) {
    reasons.push(`${item.calories} kcal`);
  }
  if (
    cartContext?.restaurantId &&
    item.restaurantId === cartContext.restaurantId
  ) {
    reasons.push("Same Kitchen as Cart");
    const subtotal = cartContext.subtotalPaise ?? 0;
    if (subtotal < 9900 && subtotal + item.sellingPricePaise >= 9900) {
      reasons.push("Unlocks ₹0 Delivery");
    }
  } else if (item.sellingPricePaise >= 9900) {
    reasons.push("₹0 Free Delivery");
  }
  if (item.discountPercent >= 25) {
    reasons.push(`${item.discountPercent}% Off`);
  }
  return reasons.slice(0, 3);
}

function rankItemsByIntent(
  allItems: FoodItem[],
  intent: ParsedIntent,
  restCityMap: Map<string, string>,
  cartContext?: AiCartContext,
  scopeRestaurantId?: string
): FoodItem[] {
  const candidates = allItems.filter((item) => {
    if (!item.isAvailable) return false;
    if (scopeRestaurantId && item.restaurantId !== scopeRestaurantId) {
      return false;
    }
    if (intent.dietary && item.dietaryType !== intent.dietary) return false;
    if (intent.maxPricePaise && item.sellingPricePaise > intent.maxPricePaise) {
      return false;
    }
    if (intent.city && !scopeRestaurantId) {
      const restCity = (restCityMap.get(item.restaurantId) ?? "").toLowerCase();
      if (!restCity.includes(intent.city)) return false;
    }
    if (containsAvoidedIngredient(item, intent.avoidIngredients)) {
      return false;
    }
    return true;
  });

  const scored = candidates.map((item) => {
    let score = item.rating * 10;
    const text = [
      item.name,
      item.description,
      item.categoryName ?? "",
      item.restaurantName ?? "",
      ...item.ingredients,
    ]
      .join(" ")
      .toLowerCase();

    for (let idx = 0; idx < intent.keywords.length; idx++) {
      const kw = intent.keywords[idx];
      if (text.includes(kw)) score += idx === 0 ? 45 : 30;
    }
    if (
      cartContext?.restaurantId &&
      item.restaurantId === cartContext.restaurantId &&
      (intent.actionIntent === "add_items" ||
        intent.actionIntent === "optimize_free_delivery")
    ) {
      score += 40;
    }
    if (intent.spiceLevel && item.spiceLevel === intent.spiceLevel) {
      score += 28;
    }
    if (intent.mealType) {
      if (
        intent.mealType === "breakfast" &&
        /(dosa|idli|vada|pongal|chai|coffee|tiffin|poha)/i.test(text)
      ) {
        score += 32;
      } else if (
        intent.mealType === "snacks" &&
        /(samosa|momos|chai|coffee|lassi|burger|pizza)/i.test(text)
      ) {
        score += 32;
      } else if (
        intent.mealType === "dessert" &&
        /(gulab|rasmalai|jalebi|sweet|ice cream|sundae|cake|lassi)/i.test(text)
      ) {
        score += 36;
      } else if (
        (intent.mealType === "lunch" || intent.mealType === "dinner") &&
        /(biryani|thali|curry|chicken|paneer|rice|bowl|noodles|sangati)/i.test(text)
      ) {
        score += 24;
      }
    }
    if (
      intent.healthy &&
      (item.categoryName?.toLowerCase().includes("healthy") ||
        item.categoryName?.toLowerCase().includes("millet") ||
        (item.calories !== null &&
          item.calories !== undefined &&
          item.calories <= 450))
    ) {
      score += 30;
    }
    if ((intent.guestCount ?? 1) >= 2 && item.servings >= 2) score += 40;
    if (intent.cheapest) {
      score += Math.max(0, 300 - item.sellingPricePaise / 100);
    }
    if (item.discountPercent >= 35) score += 8;
    if (item.isRecommended) score += 8;
    if (item.isTrending) score += 5;
    return { item, score };
  });

  scored.sort((a, b) => {
    if (intent.cheapest) {
      const diff = a.item.sellingPricePaise - b.item.sellingPricePaise;
      if (diff !== 0) return diff;
    }
    return b.score - a.score;
  });

  return scored.slice(0, 6).map((s) => s.item);
}

function rankRestaurantsByRequirements(
  restaurants: Restaurant[],
  intent: ParsedIntent,
  matchedItems: FoodItem[],
  availableItems: FoodItem[]
): Restaurant[] {
  const matchedCounts = new Map<string, number>();
  for (const item of matchedItems) {
    matchedCounts.set(
      item.restaurantId,
      (matchedCounts.get(item.restaurantId) ?? 0) + 1
    );
  }

  const vegRestIds = new Set(
    availableItems
      .filter((i) => i.dietaryType === "veg")
      .map((i) => i.restaurantId)
  );
  const nonVegRestIds = new Set(
    availableItems
      .filter((i) => i.dietaryType === "non_veg")
      .map((i) => i.restaurantId)
  );

  const cityFiltered = restaurants.filter((r) =>
    intent.city ? r.city.toLowerCase().includes(intent.city) : true
  );
  const pool = cityFiltered.length > 0 ? cityFiltered : restaurants;

  const scored = pool
    .filter((r) => {
      if (intent.dietary === "veg") return r.isVegOnly || vegRestIds.has(r.id);
      if (intent.dietary === "non_veg")
        return !r.isVegOnly && nonVegRestIds.has(r.id);
      return true;
    })
    .map((r) => {
      let score = r.rating * 15;
      score += (matchedCounts.get(r.id) ?? 0) * 35;
      if (intent.dietary === "veg" && r.isVegOnly) score += 20;
      if (intent.specialNotes.includes("Fast delivery")) {
        score += Math.max(0, 45 - r.deliveryTimeMins);
      }
      if (intent.keywords.length > 0) {
        const restText = [r.name, r.description, ...r.cuisines]
          .join(" ")
          .toLowerCase();
        for (const kw of intent.keywords) {
          if (restText.includes(kw)) score += 20;
        }
      }
      return { r, score };
    });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 3).map((s) => s.r);
}

/**
 * Builds a single-restaurant AI meal combo from verified DB items
 * respecting the customer's budget, dietary preference, guest count, and aiming for ₹99+ free delivery.
 */
function buildSingleRestaurantCombo(
  topItems: FoodItem[],
  allAvailableItems: FoodItem[],
  coupons: Coupon[],
  maxBudgetPaise?: number,
  dietary?: "veg" | "non_veg" | "egg",
  guestCount?: number,
  avoidIngredients: string[] = [],
  requestedQty = 1
): SuggestedMealCombo | null {
  const anchor = topItems[0];
  if (!anchor) return null;

  const sameRestItems = allAvailableItems.filter(
    (i) =>
      i.restaurantId === anchor.restaurantId &&
      i.isAvailable &&
      (!dietary || i.dietaryType === dietary) &&
      !containsAvoidedIngredient(i, avoidIngredients)
  );

  const anchorQty = Math.min(10, Math.max(1, requestedQty));
  const chosen: FoodItem[] = [anchor];
  const itemQuantities: Record<string, number> = { [anchor.id]: anchorQty };
  let total = anchor.sellingPricePaise * anchorQty;
  const guests = guestCount ?? 1;
  const budgetCap = maxBudgetPaise ?? (guests >= 2 ? guests * 22000 : 35000);

  // Add complementary dishes up to 3 items for solo or up to 4 items for groups
  const maxComboItems = guests >= 3 ? 4 : guests >= 2 ? 3 : 2;
  const remainingPool = sameRestItems.filter((i) => i.id !== anchor.id);

  while (chosen.length < maxComboItems) {
    const chosenIds = new Set(chosen.map((c) => c.id));
    const candidate = remainingPool
      .filter(
        (i) =>
          !chosenIds.has(i.id) &&
          (chosen.length === 1
            ? total < 9900 || total + i.sellingPricePaise <= budgetCap
            : total + i.sellingPricePaise <= budgetCap)
      )
      .sort((a, b) => {
        const aUnlocksFree =
          total < 9900 && total + a.sellingPricePaise >= 9900 ? 1 : 0;
        const bUnlocksFree =
          total < 9900 && total + b.sellingPricePaise >= 9900 ? 1 : 0;
        if (aUnlocksFree !== bUnlocksFree) return bUnlocksFree - aUnlocksFree;
        if (guests >= 2) return b.rating - a.rating;
        return a.sellingPricePaise - b.sellingPricePaise;
      })[0];

    if (!candidate) break;
    if (
      chosen.length >= 1 &&
      total >= 9900 &&
      total + candidate.sellingPricePaise > budgetCap
    ) {
      break;
    }
    chosen.push(candidate);
    itemQuantities[candidate.id] = 1;
    total += candidate.sellingPricePaise;
  }

  // Scale quantities for larger groups if budget allows
  if (guests >= 3 && total < budgetCap && anchorQty === 1) {
    const anchorExtraCost = anchor.sellingPricePaise;
    if (total + anchorExtraCost <= budgetCap) {
      itemQuantities[anchor.id] = 2;
      total += anchorExtraCost;
    }
  }

  const bestCoupon = findBestCouponForSubtotal(total, coupons);
  const couponObj = bestCoupon
    ? coupons.find((c) => c.code === bestCoupon.code) ?? null
    : null;
  const pricing = calculateOrderPricing(
    chosen.map((c) => ({
      foodItemId: c.id,
      name: c.name,
      quantity: itemQuantities[c.id] ?? 1,
      originalPricePaise: c.originalPricePaise,
      sellingPricePaise: c.sellingPricePaise,
      taxRateBps: c.taxRateBps,
    })),
    DEFAULT_PRICING_SETTINGS,
    couponObj
  );

  return {
    restaurantId: anchor.restaurantId,
    restaurantName: anchor.restaurantName || "Partner Kitchen",
    items: chosen,
    itemQuantities,
    totalSellingPaise: total,
    couponCode: bestCoupon?.code ?? null,
    couponSavingsPaise: bestCoupon?.savingsPaise ?? 0,
    estimatedPayablePaise: pricing.finalPayablePaise,
    qualifiesFreeDelivery: total >= 9900,
    reason:
      guests >= 2
        ? `Curated ${guests}-guest single-kitchen feast${
            bestCoupon ? ` with best coupon ${bestCoupon.code}` : ""
          }.`
        : total >= 9900
        ? `Curated single-kitchen AI order with ₹0 Free Delivery${
            bestCoupon ? ` & ${bestCoupon.code} savings` : ""
          }.`
        : "Curated single-kitchen AI pick matching your noted requirements.",
  };
}

function buildSuggestedOrderAction(params: {
  intent: ParsedIntent;
  combo: SuggestedMealCombo | null;
  topItems: FoodItem[];
  availableItems: FoodItem[];
  coupons: Coupon[];
  cartContext?: AiCartContext;
}): SuggestedOrderAction | null {
  const { intent, combo, topItems, availableItems, coupons, cartContext } = params;
  const hasCart = Boolean(cartContext?.restaurantId && (cartContext.items?.length ?? 0) > 0);
  const cartSubtotal = cartContext?.subtotalPaise ?? 0;

  if (hasCart && cartContext?.restaurantId) {
    const sameRestItems = availableItems.filter(
      (i) =>
        i.restaurantId === cartContext.restaurantId &&
        i.isAvailable &&
        (!intent.dietary || i.dietaryType === intent.dietary) &&
        !containsAvoidedIngredient(i, intent.avoidIngredients)
    );
    const existingIds = new Set((cartContext.items ?? []).map((ci) => ci.id));

    if (intent.actionIntent === "checkout_ready") {
      const bestCoupon = findBestCouponForSubtotal(cartSubtotal, coupons);
      const couponObj = bestCoupon
        ? coupons.find((c) => c.code === bestCoupon.code) ?? null
        : null;
      const pricing = calculateOrderPricing(
        (cartContext.items ?? []).map((ci) => ({
          foodItemId: ci.id,
          name: ci.name,
          quantity: ci.quantity,
          originalPricePaise: ci.sellingPricePaise,
          sellingPricePaise: ci.sellingPricePaise,
          taxRateBps: 500,
        })),
        DEFAULT_PRICING_SETTINGS,
        couponObj
      );
      return {
        type: "checkout_ready",
        title: `Ready to Checkout from ${cartContext.restaurantName || "Kitchen"}`,
        description: bestCoupon
          ? `Apply ${bestCoupon.code} to save ${formatPaise(bestCoupon.savingsPaise)} and proceed to checkout.`
          : "Review your live cart and complete checkout in 1 tap.",
        restaurantId: cartContext.restaurantId,
        restaurantName: cartContext.restaurantName || undefined,
        items: [],
        couponCode: bestCoupon?.code ?? null,
        couponSavingsPaise: bestCoupon?.savingsPaise ?? 0,
        subtotalPaise: cartSubtotal,
        estimatedPayablePaise: pricing.finalPayablePaise,
        qualifiesFreeDelivery: cartSubtotal >= 9900,
        needsForFreeDeliveryPaise: Math.max(0, 9900 - cartSubtotal),
        autoProceedToCheckout: true,
      };
    }

    if (intent.actionIntent === "optimize_free_delivery" && cartSubtotal < 9900) {
      const needed = 9900 - cartSubtotal;
      const candidate =
        sameRestItems
          .filter((i) => !existingIds.has(i.id) && i.sellingPricePaise >= needed)
          .sort((a, b) => a.sellingPricePaise - b.sellingPricePaise)[0] ??
        sameRestItems
          .filter((i) => !existingIds.has(i.id))
          .sort((a, b) => a.sellingPricePaise - b.sellingPricePaise)[0];

      if (candidate) {
        const newSubtotal = cartSubtotal + candidate.sellingPricePaise;
        const bestCoupon = findBestCouponForSubtotal(newSubtotal, coupons);
        return {
          type: "optimize_free_delivery",
          title: `Unlock ₹0 Free Delivery with ${candidate.name}`,
          description: `Add ${candidate.name} (${formatPaise(
            candidate.sellingPricePaise
          )}) to save the ₹29 delivery fee${
            bestCoupon ? ` + unlock ${bestCoupon.code}` : ""
          }.`,
          restaurantId: cartContext.restaurantId,
          restaurantName: cartContext.restaurantName || candidate.restaurantName,
          items: [{ item: candidate, quantity: 1 }],
          couponCode: bestCoupon?.code ?? null,
          couponSavingsPaise: bestCoupon?.savingsPaise ?? 0,
          subtotalPaise: newSubtotal,
          estimatedPayablePaise: Math.max(
            0,
            newSubtotal - (bestCoupon?.savingsPaise ?? 0) + DEFAULT_PRICING_SETTINGS.platformFeePaise
          ),
          qualifiesFreeDelivery: newSubtotal >= 9900,
          needsForFreeDeliveryPaise: Math.max(0, 9900 - newSubtotal),
        };
      }
    }

    if (intent.actionIntent === "apply_coupon") {
      const bestCoupon = findBestCouponForSubtotal(cartSubtotal, coupons);
      if (bestCoupon) {
        return {
          type: "apply_coupon",
          title: `Apply Best Coupon: ${bestCoupon.code}`,
          description: `Instant ${formatPaise(bestCoupon.savingsPaise)} savings on your current cart (${bestCoupon.title}).`,
          restaurantId: cartContext.restaurantId,
          restaurantName: cartContext.restaurantName || undefined,
          items: [],
          couponCode: bestCoupon.code,
          couponSavingsPaise: bestCoupon.savingsPaise,
          subtotalPaise: cartSubtotal,
          estimatedPayablePaise: Math.max(
            0,
            cartSubtotal -
              bestCoupon.savingsPaise +
              (cartSubtotal >= 9900 ? 0 : DEFAULT_PRICING_SETTINGS.deliveryFeePaise) +
              DEFAULT_PRICING_SETTINGS.platformFeePaise
          ),
          qualifiesFreeDelivery: cartSubtotal >= 9900,
          needsForFreeDeliveryPaise: Math.max(0, 9900 - cartSubtotal),
        };
      }
    }

    if (intent.actionIntent === "add_items") {
      const sameKitchenPick =
        topItems.find((i) => i.restaurantId === cartContext.restaurantId) ??
        sameRestItems.find((i) => !existingIds.has(i.id));
      if (sameKitchenPick) {
        const qty = intent.requestedQty ?? 1;
        const newSubtotal = cartSubtotal + sameKitchenPick.sellingPricePaise * qty;
        const bestCoupon = findBestCouponForSubtotal(newSubtotal, coupons);
        return {
          type: "add_items",
          title: `Add ${qty} × ${sameKitchenPick.name} to Cart`,
          description: `Matches your active kitchen (${cartContext.restaurantName || sameKitchenPick.restaurantName}) without replacing your cart.`,
          restaurantId: cartContext.restaurantId,
          restaurantName: cartContext.restaurantName || sameKitchenPick.restaurantName,
          items: [{ item: sameKitchenPick, quantity: qty }],
          couponCode: bestCoupon?.code ?? null,
          couponSavingsPaise: bestCoupon?.savingsPaise ?? 0,
          subtotalPaise: newSubtotal,
          estimatedPayablePaise: Math.max(
            0,
            newSubtotal -
              (bestCoupon?.savingsPaise ?? 0) +
              (newSubtotal >= 9900 ? 0 : DEFAULT_PRICING_SETTINGS.deliveryFeePaise) +
              DEFAULT_PRICING_SETTINGS.platformFeePaise
          ),
          qualifiesFreeDelivery: newSubtotal >= 9900,
          needsForFreeDeliveryPaise: Math.max(0, 9900 - newSubtotal),
        };
      }
    }
  }

  if (combo && combo.items.length > 0) {
    return {
      type: intent.actionIntent === "checkout_ready" ? "checkout_ready" : "build_combo",
      title: `AI Meal Order • ${combo.restaurantName}`,
      description: combo.reason,
      restaurantId: combo.restaurantId,
      restaurantName: combo.restaurantName,
      items: combo.items.map((item) => ({
        item,
        quantity: combo.itemQuantities?.[item.id] ?? 1,
      })),
      couponCode: combo.couponCode ?? null,
      couponSavingsPaise: combo.couponSavingsPaise ?? 0,
      subtotalPaise: combo.totalSellingPaise,
      estimatedPayablePaise: combo.estimatedPayablePaise ?? combo.totalSellingPaise,
      qualifiesFreeDelivery: combo.qualifiesFreeDelivery,
      needsForFreeDeliveryPaise: Math.max(0, 9900 - combo.totalSellingPaise),
      autoProceedToCheckout: intent.actionIntent === "checkout_ready",
    };
  }

  return null;
}

export function formatNotedRequirementsSummary(
  req: CustomerRequirements
): string {
  const parts: string[] = [];
  if (req.city) {
    parts.push(req.city.charAt(0).toUpperCase() + req.city.slice(1));
  }
  if (req.dietary) {
    parts.push(
      req.dietary === "veg"
        ? "Vegetarian"
        : req.dietary === "non_veg"
        ? "Non-Veg"
        : "Eggetarian"
    );
  }
  if (req.maxBudgetRupees) parts.push(`Budget ≤ ₹${req.maxBudgetRupees}`);
  if (req.spiceLevel) parts.push(`${req.spiceLevel} spice`);
  if (req.guestCount) {
    parts.push(
      `${req.guestCount} ${req.guestCount === 1 ? "person" : "guests"}`
    );
  }
  if (req.mealType) parts.push(req.mealType);
  if (req.healthyOnly) parts.push("Healthy / Light");
  if (req.cravings && req.cravings.length > 0) {
    parts.push(`Craving: ${req.cravings.join(", ")}`);
  }
  if (req.avoidIngredients && req.avoidIngredients.length > 0) {
    parts.push(`Avoid: ${req.avoidIngredients.join(", ")}`);
  }
  if (req.specialNotes && req.specialNotes.length > 0) {
    parts.push(req.specialNotes.join(", "));
  }
  return parts.join(" • ");
}

function buildFollowUpQuestions(
  req: CustomerRequirements,
  hasCart: boolean
): string[] {
  const questions: string[] = [];
  if (hasCart) {
    questions.push("Optimize my cart for FREE delivery");
    questions.push("Apply the best coupon and proceed to checkout");
  }
  if (!req.city) {
    questions.push(
      "Search hotels in Hyderabad, Vijayawada, Kadapa, or Bengaluru"
    );
  }
  if (!req.dietary) {
    questions.push("Filter to Pure Veg or Non-Veg dishes");
  }
  if (!req.maxBudgetRupees) {
    questions.push("Show best meals under ₹149");
  }
  if (!req.spiceLevel && questions.length < 3) {
    questions.push("Make it Mild or Andhra-style Spicy");
  }
  if (questions.length < 3) {
    questions.push("Build a cheaper deal or add a dessert & drink");
  }
  return questions.slice(0, 3);
}

function buildFallbackReply(
  prompt: string,
  req: CustomerRequirements,
  items: FoodItem[],
  restaurants: Restaurant[],
  bestCoupon: BestCouponSuggestion | null,
  followUps: string[]
): string {
  const notedSummary = formatNotedRequirementsSummary(req);

  if (items.length === 0 && restaurants.length === 0) {
    return `${
      notedSummary ? `Noted your requirements: **${notedSummary}**.\n\n` : ""
    }I couldn't find an exact available dish matching "${prompt}" under these filters right now. Try clearing a strict constraint or raising your budget slightly — orders ₹99+ still unlock ₹0 Free Delivery!`;
  }

  const lines: string[] = [];
  if (notedSummary) {
    lines.push(`**Noted your requirements:** ${notedSummary}`);
  }

  if (restaurants.length > 0) {
    const hotelSummary = restaurants
      .slice(0, 3)
      .map(
        (r) =>
          `**${r.name}** (${r.city}, ★${r.rating.toFixed(1)}, ${r.deliveryTimeMins} mins)`
      )
      .join(" | ");
    lines.push(`**Recommended Hotels:** ${hotelSummary}`);
  }

  if (items.length > 0) {
    lines.push(`**Top Matching Dishes from Live Menus:**`);
    items.slice(0, 4).forEach((item) => {
      const freeDeliveryTip =
        item.sellingPricePaise >= 9900
          ? "Qualifies for FREE delivery!"
          : `Add ${formatPaise(9900 - item.sellingPricePaise)} more for FREE delivery`;
      lines.push(
        `• **${item.name}** (${item.restaurantName}) — ${formatPaise(
          item.sellingPricePaise
        )} (${item.discountPercent}% off ${formatPaise(
          item.originalPricePaise
        )}, ★${item.rating}). ${freeDeliveryTip}`
      );
    });
  }

  if (bestCoupon) {
    lines.push(
      `**AI Savings Tip:** Apply coupon **${bestCoupon.code}** (${bestCoupon.title}) to save an extra ${formatPaise(bestCoupon.savingsPaise)}!`
    );
  }

  if (followUps.length > 0) {
    lines.push(
      `Ready to order? Click **Confirm** on any dish or the curated single-kitchen AI order below — nothing is added until you confirm.`
    );
  }

  return lines.join("\n\n");
}

export async function getSmartCartAddons(params: {
  restaurantId: string;
  currentItemIds: string[];
  currentSubtotalPaise: number;
  dietary?: "veg" | "non_veg" | "egg";
  avoidIngredients?: string[];
}): Promise<{
  addons: FoodItem[];
  message: string;
  needsForFreeDeliveryPaise: number;
  bestCoupon: BestCouponSuggestion | null;
}> {
  const [menu, coupons] = await Promise.all([
    searchFoodItems({
      restaurantId: params.restaurantId,
      onlyAvailable: true,
    }),
    listCoupons(),
  ]);

  const exclude = new Set(params.currentItemIds);
  const candidates = menu.filter(
    (m) =>
      !exclude.has(m.id) &&
      m.isAvailable &&
      (!params.dietary || m.dietaryType === params.dietary) &&
      !containsAvoidedIngredient(m, params.avoidIngredients ?? [])
  );
  const needed = Math.max(0, 9900 - params.currentSubtotalPaise);
  const bestCoupon = findBestCouponForSubtotal(params.currentSubtotalPaise, coupons);

  if (needed > 0) {
    const bestUnlocks = candidates
      .filter((c) => c.sellingPricePaise >= needed)
      .sort((a, b) => a.sellingPricePaise - b.sellingPricePaise)
      .slice(0, 3);
    const fallbackCheap = [...candidates]
      .sort((a, b) => a.sellingPricePaise - b.sellingPricePaise)
      .slice(0, 3);
    const chosen = bestUnlocks.length > 0 ? bestUnlocks : fallbackCheap;
    return {
      addons: chosen,
      needsForFreeDeliveryPaise: needed,
      bestCoupon,
      message:
        chosen.length > 0
          ? `CraveAI Tip: Add ${chosen[0].name} (${formatPaise(
              chosen[0].sellingPricePaise
            )}) to unlock ₹0 FREE Delivery (saves ₹29)!`
          : `Add ${formatPaise(needed)} more for FREE Delivery.`,
    };
  }

  const pairings = candidates
    .filter((c) => c.sellingPricePaise <= 12900)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 3);

  return {
    addons: pairings,
    needsForFreeDeliveryPaise: 0,
    bestCoupon,
    message:
      pairings.length > 0
        ? bestCoupon
          ? `Free Delivery unlocked! Apply ${bestCoupon.code} to save ${formatPaise(
              bestCoupon.savingsPaise
            )} or pair a drink/sweet:`
          : "Free Delivery unlocked! CraveAI suggests pairing a drink or sweet:"
        : bestCoupon
        ? `Free Delivery unlocked! Apply ${bestCoupon.code} for ${formatPaise(
            bestCoupon.savingsPaise
          )} extra savings.`
        : "Free Delivery unlocked!",
  };
}

export async function askRestaurantMenuAI(params: {
  restaurantId: string;
  query: string;
  tasteProfile?: TasteProfile;
}): Promise<{
  restaurantName: string;
  reply: string;
  recommendedItems: FoodItem[];
  suggestedCombo: SuggestedMealCombo | null;
  itemMatchReasons: Record<string, string[]>;
}> {
  const [restaurant, menu, coupons] = await Promise.all([
    getRestaurantById(params.restaurantId),
    searchFoodItems({ restaurantId: params.restaurantId, onlyAvailable: true }),
    listCoupons(),
  ]);

  const restName = restaurant?.name || "This Kitchen";
  const req = mergeCustomerRequirements(
    undefined,
    params.query,
    false,
    restaurant ? [restaurant.city] : [],
    params.tasteProfile
  );
  const intent = buildEffectiveIntent(
    params.query,
    req,
    restaurant ? [restaurant.city] : []
  );

  const ranked = rankItemsByIntent(
    menu,
    intent,
    new Map(restaurant ? [[restaurant.id, restaurant.city]] : []),
    undefined,
    params.restaurantId
  );

  const finalItems = ranked.length > 0 ? ranked : menu.slice(0, 4);
  const combo = buildSingleRestaurantCombo(
    finalItems,
    menu,
    coupons,
    intent.maxPricePaise,
    intent.dietary,
    intent.guestCount,
    intent.avoidIngredients,
    intent.requestedQty ?? 1
  );

  const itemMatchReasons: Record<string, string[]> = {};
  for (const item of finalItems) {
    itemMatchReasons[item.id] = computeItemMatchReasons(item, intent);
  }

  const reply =
    ranked.length > 0
      ? `CraveAI checked **${restName}**'s live menu (${menu.length} available dishes) and picked ${ranked.length} matches${
          intent.maxPricePaise ? ` under ${formatPaise(intent.maxPricePaise)}` : ""
        }.`
      : `Showing top popular dishes from **${restName}**'s live menu right now.`;

  return {
    restaurantName: restName,
    reply,
    recommendedItems: finalItems,
    suggestedCombo: combo,
    itemMatchReasons,
  };
}

export async function askCraveAI(
  prompt: string,
  priorRequirements?: CustomerRequirements,
  options?: {
    resetRequirements?: boolean;
    tasteProfile?: TasteProfile;
    cartContext?: AiCartContext;
    mode?: AiOrderingMode;
  }
): Promise<CraveAIResponse> {
  const [allItems, allRestaurants, coupons] = await Promise.all([
    searchFoodItems({ onlyAvailable: true }),
    listRestaurants(),
    listCoupons(),
  ]);

  const openApprovedRestaurants = allRestaurants.filter(
    (r) => r.isApproved && r.isOpen
  );
  const openRestIds = new Set(openApprovedRestaurants.map((r) => r.id));
  const restCityMap = new Map(
    openApprovedRestaurants.map((r) => [r.id, r.city])
  );
  const availableItems = allItems.filter(
    (item) => item.isAvailable && openRestIds.has(item.restaurantId)
  );

  const catalogCities = Array.from(
    new Set(openApprovedRestaurants.map((r) => r.city.toLowerCase()))
  );
  const notedRequirements = mergeCustomerRequirements(
    priorRequirements,
    prompt,
    options?.resetRequirements,
    catalogCities,
    options?.tasteProfile
  );
  const intent = buildEffectiveIntent(
    prompt,
    notedRequirements,
    catalogCities,
    options?.mode ?? "concierge"
  );
  const fallbackItems = rankItemsByIntent(
    availableItems,
    intent,
    restCityMap,
    options?.cartContext
  );
  const topRestaurants = rankRestaurantsByRequirements(
    openApprovedRestaurants,
    intent,
    fallbackItems,
    availableItems
  );
  const hasCart = Boolean(
    options?.cartContext?.restaurantId &&
      (options.cartContext.items?.length ?? 0) > 0
  );
  const followUpQuestions = buildFollowUpQuestions(notedRequirements, hasCart);

  const computeMatchMap = (items: FoodItem[]) => {
    const map: Record<string, string[]> = {};
    for (const item of items) {
      map[item.id] = computeItemMatchReasons(
        item,
        intent,
        options?.cartContext
      );
    }
    return map;
  };

  if (isOpenAIConfigured()) {
    try {
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      const catalogContext = {
        pricingRules: {
          freeDeliveryThresholdRupees: 99,
        },
        mode: options?.mode ?? "concierge",
        notedRequirements,
        cartContext: options?.cartContext ?? null,
        availableCoupons: coupons.map((c) => ({
          code: c.code,
          title: c.title,
          minOrderRupees: c.minOrderPaise / 100,
        })),
        restaurants: (topRestaurants.length > 0
          ? topRestaurants
          : openApprovedRestaurants.slice(0, 15)
        ).map((r) => ({
          id: r.id,
          name: r.name,
          city: r.city,
          cuisines: r.cuisines,
          rating: r.rating,
          deliveryTimeMins: r.deliveryTimeMins,
          isVegOnly: r.isVegOnly,
        })),
        foodItems: (fallbackItems.length > 0
          ? fallbackItems
          : availableItems.slice(0, 30)
        ).map((f) => ({
          id: f.id,
          name: f.name,
          restaurantId: f.restaurantId,
          restaurantName: f.restaurantName,
          category: f.categoryName,
          dietaryType: f.dietaryType,
          originalPriceRupees: f.originalPricePaise / 100,
          sellingPriceRupees: f.sellingPricePaise / 100,
          discountPercent: f.discountPercent,
          spiceLevel: f.spiceLevel,
          calories: f.calories,
          servings: f.servings,
          rating: f.rating,
          ingredients: f.ingredients,
        })),
      };

      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You are CraveAI, an AI-first food ordering concierge for CraveCraft. STRICT RULES: (1) Acknowledge ALL noted customer requirements (city, dietary, budget, spice, guest count, cravings, meal type, avoided ingredients). (2) ONLY recommend food items and hotels/restaurants present in the provided JSON catalog. NEVER invent restaurant names, prices, ratings, or discounts. (3) If cartContext has items, prioritize items from the same restaurantId or optimizing ₹99+ free delivery & coupons. (4) Never claim to charge payment automatically; tell users to confirm with 1-tap Confirm button. (5) Mention ₹99+ free delivery when helpful. Return valid JSON with keys: reply (string), recommendedItemIds (array of up to 6 item id strings), recommendedRestaurantIds (array of up to 3 restaurant id strings), followUpQuestions (array of up to 3 concise follow-up questions).",
          },
          {
            role: "user",
            content: `Context & Noted Requirements: ${JSON.stringify(
              catalogContext
            )}\n\nLatest customer message: ${prompt}`,
          },
        ],
      });

      const raw = completion.choices[0]?.message?.content;
      if (raw) {
        const parsed = JSON.parse(raw) as {
          reply?: string;
          recommendedItemIds?: string[];
          recommendedRestaurantIds?: string[];
          followUpQuestions?: string[];
        };
        const itemMap = new Map(availableItems.map((i) => [i.id, i]));
        const restMap = new Map(openApprovedRestaurants.map((r) => [r.id, r]));

        const verifiedItems = (parsed.recommendedItemIds ?? [])
          .map((id) => itemMap.get(id))
          .filter((x): x is FoodItem => Boolean(x))
          .slice(0, 6);

        const verifiedRestaurants = (parsed.recommendedRestaurantIds ?? [])
          .map((id) => restMap.get(id))
          .filter((x): x is Restaurant => Boolean(x))
          .slice(0, 3);

        const finalItems =
          verifiedItems.length > 0 ? verifiedItems : fallbackItems;
        const finalRestaurants =
          verifiedRestaurants.length > 0 ? verifiedRestaurants : topRestaurants;
        const finalFollowUps =
          Array.isArray(parsed.followUpQuestions) &&
          parsed.followUpQuestions.length > 0
            ? parsed.followUpQuestions.slice(0, 3)
            : followUpQuestions;

        const combo = buildSingleRestaurantCombo(
          finalItems,
          availableItems,
          coupons,
          intent.maxPricePaise,
          intent.dietary,
          intent.guestCount,
          intent.avoidIngredients,
          intent.requestedQty ?? 1
        );
        const bestCoupon = combo?.couponCode
          ? {
              code: combo.couponCode,
              title:
                coupons.find((c) => c.code === combo.couponCode)?.title ??
                combo.couponCode,
              savingsPaise: combo.couponSavingsPaise ?? 0,
            }
          : findBestCouponForSubtotal(
              options?.cartContext?.subtotalPaise ?? 0,
              coupons
            );
        const suggestedAction = buildSuggestedOrderAction({
          intent,
          combo,
          topItems: finalItems,
          availableItems,
          coupons,
          cartContext: options?.cartContext,
        });

        return {
          reply:
            parsed.reply ||
            buildFallbackReply(
              prompt,
              notedRequirements,
              finalItems,
              finalRestaurants,
              bestCoupon,
              finalFollowUps
            ),
          recommendedItems: finalItems,
          recommendedRestaurants: finalRestaurants,
          suggestedCombo: combo,
          suggestedAction,
          bestCoupon,
          itemMatchReasons: computeMatchMap(finalItems),
          notedRequirements,
          followUpQuestions: finalFollowUps,
          usedOpenAI: true,
          quickFilters: {
            maxPriceRupees: intent.maxPricePaise
              ? intent.maxPricePaise / 100
              : undefined,
            dietary: intent.dietary,
            query: intent.keywords[0],
            city: intent.city,
          },
        };
      }
    } catch {
      // Gracefully fall back to DB-driven engine on any OpenAI API error
    }
  }

  const combo = buildSingleRestaurantCombo(
    fallbackItems,
    availableItems,
    coupons,
    intent.maxPricePaise,
    intent.dietary,
    intent.guestCount,
    intent.avoidIngredients,
    intent.requestedQty ?? 1
  );
  const bestCoupon = combo?.couponCode
    ? {
        code: combo.couponCode,
        title:
          coupons.find((c) => c.code === combo.couponCode)?.title ??
          combo.couponCode,
        savingsPaise: combo.couponSavingsPaise ?? 0,
      }
    : findBestCouponForSubtotal(
        options?.cartContext?.subtotalPaise ?? 0,
        coupons
      );
  const suggestedAction = buildSuggestedOrderAction({
    intent,
    combo,
    topItems: fallbackItems,
    availableItems,
    coupons,
    cartContext: options?.cartContext,
  });

  return {
    reply: buildFallbackReply(
      prompt,
      notedRequirements,
      fallbackItems,
      topRestaurants,
      bestCoupon,
      followUpQuestions
    ),
    recommendedItems: fallbackItems,
    recommendedRestaurants: topRestaurants,
    suggestedCombo: combo,
    suggestedAction,
    bestCoupon,
    itemMatchReasons: computeMatchMap(fallbackItems),
    notedRequirements,
    followUpQuestions,
    usedOpenAI: false,
    quickFilters: {
      maxPriceRupees: intent.maxPricePaise
        ? intent.maxPricePaise / 100
        : undefined,
      dietary: intent.dietary,
      query: intent.keywords[0],
      city: intent.city,
    },
  };
}
