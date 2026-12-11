import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import {
  deleteFoodItem,
  getFoodItemById,
  getRestaurantById,
  listReviews,
  updateFoodItem,
} from "@/lib/data/catalog-repo";

const patchFoodSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  description: z.string().min(4).max(500).optional(),
  categoryId: z.string().optional(),
  imageUrl: z.string().optional(),
  dietaryType: z.enum(["veg", "non_veg", "egg"]).optional(),
  originalPricePaise: z.number().int().positive().optional(),
  sellingPricePaise: z.number().int().positive().optional(),
  isAvailable: z.boolean().optional(),
  spiceLevel: z.enum(["mild", "medium", "spicy"]).optional(),
  ingredients: z.array(z.string()).optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const item = await getFoodItemById(id);
  if (!item) {
    return NextResponse.json(
      { error: "Food item not found." },
      { status: 404 }
    );
  }
  const [restaurant, reviews] = await Promise.all([
    getRestaurantById(item.restaurantId),
    listReviews({ foodItemId: id }),
  ]);

  return NextResponse.json({ item, restaurant, reviews });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requireUser(["restaurant", "admin"]);
  if (error) return error;

  const { id } = await context.params;
  const item = await getFoodItemById(id);
  if (!item) {
    return NextResponse.json(
      { error: "Food item not found." },
      { status: 404 }
    );
  }
  const restaurant = await getRestaurantById(item.restaurantId);
  if (user.role !== "admin" && restaurant?.ownerId !== user.id) {
    return NextResponse.json(
      { error: "Unauthorized to edit this food item." },
      { status: 403 }
    );
  }

  const body = await request.json();
  const parsed = patchFoodSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  const orig = parsed.data.originalPricePaise ?? item.originalPricePaise;
  const sell = parsed.data.sellingPricePaise ?? item.sellingPricePaise;
  if (sell > orig) {
    return NextResponse.json(
      { error: "Discounted price cannot exceed original price." },
      { status: 400 }
    );
  }

  const updated = await updateFoodItem(id, parsed.data);
  return NextResponse.json({ item: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requireUser(["restaurant", "admin"]);
  if (error) return error;

  const { id } = await context.params;
  const item = await getFoodItemById(id);
  if (!item) {
    return NextResponse.json(
      { error: "Food item not found." },
      { status: 404 }
    );
  }
  const restaurant = await getRestaurantById(item.restaurantId);
  if (user.role !== "admin" && restaurant?.ownerId !== user.id) {
    return NextResponse.json(
      { error: "Unauthorized to delete this food item." },
      { status: 403 }
    );
  }

  await deleteFoodItem(id);
  return NextResponse.json({ ok: true });
}
