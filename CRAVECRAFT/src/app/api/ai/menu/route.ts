import { NextResponse } from "next/server";
import { z } from "zod";
import { askRestaurantMenuAI } from "@/lib/ai/crave-ai";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { sanitizeText } from "@/lib/security/sanitize";

const menuAiSchema = z.object({
  restaurantId: z.string().min(1).max(80),
  query: z.string().min(2).max(250),
  tasteProfile: z
    .object({
      dietary: z.enum(["veg", "non_veg", "egg"]).optional(),
      spiceLevel: z.enum(["mild", "medium", "spicy"]).optional(),
      maxBudgetRupees: z.number().positive().max(20000).optional(),
      healthyOnly: z.boolean().optional(),
      avoidIngredients: z.array(z.string().max(40)).max(8).optional(),
    })
    .optional(),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`ai-menu:${ip}`, 40, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many AI menu requests. Please wait a moment." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = menuAiSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid menu question." },
        { status: 400 }
      );
    }

    const result = await askRestaurantMenuAI({
      restaurantId: parsed.data.restaurantId,
      query: sanitizeText(parsed.data.query, 250),
      tasteProfile: parsed.data.tasteProfile,
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Could not analyze restaurant menu right now." },
      { status: 500 }
    );
  }
}
