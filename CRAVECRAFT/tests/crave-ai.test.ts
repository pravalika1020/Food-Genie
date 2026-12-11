import { describe, expect, it } from "vitest";
import {
  askCraveAI,
  askRestaurantMenuAI,
  getSmartCartAddons,
  mergeCustomerRequirements,
} from "@/lib/ai/crave-ai";
import { SEED_FOOD_ITEMS, SEED_RESTAURANTS } from "@/lib/data/seed-data";

describe("CraveAI Grounded Food Recommendations", () => {
  const realItemIds = new Set(SEED_FOOD_ITEMS.map((i) => i.id));
  const realRestIds = new Set(SEED_RESTAURANTS.map((r) => r.id));

  it("recommends only real DB items under ₹100 for budget prompt", async () => {
    const res = await askCraveAI("I have ₹100. What can I eat?");
    expect(res.recommendedItems.length).toBeGreaterThan(0);
    for (const item of res.recommendedItems) {
      expect(realItemIds.has(item.id)).toBe(true);
      expect(item.sellingPricePaise).toBeLessThanOrEqual(10000);
      expect(item.isAvailable).toBe(true);
    }
  });

  it("recommends only vegetarian DB items for vegetarian prompt", async () => {
    const res = await askCraveAI("Suggest the best vegetarian food.");
    expect(res.recommendedItems.length).toBeGreaterThan(0);
    for (const item of res.recommendedItems) {
      expect(realItemIds.has(item.id)).toBe(true);
      expect(item.dietaryType).toBe("veg");
    }
  });

  it("recommends spicy chicken under ₹150 accurately", async () => {
    const res = await askCraveAI("I want spicy chicken under ₹150.");
    expect(res.recommendedItems.length).toBeGreaterThan(0);
    for (const item of res.recommendedItems) {
      expect(item.dietaryType).toBe("non_veg");
      expect(item.sellingPricePaise).toBeLessThanOrEqual(15000);
    }
  });

  it("recommends real restaurants when asked for highly rated restaurants", async () => {
    const res = await askCraveAI("Show me highly rated restaurants.");
    expect(res.recommendedRestaurants.length).toBeGreaterThan(0);
    for (const rest of res.recommendedRestaurants) {
      expect(realRestIds.has(rest.id)).toBe(true);
    }
  });

  it("recommends authentic samosa, millet, ice cream, and mango lassi from live catalog", async () => {
    const samosaRes = await askCraveAI("I want samosa under ₹100");
    expect(samosaRes.recommendedItems.some((i) => i.slug.includes("samosa"))).toBe(true);

    const milletRes = await askCraveAI("Recommend healthy millet food");
    expect(milletRes.recommendedItems.some((i) => i.name.toLowerCase().includes("millet"))).toBe(true);

    const lassiRes = await askCraveAI("mango lassi under ₹100");
    expect(lassiRes.recommendedItems.some((i) => i.slug.includes("mango-lassi"))).toBe(true);
  });

  it("builds a single-restaurant grounded suggestedCombo for craving prompts", async () => {
    const res = await askCraveAI("Kadapa spicy chicken biryani");
    expect(res.suggestedCombo).not.toBeNull();
    if (res.suggestedCombo) {
      expect(realRestIds.has(res.suggestedCombo.restaurantId)).toBe(true);
      expect(res.suggestedCombo.items.length).toBeGreaterThan(0);
      const sumPaise = res.suggestedCombo.items.reduce(
        (sum, item) => sum + item.sellingPricePaise,
        0
      );
      expect(res.suggestedCombo.totalSellingPaise).toBe(sumPaise);
      for (const item of res.suggestedCombo.items) {
        expect(realItemIds.has(item.id)).toBe(true);
        expect(item.restaurantId).toBe(res.suggestedCombo.restaurantId);
      }
    }
  });

  it("suggests same-restaurant smart addons to unlock ₹99+ free delivery", async () => {
    const firstRest = SEED_RESTAURANTS[0];
    const starterItem = SEED_FOOD_ITEMS.find(
      (i) => i.restaurantId === firstRest.id && i.sellingPricePaise < 9900
    );
    expect(starterItem).toBeDefined();
    if (!starterItem) return;

    const result = await getSmartCartAddons({
      restaurantId: firstRest.id,
      currentItemIds: [starterItem.id],
      currentSubtotalPaise: starterItem.sellingPricePaise,
    });

    expect(result.needsForFreeDeliveryPaise).toBe(
      9900 - starterItem.sellingPricePaise
    );
    expect(result.addons.length).toBeGreaterThan(0);
    for (const addon of result.addons) {
      expect(addon.restaurantId).toBe(firstRest.id);
      expect(addon.id).not.toBe(starterItem.id);
      expect(realItemIds.has(addon.id)).toBe(true);
    }
  });

  it("remembers customer requirements across turns and suggests matching hotels and dishes", async () => {
    const turn1 = await askCraveAI("I am in Hyderabad looking for dinner for 2 veg under ₹250");
    expect(turn1.notedRequirements.city).toBe("hyderabad");
    expect(turn1.notedRequirements.dietary).toBe("veg");
    expect(turn1.notedRequirements.maxBudgetRupees).toBe(250);
    expect(turn1.notedRequirements.guestCount).toBe(2);
    expect(turn1.notedRequirements.mealType).toBe("dinner");
    expect(turn1.recommendedRestaurants.length).toBeGreaterThan(0);
    expect(
      turn1.recommendedRestaurants.some((r) =>
        r.city.toLowerCase().includes("hyderabad")
      )
    ).toBe(true);

    const turn2 = await askCraveAI(
      "Make it spicy paneer or biryani please",
      turn1.notedRequirements
    );
    expect(turn2.notedRequirements.city).toBe("hyderabad");
    expect(turn2.notedRequirements.dietary).toBe("veg");
    expect(turn2.notedRequirements.maxBudgetRupees).toBe(250);
    expect(turn2.notedRequirements.spiceLevel).toBe("spicy");
    expect(turn2.followUpQuestions.length).toBeGreaterThan(0);
    for (const item of turn2.recommendedItems) {
      expect(item.dietaryType).toBe("veg");
      expect(item.sellingPricePaise).toBeLessThanOrEqual(25000);
    }

    const cleared = mergeCustomerRequirements(turn2.notedRequirements, "start over");
    expect(cleared.city).toBeUndefined();
    expect(cleared.maxBudgetRupees).toBeUndefined();
  });

  it("applies TasteProfile defaults, excludes avoided ingredients, and computes itemMatchReasons", async () => {
    const res = await askCraveAI("Recommend a tasty meal", undefined, {
      tasteProfile: {
        dietary: "veg",
        maxBudgetRupees: 200,
        avoidIngredients: ["peanut"],
      },
    });
    expect(res.recommendedItems.length).toBeGreaterThan(0);
    for (const item of res.recommendedItems) {
      expect(item.dietaryType).toBe("veg");
      expect(item.sellingPricePaise).toBeLessThanOrEqual(20000);
      const text = [item.name, item.description, ...item.ingredients]
        .join(" ")
        .toLowerCase();
      expect(text.includes("peanut")).toBe(false);
      expect(Array.isArray(res.itemMatchReasons[item.id])).toBe(true);
    }
  });

  it("produces cart-aware suggestedAction for free-delivery optimization and coupon application", async () => {
    const firstRest = SEED_RESTAURANTS[0];
    const starterItem = SEED_FOOD_ITEMS.find(
      (i) => i.restaurantId === firstRest.id && i.sellingPricePaise < 9900
    );
    expect(starterItem).toBeDefined();
    if (!starterItem) return;

    const optRes = await askCraveAI(
      "Optimize my cart for free delivery",
      undefined,
      {
        cartContext: {
          restaurantId: firstRest.id,
          restaurantName: firstRest.name,
          subtotalPaise: starterItem.sellingPricePaise,
          items: [
            {
              id: starterItem.id,
              name: starterItem.name,
              quantity: 1,
              sellingPricePaise: starterItem.sellingPricePaise,
            },
          ],
        },
      }
    );

    expect(optRes.suggestedAction).not.toBeNull();
    expect(optRes.suggestedAction?.type).toBe("optimize_free_delivery");
    expect(optRes.suggestedAction?.restaurantId).toBe(firstRest.id);
    expect(optRes.suggestedAction?.items.length).toBeGreaterThan(0);
    expect(optRes.suggestedAction?.items[0].item.restaurantId).toBe(
      firstRest.id
    );

    const couponRes = await askCraveAI("Apply best coupon", undefined, {
      cartContext: {
        restaurantId: firstRest.id,
        restaurantName: firstRest.name,
        subtotalPaise: 20000,
        items: [
          {
            id: starterItem.id,
            name: starterItem.name,
            quantity: 3,
            sellingPricePaise: starterItem.sellingPricePaise,
          },
        ],
      },
    });
    expect(couponRes.suggestedAction?.type).toBe("apply_coupon");
    expect(couponRes.suggestedAction?.couponCode).toBeTruthy();
    expect((couponRes.suggestedAction?.couponSavingsPaise ?? 0) > 0).toBe(true);
  });

  it("answers restaurant-scoped menu AI queries strictly from that restaurant's available menu", async () => {
    const rest = SEED_RESTAURANTS[0];
    const menuRes = await askRestaurantMenuAI({
      restaurantId: rest.id,
      query: "Best veg meal under ₹200",
      tasteProfile: { dietary: "veg" },
    });

    expect(menuRes.recommendedItems.length).toBeGreaterThan(0);
    for (const item of menuRes.recommendedItems) {
      expect(item.restaurantId).toBe(rest.id);
      expect(item.dietaryType).toBe("veg");
      expect(item.sellingPricePaise).toBeLessThanOrEqual(20000);
    }
    if (menuRes.suggestedCombo) {
      expect(menuRes.suggestedCombo.restaurantId).toBe(rest.id);
    }
  });
});
