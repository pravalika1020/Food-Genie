import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import { createReview, listReviews } from "@/lib/data/catalog-repo";
import { sanitizeText } from "@/lib/security/sanitize";

const reviewSchema = z.object({
  restaurantId: z.string().min(1),
  foodItemId: z.string().optional().nullable(),
  orderId: z.string().optional().nullable(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(3).max(500),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const reviews = await listReviews({
    restaurantId: searchParams.get("restaurantId") ?? undefined,
    foodItemId: searchParams.get("foodItemId") ?? undefined,
    limit: searchParams.get("limit")
      ? Number(searchParams.get("limit"))
      : undefined,
  });
  return NextResponse.json({ reviews });
}

export async function POST(request: Request) {
  const { user, error } = await requireUser();
  if (error) return error;

  const body = await request.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please provide a rating (1-5) and comment." },
      { status: 400 }
    );
  }

  const review = await createReview({
    userId: user.id,
    userName: user.fullName || user.email.split("@")[0],
    restaurantId: parsed.data.restaurantId,
    foodItemId: parsed.data.foodItemId ?? null,
    orderId: parsed.data.orderId ?? null,
    rating: parsed.data.rating,
    comment: sanitizeText(parsed.data.comment, 500),
  });

  return NextResponse.json({ review }, { status: 201 });
}
