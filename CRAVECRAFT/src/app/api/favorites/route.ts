import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, requireUser } from "@/lib/auth/session";
import { listFavorites, toggleFavorite } from "@/lib/data/order-repo";

const toggleSchema = z
  .object({
    restaurantId: z.string().optional(),
    foodItemId: z.string().optional(),
  })
  .refine((d) => Boolean(d.restaurantId || d.foodItemId), {
    message: "restaurantId or foodItemId required.",
  });

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ favorites: [] });
  const favorites = await listFavorites(user.id);
  return NextResponse.json({ favorites });
}

export async function POST(request: Request) {
  const { user, error } = await requireUser();
  if (error) return error;

  const body = await request.json();
  const parsed = toggleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid favorite target." },
      { status: 400 }
    );
  }

  const result = await toggleFavorite(user.id, parsed.data);
  const favorites = await listFavorites(user.id);
  return NextResponse.json({ ...result, favorites });
}
