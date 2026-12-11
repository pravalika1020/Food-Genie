import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import { askCraveAI } from "@/lib/ai/crave-ai";
import { saveAiTurn } from "@/lib/data/order-repo";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { sanitizeText } from "@/lib/security/sanitize";

const requirementsSchema = z
  .object({
    city: z.string().max(60).optional(),
    dietary: z.enum(["veg", "non_veg", "egg"]).optional(),
    maxBudgetRupees: z.number().positive().max(20000).optional(),
    spiceLevel: z.enum(["mild", "medium", "spicy"]).optional(),
    guestCount: z.number().int().min(1).max(30).optional(),
    cravings: z.array(z.string().max(40)).max(6).optional(),
    mealType: z
      .enum(["breakfast", "lunch", "snacks", "dinner", "dessert"])
      .optional(),
    healthyOnly: z.boolean().optional(),
    specialNotes: z.array(z.string().max(50)).max(6).optional(),
    avoidIngredients: z.array(z.string().max(40)).max(8).optional(),
  })
  .optional();

const tasteProfileSchema = z
  .object({
    dietary: z.enum(["veg", "non_veg", "egg"]).optional(),
    spiceLevel: z.enum(["mild", "medium", "spicy"]).optional(),
    maxBudgetRupees: z.number().positive().max(20000).optional(),
    healthyOnly: z.boolean().optional(),
    avoidIngredients: z.array(z.string().max(40)).max(8).optional(),
    favoriteCuisines: z.array(z.string().max(40)).max(8).optional(),
    householdSize: z.number().int().min(1).max(20).optional(),
    preferredCity: z.string().max(60).optional(),
  })
  .optional();

const cartContextSchema = z
  .object({
    restaurantId: z.string().max(80).nullable().optional(),
    restaurantName: z.string().max(120).nullable().optional(),
    subtotalPaise: z.number().int().min(0).max(5000000).optional(),
    items: z
      .array(
        z.object({
          id: z.string().max(80),
          name: z.string().max(120),
          quantity: z.number().int().min(1).max(50),
          sellingPricePaise: z.number().int().min(0),
        })
      )
      .max(30)
      .optional(),
  })
  .optional();

const chatSchema = z.object({
  message: z.string().min(2).max(400),
  conversationId: z.string().optional().nullable(),
  requirements: requirementsSchema,
  tasteProfile: tasteProfileSchema,
  cartContext: cartContextSchema,
  mode: z.enum(["concierge", "party", "healthy", "budget"]).optional(),
  resetRequirements: z.boolean().optional(),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`ai:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded for CraveAI. Please wait a moment." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = chatSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a food question (2-400 characters)." },
        { status: 400 }
      );
    }

    const prompt = sanitizeText(parsed.data.message, 400);
    const user = await getCurrentUser();
    const aiResult = await askCraveAI(prompt, parsed.data.requirements, {
      resetRequirements: parsed.data.resetRequirements,
      tasteProfile: parsed.data.tasteProfile,
      cartContext: parsed.data.cartContext,
      mode: parsed.data.mode,
    });

    const saved = await saveAiTurn({
      conversationId: parsed.data.conversationId ?? null,
      userId: user?.id ?? null,
      userMessage: prompt,
      assistantMessage: aiResult.reply,
      recommendedItemIds: aiResult.recommendedItems.map((i) => i.id),
      recommendedRestaurantIds: aiResult.recommendedRestaurants.map((r) => r.id),
    });

    return NextResponse.json({
      ...aiResult,
      conversationId: saved.conversation.id,
    });
  } catch {
    return NextResponse.json(
      { error: "CraveAI is temporarily unavailable. Please try again." },
      { status: 500 }
    );
  }
}
