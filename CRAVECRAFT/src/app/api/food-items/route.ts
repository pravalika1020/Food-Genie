import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import {
  createFoodItem,
  getRestaurantById,
  searchFoodItems,
} from "@/lib/data/catalog-repo";
import { isValidImageUrl, sanitizeText } from "@/lib/security/sanitize";
import type { DietaryType } from "@/types/domain";

const createFoodSchema = z.object({
  restaurantId: z.string().min(1),
  categoryId: z.string().min(1),
  name: z.string().min(2).max(120),
  description: z.string().min(4).max(500),
  imageUrl: z.string().optional(),
  dietaryType: z.enum(["veg", "non_veg", "egg"]),
  originalPricePaise: z.number().int().positive(),
  sellingPricePaise: z.number().int().positive(),
  taxRateBps: z.number().int().min(0).max(2800).optional(),
  ingredients: z.array(z.string()).optional(),
  spiceLevel: z.enum(["mild", "medium", "spicy"]).optional(),
  servings: z.number().int().min(1).max(10).optional(),
  isAvailable: z.boolean().optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? undefined;
  const city = searchParams.get("city") ?? undefined;
  const category = searchParams.get("category") ?? undefined;
  const restaurantId = searchParams.get("restaurantId") ?? undefined;
  const famous = searchParams.get("famous") === "true";
  const includeVariantsParam = searchParams.get("includeVariants");
  const limitParam = searchParams.get("limit")
    ? Number(searchParams.get("limit"))
    : undefined;
  const maxPriceRupees = searchParams.get("maxPrice");
  const dietaryParam = searchParams.get("dietary");

  const hasExplicitBrowseSignal = Boolean(
    q?.trim() || (category && category !== "all") || restaurantId || city
  );
  const includeCatalogVariants =
    includeVariantsParam === "true" || famous || hasExplicitBrowseSignal;

  const items = await searchFoodItems({
    q,
    city: famous ? undefined : city,
    famousForCity: famous && city ? city : undefined,
    includeCatalogVariants,
    limit:
      limitParam ??
      (famous ? 24 : hasExplicitBrowseSignal && !restaurantId ? 60 : undefined),
    category,
    restaurantId,
    maxPricePaise: maxPriceRupees ? Number(maxPriceRupees) * 100 : undefined,
    minRating: searchParams.get("minRating")
      ? Number(searchParams.get("minRating"))
      : undefined,
    dietary:
      dietaryParam && ["veg", "non_veg", "egg"].includes(dietaryParam)
        ? (dietaryParam as DietaryType)
        : "all",
    maxDeliveryTime: searchParams.get("maxDeliveryTime")
      ? Number(searchParams.get("maxDeliveryTime"))
      : undefined,
    minDiscountPercent: searchParams.get("minDiscount")
      ? Number(searchParams.get("minDiscount"))
      : undefined,
    sort:
      (searchParams.get("sort") as
        | "popularity"
        | "price_asc"
        | "price_desc"
        | "rating"
        | "discount") ?? "popularity",
    onlyAvailable: searchParams.get("includeUnavailable") !== "true",
  });

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const { user, error } = await requireUser(["restaurant", "admin"]);
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = createFoodSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid food item data." },
        { status: 400 }
      );
    }

    if (parsed.data.sellingPricePaise > parsed.data.originalPricePaise) {
      return NextResponse.json(
        { error: "Discounted price cannot exceed original price." },
        { status: 400 }
      );
    }

    const restaurant = await getRestaurantById(parsed.data.restaurantId);
    if (!restaurant) {
      return NextResponse.json(
        { error: "Restaurant not found." },
        { status: 404 }
      );
    }
    if (user.role !== "admin" && restaurant.ownerId !== user.id) {
      return NextResponse.json(
        { error: "You can only add menu items to your own restaurant." },
        { status: 403 }
      );
    }

    const dishLower = parsed.data.name.toLowerCase();
    const fallbackPool = dishLower.includes("biryani")
      ? ["/images/dishes/hyderabadi_dum_biryani.jpg", "/images/dishes/andhra_fry_pulao.jpg", "/images/dishes/chicken-biryani.jpg"]
      : dishLower.includes("dosa")
      ? ["/images/dishes/andhra_ghee_roast_dosa.jpg", "/images/dishes/masala-dosa.jpg"]
      : dishLower.includes("burger")
      ? ["/images/dishes/peri_peri_burger_1.jpg", "/images/dishes/peri_peri_burger_2.jpg"]
      : dishLower.includes("pizza")
      ? ["/images/dishes/margherita_pepper_paneer_pizza.jpg"]
      : dishLower.includes("lassi")
      ? ["/images/dishes/mango_lassi_1.jpg", "/images/dishes/mango_lassi_2.jpg"]
      : dishLower.includes("thali")
      ? ["/images/dishes/kakinada_veg_thali.jpg", "/images/dishes/royal-thali.jpg"]
      : ["/images/dishes/paneer_butter_masala.jpg", "/images/dishes/butter-chicken.jpg", "/images/dishes/millet-bowl.jpg"];
    const fallbackImg =
      fallbackPool[Math.floor(Math.random() * fallbackPool.length)];
    const imageUrl =
      parsed.data.imageUrl && isValidImageUrl(parsed.data.imageUrl)
        ? parsed.data.imageUrl
        : fallbackImg;

    const item = await createFoodItem({
      ...parsed.data,
      name: sanitizeText(parsed.data.name, 120),
      description: sanitizeText(parsed.data.description, 500),
      imageUrl,
      ingredients: (parsed.data.ingredients ?? []).map((i) =>
        sanitizeText(i, 40)
      ),
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create food item." },
      { status: 500 }
    );
  }
}
