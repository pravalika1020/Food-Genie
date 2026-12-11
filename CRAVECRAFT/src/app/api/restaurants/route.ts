import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, requireUser } from "@/lib/auth/session";
import {
  createRestaurant,
  listRestaurants,
} from "@/lib/data/catalog-repo";
import { isValidImageUrl, sanitizeText } from "@/lib/security/sanitize";

const createRestaurantSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().min(5).max(600),
  cuisines: z.array(z.string().min(1)).min(1),
  address: z.string().min(4).max(250),
  city: z.string().min(2).max(80),
  area: z.string().min(2).max(80),
  phone: z.string().min(6).max(20),
  imageUrl: z.string().optional(),
  deliveryTimeMins: z.number().int().min(10).max(120).default(30),
  isVegOnly: z.boolean().default(false),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mine = searchParams.get("mine") === "true";
  const includeUnapproved = searchParams.get("includeUnapproved") === "true";

  if (mine) {
    const { user, error } = await requireUser(["restaurant", "admin"]);
    if (error) return error;
    const restaurants =
      user.role === "admin"
        ? await listRestaurants({ includeUnapproved: true })
        : await listRestaurants({ ownerId: user.id, includeUnapproved: true });
    return NextResponse.json({ restaurants });
  }

  let allowUnapproved = false;
  if (includeUnapproved) {
    const current = await getCurrentUser();
    allowUnapproved = current?.role === "admin";
  }

  const restaurants = await listRestaurants({
    includeUnapproved: allowUnapproved,
    q: searchParams.get("q") ?? undefined,
    city: searchParams.get("city") ?? undefined,
    state: searchParams.get("state") ?? undefined,
    cuisine: searchParams.get("cuisine") ?? undefined,
    vegOnly: searchParams.get("vegOnly") === "true",
    minRating: searchParams.get("minRating")
      ? Number(searchParams.get("minRating"))
      : undefined,
    maxDeliveryTime: searchParams.get("maxDeliveryTime")
      ? Number(searchParams.get("maxDeliveryTime"))
      : undefined,
  });

  return NextResponse.json({ restaurants });
}

export async function POST(request: Request) {
  const { user, error } = await requireUser(["restaurant", "admin", "customer"]);
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = createRestaurantSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid restaurant data." },
        { status: 400 }
      );
    }

    const fallbackImg =
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80";
    const imageUrl =
      parsed.data.imageUrl && isValidImageUrl(parsed.data.imageUrl)
        ? parsed.data.imageUrl
        : fallbackImg;

    const created = await createRestaurant(user.id, {
      name: sanitizeText(parsed.data.name, 120),
      description: sanitizeText(parsed.data.description, 600),
      cuisines: parsed.data.cuisines.map((c) => sanitizeText(c, 40)),
      address: sanitizeText(parsed.data.address, 250),
      city: sanitizeText(parsed.data.city, 80),
      area: sanitizeText(parsed.data.area, 80),
      phone: sanitizeText(parsed.data.phone, 20),
      imageUrl,
      deliveryTimeMins: parsed.data.deliveryTimeMins,
      isVegOnly: parsed.data.isVegOnly,
      isApproved: user.role === "admin",
    });

    return NextResponse.json({ restaurant: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to register restaurant." },
      { status: 500 }
    );
  }
}
