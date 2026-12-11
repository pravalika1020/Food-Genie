import { NextResponse } from "next/server";
import { z } from "zod";
import { getSmartCartAddons } from "@/lib/ai/crave-ai";

const addonSchema = z.object({
  restaurantId: z.string().min(1),
  currentItemIds: z.array(z.string()).default([]),
  currentSubtotalPaise: z.number().int().min(0),
  dietary: z.enum(["veg", "non_veg", "egg"]).optional(),
  avoidIngredients: z.array(z.string().max(40)).max(8).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = addonSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid cart addon request." },
        { status: 400 }
      );
    }

    const result = await getSmartCartAddons(parsed.data);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Could not suggest cart add-ons." },
      { status: 500 }
    );
  }
}
