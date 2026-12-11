import { Suspense } from "react";
import {
  listCategories,
  listOffers,
  listRestaurants,
  searchFoodItems,
} from "@/lib/data/catalog-repo";
import { SearchClient } from "@/components/search/SearchClient";
import type { DietaryType } from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    city?: string;
    category?: string;
    maxPrice?: string;
    dietary?: string;
    minRating?: string;
    maxDeliveryTime?: string;
    minDiscount?: string;
    sort?: string;
  }>;
}) {
  const sp = await searchParams;
  const hasExplicitQuery = Boolean(
    sp.q?.trim() || (sp.category && sp.category !== "all") || sp.city
  );
  const [categories, initialItems, allRestaurants, offers] = await Promise.all([
    listCategories(),
    searchFoodItems({
      q: sp.q,
      city: sp.q || (sp.category && sp.category !== "all") ? sp.city : undefined,
      famousForCity:
        sp.city && !sp.q?.trim() && (!sp.category || sp.category === "all")
          ? sp.city
          : undefined,
      includeCatalogVariants: hasExplicitQuery,
      limit: sp.q || (sp.category && sp.category !== "all") ? 60 : sp.city ? 36 : undefined,
      category: sp.category,
      maxPricePaise: sp.maxPrice ? Number(sp.maxPrice) * 100 : undefined,
      dietary:
        sp.dietary && ["veg", "non_veg", "egg"].includes(sp.dietary)
          ? (sp.dietary as DietaryType)
          : "all",
      minRating: sp.minRating ? Number(sp.minRating) : undefined,
      maxDeliveryTime: sp.maxDeliveryTime
        ? Number(sp.maxDeliveryTime)
        : undefined,
      minDiscountPercent: sp.minDiscount ? Number(sp.minDiscount) : undefined,
      sort:
        (sp.sort as
          | "popularity"
          | "price_asc"
          | "price_desc"
          | "rating"
          | "discount") ?? "popularity",
      onlyAvailable: true,
    }),
    listRestaurants(),
    listOffers(),
  ]);

  const hotelDeals: Array<[string, string]> = [];
  const seen = new Set<string>();
  for (const offer of offers) {
    if (offer.restaurantId && !seen.has(offer.restaurantId)) {
      seen.add(offer.restaurantId);
      hotelDeals.push([offer.restaurantId, offer.badgeText]);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-[#102A56]">
          Search Dishes &amp; Hotels
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Pick your city, dish, or category to view matching hotels AND live
          dishes within your budget.
        </p>
      </div>

      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-slate-200" />}>
        <SearchClient
          initialItems={initialItems}
          categories={categories}
          allRestaurants={allRestaurants}
          hotelDeals={hotelDeals}
        />
      </Suspense>
    </div>
  );
}
