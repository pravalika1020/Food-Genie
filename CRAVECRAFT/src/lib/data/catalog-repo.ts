import crypto from "crypto";
import type {
  Coupon,
  DietaryType,
  FoodCategory,
  FoodItem,
  Offer,
  PricingSettings,
  Restaurant,
  Review,
} from "@/types/domain";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getDemoDb, persistDemoDb } from "@/lib/data/demo-store";
import {
  calculateDiscountPercent,
  DEFAULT_PRICING_SETTINGS,
} from "@/lib/pricing/calculator";
import { slugify } from "@/lib/security/sanitize";
import { getCitiesByState } from "@/lib/locations/india";
import { getFamousDishesForCity } from "@/lib/data/dish-matching";
import {
  mapCategoryRow,
  mapCouponRow,
  mapFoodItemRow,
  mapOfferRow,
  mapPricingSettingsRow,
  mapRestaurantRow,
  mapReviewRow,
} from "./mappers";

export interface FoodSearchParams {
  q?: string;
  city?: string;
  famousForCity?: string;
  includeCatalogVariants?: boolean;
  limit?: number;
  category?: string;
  restaurantId?: string;
  maxPricePaise?: number;
  minRating?: number;
  dietary?: DietaryType | "all";
  maxDeliveryTime?: number;
  minDiscountPercent?: number;
  sort?: "popularity" | "price_asc" | "price_desc" | "rating" | "discount";
  onlyAvailable?: boolean;
}

export async function getPricingSettings(): Promise<PricingSettings> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from("platform_settings")
        .select("*")
        .eq("id", 1)
        .single();
      if (data) return mapPricingSettingsRow(data);
    }
    return DEFAULT_PRICING_SETTINGS;
  }
  return { ...getDemoDb().pricingSettings };
}

export async function updatePricingSettings(
  updates: Partial<PricingSettings>
): Promise<PricingSettings> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error("Supabase admin client unavailable.");
    const current = await getPricingSettings();
    const merged = {
      free_delivery_threshold_paise:
        updates.freeDeliveryThresholdPaise ?? current.freeDeliveryThresholdPaise,
      delivery_fee_paise: updates.deliveryFeePaise ?? current.deliveryFeePaise,
      platform_fee_paise: updates.platformFeePaise ?? current.platformFeePaise,
      default_tax_rate_bps:
        updates.defaultTaxRateBps ?? current.defaultTaxRateBps,
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await admin
      .from("platform_settings")
      .update(merged)
      .eq("id", 1)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapPricingSettingsRow(data);
  }

  const db = getDemoDb();
  db.pricingSettings = {
    ...db.pricingSettings,
    ...updates,
  };
  persistDemoDb(db);
  return { ...db.pricingSettings };
}

export async function listCategories(includeInactive = false): Promise<FoodCategory[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      let query = supabase
        .from("food_categories")
        .select("*")
        .order("sort_order", { ascending: true });
      if (!includeInactive) query = query.eq("is_active", true);
      const { data } = await query;
      return (data ?? []).map(mapCategoryRow);
    }
  }
  const db = getDemoDb();
  return db.categories
    .filter((c) => includeInactive || c.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function createCategory(input: {
  name: string;
  description: string;
  imageUrl: string;
  sortOrder?: number;
}): Promise<FoodCategory> {
  const slug = slugify(input.name);
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error("Supabase admin client unavailable.");
    const { data, error } = await admin
      .from("food_categories")
      .insert({
        name: input.name,
        slug,
        description: input.description,
        image_url: input.imageUrl,
        sort_order: input.sortOrder ?? 10,
        is_active: true,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapCategoryRow(data);
  }
  const db = getDemoDb();
  const created: FoodCategory = {
    id: crypto.randomUUID(),
    name: input.name,
    slug,
    description: input.description,
    imageUrl: input.imageUrl,
    sortOrder: input.sortOrder ?? db.categories.length + 1,
    isActive: true,
  };
  db.categories.push(created);
  persistDemoDb(db);
  return created;
}

export async function updateCategory(
  id: string,
  updates: Partial<FoodCategory>
): Promise<FoodCategory | null> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error("Supabase admin client unavailable.");
    const { data, error } = await admin
      .from("food_categories")
      .update({
        ...(updates.name !== undefined ? { name: updates.name, slug: slugify(updates.name) } : {}),
        ...(updates.description !== undefined ? { description: updates.description } : {}),
        ...(updates.imageUrl !== undefined ? { image_url: updates.imageUrl } : {}),
        ...(updates.isActive !== undefined ? { is_active: updates.isActive } : {}),
        ...(updates.sortOrder !== undefined ? { sort_order: updates.sortOrder } : {}),
      })
      .eq("id", id)
      .select("*")
      .single();
    if (error) return null;
    return mapCategoryRow(data);
  }
  const db = getDemoDb();
  const idx = db.categories.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  db.categories[idx] = { ...db.categories[idx], ...updates };
  persistDemoDb(db);
  return db.categories[idx];
}

export async function listRestaurants(options?: {
  includeUnapproved?: boolean;
  ownerId?: string;
  q?: string;
  city?: string;
  state?: string;
  cuisine?: string;
  vegOnly?: boolean;
  minRating?: number;
  maxDeliveryTime?: number;
}): Promise<Restaurant[]> {
  let list: Restaurant[] = [];
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      let query = supabase.from("restaurants").select("*").order("rating", { ascending: false });
      if (!options?.includeUnapproved && !options?.ownerId) {
        query = query.eq("is_approved", true);
      }
      if (options?.ownerId) {
        query = query.eq("owner_id", options.ownerId);
      }
      const { data } = await query;
      list = (data ?? []).map(mapRestaurantRow);
    }
  } else {
    const db = getDemoDb();
    list = db.restaurants.filter((r) => {
      if (options?.ownerId) return r.ownerId === options.ownerId;
      if (!options?.includeUnapproved && !r.isApproved) return false;
      return true;
    });
  }

  return list.filter((r) => {
    if (options?.vegOnly && !r.isVegOnly) return false;
    if (options?.minRating && r.rating < options.minRating) return false;
    if (options?.maxDeliveryTime && r.deliveryTimeMins > options.maxDeliveryTime)
      return false;
    if (
      options?.state &&
      options.state.toLowerCase() !== "all" &&
      options.state.toLowerCase() !== "all india"
    ) {
      const stateCities = getCitiesByState(options.state).map((c) =>
        c.toLowerCase()
      );
      if (
        stateCities.length > 0 &&
        !stateCities.some((sc) => r.city.toLowerCase().includes(sc))
      ) {
        return false;
      }
    }
    if (
      options?.city &&
      options.city.toLowerCase() !== "all" &&
      options.city.toLowerCase() !== "all india" &&
      !r.city.toLowerCase().includes(options.city.toLowerCase())
    ) {
      return false;
    }
    if (
      options?.cuisine &&
      options.cuisine !== "all" &&
      !r.cuisines.some((c) =>
        c.toLowerCase().includes(options.cuisine!.toLowerCase())
      )
    ) {
      return false;
    }
    if (options?.q) {
      const q = options.q.toLowerCase();
      const hit =
        r.name.toLowerCase().includes(q) ||
        r.area.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.cuisines.some((c) => c.toLowerCase().includes(q));
      if (!hit) return false;
    }
    return true;
  });
}

export async function getRestaurantById(id: string): Promise<Restaurant | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from("restaurants")
        .select("*")
        .eq("id", id)
        .single();
      return data ? mapRestaurantRow(data) : null;
    }
  }
  return getDemoDb().restaurants.find((r) => r.id === id) ?? null;
}

export async function createRestaurant(
  ownerId: string,
  input: {
    name: string;
    description: string;
    cuisines: string[];
    address: string;
    city: string;
    area: string;
    phone: string;
    imageUrl: string;
    deliveryTimeMins: number;
    isVegOnly: boolean;
    isApproved?: boolean;
  }
): Promise<Restaurant> {
  const slug = `${slugify(input.name)}-${Math.floor(1000 + Math.random() * 9000)}`;
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error("Supabase admin client unavailable.");
    const { data, error } = await admin
      .from("restaurants")
      .insert({
        owner_id: ownerId,
        name: input.name,
        slug,
        description: input.description,
        cuisines: input.cuisines,
        address: input.address,
        city: input.city,
        area: input.area,
        phone: input.phone,
        image_url: input.imageUrl,
        delivery_time_mins: input.deliveryTimeMins,
        is_veg_only: input.isVegOnly,
        is_approved: input.isApproved ?? false,
        is_open: true,
        is_demo: false,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    await admin.from("restaurant_users").insert({
      restaurant_id: data.id,
      user_id: ownerId,
      role: "owner",
    });
    return mapRestaurantRow(data);
  }

  const db = getDemoDb();
  const now = new Date().toISOString();
  const created: Restaurant = {
    id: crypto.randomUUID(),
    ownerId,
    name: input.name,
    slug,
    description: input.description,
    cuisines: input.cuisines,
    address: input.address,
    city: input.city,
    area: input.area,
    phone: input.phone,
    imageUrl: input.imageUrl,
    bannerUrl: input.imageUrl,
    rating: 4.3,
    reviewCount: 0,
    deliveryTimeMins: input.deliveryTimeMins,
    isVegOnly: input.isVegOnly,
    isApproved: input.isApproved ?? false,
    isOpen: true,
    isDemo: false,
    createdAt: now,
    updatedAt: now,
  };
  db.restaurants.push(created);
  persistDemoDb(db);
  return created;
}

export async function updateRestaurant(
  id: string,
  updates: Partial<Restaurant>
): Promise<Restaurant | null> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error("Supabase admin client unavailable.");
    const payload: Record<string, unknown> = {};
    if (updates.name !== undefined) payload.name = updates.name;
    if (updates.description !== undefined) payload.description = updates.description;
    if (updates.cuisines !== undefined) payload.cuisines = updates.cuisines;
    if (updates.address !== undefined) payload.address = updates.address;
    if (updates.city !== undefined) payload.city = updates.city;
    if (updates.area !== undefined) payload.area = updates.area;
    if (updates.phone !== undefined) payload.phone = updates.phone;
    if (updates.imageUrl !== undefined) payload.image_url = updates.imageUrl;
    if (updates.deliveryTimeMins !== undefined)
      payload.delivery_time_mins = updates.deliveryTimeMins;
    if (updates.isVegOnly !== undefined) payload.is_veg_only = updates.isVegOnly;
    if (updates.isApproved !== undefined) payload.is_approved = updates.isApproved;
    if (updates.isOpen !== undefined) payload.is_open = updates.isOpen;

    const { data, error } = await admin
      .from("restaurants")
      .update(payload)
      .eq("id", id)
      .select("*")
      .single();
    if (error) return null;
    return mapRestaurantRow(data);
  }

  const db = getDemoDb();
  const idx = db.restaurants.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  db.restaurants[idx] = {
    ...db.restaurants[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  persistDemoDb(db);
  return db.restaurants[idx];
}

export async function searchFoodItems(
  params: FoodSearchParams = {}
): Promise<FoodItem[]> {
  let items: FoodItem[] = [];
  let restaurants: Restaurant[] = [];
  let categories: FoodCategory[] = [];

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const [{ data: itemRows }, { data: restRows }, { data: catRows }] =
        await Promise.all([
          supabase
            .from("food_items")
            .select("*, restaurants(name, delivery_time_mins, cuisines, is_approved), food_categories(name, slug)")
            .order("order_count", { ascending: false }),
          supabase.from("restaurants").select("*").eq("is_approved", true),
          supabase.from("food_categories").select("*"),
        ]);
      restaurants = (restRows ?? []).map(mapRestaurantRow);
      categories = (catRows ?? []).map(mapCategoryRow);
      items = (itemRows ?? []).map((row) => {
        const mapped = mapFoodItemRow(row);
        return mapped;
      });
    }
  } else {
    const db = getDemoDb();
    restaurants = db.restaurants;
    categories = db.categories;
    items = db.foodItems.map((item) => {
      const rest = restaurants.find((r) => r.id === item.restaurantId);
      const cat = categories.find((c) => c.id === item.categoryId);
      return {
        ...item,
        restaurantName: rest?.name ?? item.restaurantName,
        categoryName: cat?.name ?? item.categoryName,
        discountPercent: calculateDiscountPercent(
          item.originalPricePaise,
          item.sellingPricePaise
        ),
      };
    });
  }

  const restMap = new Map(restaurants.map((r) => [r.id, r]));
  const catMap = new Map(categories.map((c) => [c.id, c]));

  const filtered = items.filter((item) => {
    const rest = restMap.get(item.restaurantId);
    if (!params.restaurantId && rest && !rest.isApproved) return false;
    if (params.onlyAvailable !== false && !item.isAvailable) return false;
    if (params.includeCatalogVariants === false && item.isCatalogVariant) {
      return false;
    }
    if (params.restaurantId && item.restaurantId !== params.restaurantId)
      return false;
    if (
      params.city &&
      params.city.toLowerCase() !== "all" &&
      params.city.toLowerCase() !== "all india"
    ) {
      const cityLower = params.city.toLowerCase();
      const restHit = rest && rest.city.toLowerCase().includes(cityLower);
      const famousHit = item.famousCities?.some((fc) =>
        fc.toLowerCase().includes(cityLower)
      );
      if (!restHit && !famousHit) {
        return false;
      }
    }

    if (params.category && params.category !== "all") {
      const cat = catMap.get(item.categoryId);
      const catMatch =
        item.categoryId === params.category ||
        cat?.slug.toLowerCase() === params.category.toLowerCase() ||
        cat?.name.toLowerCase() === params.category.toLowerCase();
      if (!catMatch) return false;
    }

    if (params.maxPricePaise && item.sellingPricePaise > params.maxPricePaise)
      return false;
    if (params.minRating && item.rating < params.minRating) return false;
    if (
      params.dietary &&
      params.dietary !== "all" &&
      item.dietaryType !== params.dietary
    ) {
      return false;
    }
    if (
      params.maxDeliveryTime &&
      rest &&
      rest.deliveryTimeMins > params.maxDeliveryTime
    ) {
      return false;
    }
    if (
      params.minDiscountPercent &&
      item.discountPercent < params.minDiscountPercent
    ) {
      return false;
    }

    if (params.q && params.q.trim()) {
      const q = params.q.trim().toLowerCase();
      const restName = (rest?.name ?? item.restaurantName ?? "").toLowerCase();
      const restCuisines = (rest?.cuisines ?? []).join(" ").toLowerCase();
      const catName = (catMap.get(item.categoryId)?.name ?? item.categoryName ?? "").toLowerCase();
      const haystack = [
        item.name,
        item.catalogCode ?? "",
        item.description,
        restName,
        restCuisines,
        catName,
        ...(item.famousCities ?? []),
        ...item.ingredients,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  if (params.famousForCity && params.famousForCity.toLowerCase() !== "all india") {
    const famous = getFamousDishesForCity(
      params.famousForCity,
      filtered,
      restaurants,
      params.limit ?? 24
    );
    return famous;
  }

  switch (params.sort) {
    case "price_asc":
      filtered.sort((a, b) => a.sellingPricePaise - b.sellingPricePaise);
      break;
    case "price_desc":
      filtered.sort((a, b) => b.sellingPricePaise - a.sellingPricePaise);
      break;
    case "rating":
      filtered.sort((a, b) => b.rating - a.rating);
      break;
    case "discount":
      filtered.sort((a, b) => b.discountPercent - a.discountPercent);
      break;
    case "popularity":
    default:
      filtered.sort((a, b) => {
        if (Boolean(a.isCatalogVariant) !== Boolean(b.isCatalogVariant)) {
          return a.isCatalogVariant ? 1 : -1;
        }
        return b.orderCount - a.orderCount;
      });
      break;
  }

  return params.limit && params.limit > 0
    ? filtered.slice(0, params.limit)
    : filtered;
}

export async function getFoodItemById(id: string): Promise<FoodItem | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from("food_items")
        .select("*, restaurants(name), food_categories(name)")
        .eq("id", id)
        .single();
      return data ? mapFoodItemRow(data) : null;
    }
  }
  const db = getDemoDb();
  const item = db.foodItems.find((f) => f.id === id);
  if (!item) return null;
  const rest = db.restaurants.find((r) => r.id === item.restaurantId);
  const cat = db.categories.find((c) => c.id === item.categoryId);
  return {
    ...item,
    restaurantName: rest?.name ?? item.restaurantName,
    categoryName: cat?.name ?? item.categoryName,
    discountPercent: calculateDiscountPercent(
      item.originalPricePaise,
      item.sellingPricePaise
    ),
  };
}

export async function createFoodItem(input: {
  restaurantId: string;
  categoryId: string;
  name: string;
  description: string;
  imageUrl: string;
  dietaryType: DietaryType;
  originalPricePaise: number;
  sellingPricePaise: number;
  taxRateBps?: number;
  ingredients?: string[];
  spiceLevel?: "mild" | "medium" | "spicy";
  servings?: number;
  isAvailable?: boolean;
}): Promise<FoodItem> {
  const selling = Math.min(input.originalPricePaise, input.sellingPricePaise);
  const slug = `${slugify(input.name)}-${Math.floor(100 + Math.random() * 900)}`;

  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error("Supabase admin client unavailable.");
    const { data, error } = await admin
      .from("food_items")
      .insert({
        restaurant_id: input.restaurantId,
        category_id: input.categoryId,
        name: input.name,
        slug,
        description: input.description,
        image_url: input.imageUrl,
        dietary_type: input.dietaryType,
        original_price_paise: input.originalPricePaise,
        selling_price_paise: selling,
        tax_rate_bps: input.taxRateBps ?? 500,
        ingredients: input.ingredients ?? [],
        spice_level: input.spiceLevel ?? "medium",
        servings: input.servings ?? 1,
        is_available: input.isAvailable ?? true,
        is_demo: false,
      })
      .select("*, restaurants(name), food_categories(name)")
      .single();
    if (error) throw new Error(error.message);
    return mapFoodItemRow(data);
  }

  const db = getDemoDb();
  const rest = db.restaurants.find((r) => r.id === input.restaurantId);
  const cat = db.categories.find((c) => c.id === input.categoryId);
  const now = new Date().toISOString();
  const created: FoodItem = {
    id: crypto.randomUUID(),
    restaurantId: input.restaurantId,
    restaurantName: rest?.name,
    categoryId: input.categoryId,
    categoryName: cat?.name,
    name: input.name,
    slug,
    description: input.description,
    imageUrl: input.imageUrl,
    dietaryType: input.dietaryType,
    originalPricePaise: input.originalPricePaise,
    sellingPricePaise: selling,
    discountPercent: calculateDiscountPercent(input.originalPricePaise, selling),
    taxRateBps: input.taxRateBps ?? 500,
    ingredients: input.ingredients ?? [],
    spiceLevel: input.spiceLevel ?? "medium",
    servings: input.servings ?? 1,
    rating: 4.5,
    reviewCount: 0,
    orderCount: 0,
    isAvailable: input.isAvailable ?? true,
    isTrending: false,
    isRecommended: false,
    isDemo: false,
    createdAt: now,
    updatedAt: now,
  };
  db.foodItems.unshift(created);
  persistDemoDb(db);
  return created;
}

export async function updateFoodItem(
  id: string,
  updates: Partial<FoodItem>
): Promise<FoodItem | null> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error("Supabase admin client unavailable.");
    const payload: Record<string, unknown> = {};
    if (updates.name !== undefined) payload.name = updates.name;
    if (updates.description !== undefined) payload.description = updates.description;
    if (updates.categoryId !== undefined) payload.category_id = updates.categoryId;
    if (updates.imageUrl !== undefined) payload.image_url = updates.imageUrl;
    if (updates.dietaryType !== undefined) payload.dietary_type = updates.dietaryType;
    if (updates.originalPricePaise !== undefined)
      payload.original_price_paise = updates.originalPricePaise;
    if (updates.sellingPricePaise !== undefined)
      payload.selling_price_paise = updates.sellingPricePaise;
    if (updates.isAvailable !== undefined) payload.is_available = updates.isAvailable;
    if (updates.spiceLevel !== undefined) payload.spice_level = updates.spiceLevel;
    if (updates.ingredients !== undefined) payload.ingredients = updates.ingredients;

    const { data, error } = await admin
      .from("food_items")
      .update(payload)
      .eq("id", id)
      .select("*, restaurants(name), food_categories(name)")
      .single();
    if (error) return null;
    return mapFoodItemRow(data);
  }

  const db = getDemoDb();
  const idx = db.foodItems.findIndex((f) => f.id === id);
  if (idx === -1) return null;
  const current = db.foodItems[idx];
  const orig = updates.originalPricePaise ?? current.originalPricePaise;
  const sell = Math.min(
    orig,
    updates.sellingPricePaise ?? current.sellingPricePaise
  );
  db.foodItems[idx] = {
    ...current,
    ...updates,
    originalPricePaise: orig,
    sellingPricePaise: sell,
    discountPercent: calculateDiscountPercent(orig, sell),
    updatedAt: new Date().toISOString(),
  };
  persistDemoDb(db);
  return db.foodItems[idx];
}

export async function deleteFoodItem(id: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return false;
    const { error } = await admin.from("food_items").delete().eq("id", id);
    return !error;
  }
  const db = getDemoDb();
  const before = db.foodItems.length;
  db.foodItems = db.foodItems.filter((f) => f.id !== id);
  persistDemoDb(db);
  return db.foodItems.length < before;
}

export async function listCoupons(includeInactive = false): Promise<Coupon[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      let query = supabase.from("coupons").select("*").order("created_at", { ascending: false });
      if (!includeInactive) query = query.eq("is_active", true);
      const { data } = await query;
      return (data ?? []).map(mapCouponRow);
    }
  }
  return getDemoDb().coupons.filter((c) => includeInactive || c.isActive);
}

export async function getCouponByCode(code: string): Promise<Coupon | null> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from("coupons")
        .select("*")
        .eq("code", normalized)
        .single();
      return data ? mapCouponRow(data) : null;
    }
  }
  return (
    getDemoDb().coupons.find((c) => c.code.toUpperCase() === normalized) ?? null
  );
}

export async function createCoupon(input: Omit<Coupon, "id" | "usedCount">): Promise<Coupon> {
  const code = input.code.trim().toUpperCase();
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error("Supabase admin client unavailable.");
    const { data, error } = await admin
      .from("coupons")
      .insert({
        code,
        title: input.title,
        description: input.description,
        discount_type: input.discountType,
        discount_value: input.discountValue,
        min_order_paise: input.minOrderPaise,
        max_discount_paise: input.maxDiscountPaise,
        usage_limit: input.usageLimit,
        is_active: input.isActive,
        valid_until: input.validUntil,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapCouponRow(data);
  }
  const db = getDemoDb();
  const created: Coupon = {
    ...input,
    id: crypto.randomUUID(),
    code,
    usedCount: 0,
  };
  db.coupons.unshift(created);
  persistDemoDb(db);
  return created;
}

export async function toggleCoupon(id: string, isActive: boolean): Promise<Coupon | null> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return null;
    const { data } = await admin
      .from("coupons")
      .update({ is_active: isActive })
      .eq("id", id)
      .select("*")
      .single();
    return data ? mapCouponRow(data) : null;
  }
  const db = getDemoDb();
  const coupon = db.coupons.find((c) => c.id === id);
  if (!coupon) return null;
  coupon.isActive = isActive;
  persistDemoDb(db);
  return coupon;
}

export async function listOffers(options?: {
  restaurantId?: string;
  includeInactive?: boolean;
}): Promise<Offer[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      let query = supabase
        .from("offers")
        .select("*, restaurants(name)")
        .order("created_at", { ascending: false });
      if (!options?.includeInactive) query = query.eq("is_active", true);
      if (options?.restaurantId)
        query = query.eq("restaurant_id", options.restaurantId);
      const { data } = await query;
      return (data ?? []).map(mapOfferRow);
    }
  }
  const db = getDemoDb();
  return db.offers.filter((o) => {
    if (!options?.includeInactive && !o.isActive) return false;
    if (options?.restaurantId && o.restaurantId !== options.restaurantId)
      return false;
    return true;
  });
}

export async function createOffer(input: Omit<Offer, "id">): Promise<Offer> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error("Supabase admin client unavailable.");
    const { data, error } = await admin
      .from("offers")
      .insert({
        restaurant_id: input.restaurantId || null,
        title: input.title,
        description: input.description,
        discount_type: input.discountType,
        discount_value: input.discountValue,
        min_order_paise: input.minOrderPaise,
        max_discount_paise: input.maxDiscountPaise,
        badge_text: input.badgeText,
        is_active: input.isActive,
        valid_until: input.validUntil,
      })
      .select("*, restaurants(name)")
      .single();
    if (error) throw new Error(error.message);
    return mapOfferRow(data);
  }
  const db = getDemoDb();
  const rest = input.restaurantId
    ? db.restaurants.find((r) => r.id === input.restaurantId)
    : null;
  const created: Offer = {
    ...input,
    id: crypto.randomUUID(),
    restaurantName: rest?.name ?? "CraveCraft Platform",
  };
  db.offers.unshift(created);
  persistDemoDb(db);
  return created;
}

export async function toggleOffer(id: string, isActive: boolean): Promise<Offer | null> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return null;
    const { data } = await admin
      .from("offers")
      .update({ is_active: isActive })
      .eq("id", id)
      .select("*, restaurants(name)")
      .single();
    return data ? mapOfferRow(data) : null;
  }
  const db = getDemoDb();
  const offer = db.offers.find((o) => o.id === id);
  if (!offer) return null;
  offer.isActive = isActive;
  persistDemoDb(db);
  return offer;
}

export async function listReviews(options?: {
  restaurantId?: string;
  foodItemId?: string;
  limit?: number;
}): Promise<Review[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      let query = supabase
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false });
      if (options?.restaurantId)
        query = query.eq("restaurant_id", options.restaurantId);
      if (options?.foodItemId)
        query = query.eq("food_item_id", options.foodItemId);
      if (options?.limit) query = query.limit(options.limit);
      const { data } = await query;
      return (data ?? []).map(mapReviewRow);
    }
  }
  const db = getDemoDb();
  const filtered = db.reviews
    .filter((r) => {
      if (options?.restaurantId && r.restaurantId !== options.restaurantId)
        return false;
      if (options?.foodItemId && r.foodItemId !== options.foodItemId)
        return false;
      return true;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return options?.limit ? filtered.slice(0, options.limit) : filtered;
}

export async function createReview(input: {
  userId: string;
  userName: string;
  restaurantId: string;
  foodItemId?: string | null;
  orderId?: string | null;
  rating: number;
  comment: string;
}): Promise<Review> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error("Supabase admin client unavailable.");
    const { data, error } = await admin
      .from("reviews")
      .insert({
        user_id: input.userId,
        user_name: input.userName,
        restaurant_id: input.restaurantId,
        food_item_id: input.foodItemId ?? null,
        order_id: input.orderId ?? null,
        rating: input.rating,
        comment: input.comment,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapReviewRow(data);
  }
  const db = getDemoDb();
  const created: Review = {
    id: crypto.randomUUID(),
    userId: input.userId,
    userName: input.userName,
    restaurantId: input.restaurantId,
    foodItemId: input.foodItemId ?? null,
    orderId: input.orderId ?? null,
    rating: input.rating,
    comment: input.comment,
    createdAt: new Date().toISOString(),
  };
  db.reviews.unshift(created);
  persistDemoDb(db);
  return created;
}
