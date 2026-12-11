import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, requireUser } from "@/lib/auth/session";
import {
  getRestaurantById,
  listOffers,
  listReviews,
  searchFoodItems,
  updateRestaurant,
} from "@/lib/data/catalog-repo";

const patchSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  description: z.string().min(5).max(600).optional(),
  cuisines: z.array(z.string()).optional(),
  address: z.string().min(4).max(250).optional(),
  city: z.string().min(2).max(80).optional(),
  area: z.string().min(2).max(80).optional(),
  phone: z.string().min(6).max(20).optional(),
  imageUrl: z.string().optional(),
  deliveryTimeMins: z.number().int().min(10).max(120).optional(),
  isVegOnly: z.boolean().optional(),
  isOpen: z.boolean().optional(),
  isApproved: z.boolean().optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const restaurant = await getRestaurantById(id);
  if (!restaurant) {
    return NextResponse.json(
      { error: "Restaurant not found." },
      { status: 404 }
    );
  }

  if (!restaurant.isApproved) {
    const user = await getCurrentUser();
    if (!user || (user.role !== "admin" && user.id !== restaurant.ownerId)) {
      return NextResponse.json(
        { error: "Restaurant not found." },
        { status: 404 }
      );
    }
  }

  const [menu, offers, reviews] = await Promise.all([
    searchFoodItems({ restaurantId: id, onlyAvailable: false }),
    listOffers({ restaurantId: id }),
    listReviews({ restaurantId: id }),
  ]);

  return NextResponse.json({ restaurant, menu, offers, reviews });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requireUser(["restaurant", "admin"]);
  if (error) return error;

  const { id } = await context.params;
  const restaurant = await getRestaurantById(id);
  if (!restaurant) {
    return NextResponse.json(
      { error: "Restaurant not found." },
      { status: 404 }
    );
  }

  if (user.role !== "admin" && restaurant.ownerId !== user.id) {
    return NextResponse.json(
      { error: "You can only modify your own restaurant." },
      { status: 403 }
    );
  }

  const body = await request.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid update payload." },
      { status: 400 }
    );
  }

  const updates = { ...parsed.data };
  // Only admin can approve or suspend a restaurant
  if (user.role !== "admin") {
    delete updates.isApproved;
  }

  const updated = await updateRestaurant(id, updates);
  return NextResponse.json({ restaurant: updated });
}
