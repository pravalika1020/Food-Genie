import Link from "next/link";
import { notFound } from "next/navigation";
import { Flame, ShieldCheck, Star, Truck, Users } from "lucide-react";
import {
  getFoodItemById,
  getRestaurantById,
  listOffers,
  listRestaurants,
  listReviews,
  searchFoodItems,
} from "@/lib/data/catalog-repo";
import { formatPaise } from "@/lib/pricing/calculator";
import { DietaryBadge } from "@/components/common/Badges";
import { FoodDetailActions } from "@/components/food/FoodDetailActions";
import { FoodDetailInsights } from "@/components/food/FoodDetailInsights";
import { HotelsPreparingDishList } from "@/components/food/HotelsPreparingDishList";

export const dynamic = "force-dynamic";

export default async function FoodItemDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = await getFoodItemById(id);
  if (!item) notFound();

  const [restaurant, reviews, allItems, allRestaurants, offers] =
    await Promise.all([
      getRestaurantById(item.restaurantId),
      listReviews({ foodItemId: id }),
      searchFoodItems({ onlyAvailable: true }),
      listRestaurants(),
      listOffers(),
    ]);

  const hotelDeals: Array<[string, string]> = [];
  const seenDealRest = new Set<string>();
  for (const offer of offers) {
    if (offer.restaurantId && !seenDealRest.has(offer.restaurantId)) {
      seenDealRest.add(offer.restaurantId);
      hotelDeals.push([offer.restaurantId, offer.badgeText]);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      <div className="cc-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-6 bg-slate-100 h-72 lg:h-auto">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.imageUrl}
            alt={item.name}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DietaryBadge type={item.dietaryType} />
                <span className="text-xs font-bold uppercase tracking-wider text-[#155EEF]">
                  {item.categoryName || "Special"}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-[#16A34A]">
                <Star className="h-3.5 w-3.5 fill-[#16A34A]" />
                {item.rating.toFixed(1)} ({item.reviewCount})
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold text-[#102A56] sm:text-3xl">
              {item.name}
            </h1>

            {restaurant && (
              <Link
                href={`/restaurants/${restaurant.id}`}
                className="mt-1 inline-block text-sm font-semibold text-[#155EEF] hover:underline"
              >
                From {restaurant.name} • {restaurant.deliveryTimeMins} mins →
              </Link>
            )}

            <p className="mt-4 text-sm text-slate-600 leading-relaxed">
              {item.description}
            </p>

            {/* Pricing */}
            <div className="mt-5 flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-[#102A56]">
                {formatPaise(item.sellingPricePaise)}
              </span>
              {item.originalPricePaise > item.sellingPricePaise && (
                <>
                  <span className="text-base text-slate-400 line-through">
                    {formatPaise(item.originalPricePaise)}
                  </span>
                  <span className="rounded-lg bg-[#16A34A] px-2 py-0.5 text-xs font-bold text-white">
                    {item.discountPercent}% OFF
                  </span>
                </>
              )}
            </div>

            {/* Metadata pills */}
            <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-slate-700">
              <span className="inline-flex items-center gap-1 rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-1.5">
                <Flame className="h-3.5 w-3.5 text-orange-500" />
                Spice: {item.spiceLevel}
              </span>
              <span className="inline-flex items-center gap-1 rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-1.5">
                <Users className="h-3.5 w-3.5 text-[#155EEF]" />
                Serves {item.servings}
              </span>
              {item.calories && (
                <span className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-1.5">
                  {item.calories} kcal
                </span>
              )}
            </div>

            {item.ingredients.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Key Ingredients
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {item.ingredients.map((ing) => (
                    <span
                      key={ing}
                      className="rounded-full bg-[#EFF6FF] px-2.5 py-1 text-xs font-medium text-[#102A56]"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="mt-6 rounded-xl bg-[#EFF6FF] p-3 text-xs text-[#102A56] flex flex-wrap gap-4">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Truck className="h-4 w-4 text-[#155EEF]" />
                {item.sellingPricePaise >= 9900
                  ? "Qualifies for FREE delivery!"
                  : `Add ${formatPaise(
                      9900 - item.sellingPricePaise
                    )} more for FREE delivery`}
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
                100% Real Discounts • Zero Markup
              </span>
            </div>

            <FoodDetailActions item={item} />
          </div>
        </div>
      </div>

      {/* CraveAI Dish Fit & Smart Pairings */}
      <FoodDetailInsights item={item} />

      {/* All Hotels Preparing This Dish */}
      <HotelsPreparingDishList
        targetItem={item}
        allItems={allItems}
        allRestaurants={allRestaurants}
        hotelDeals={hotelDeals}
      />

      {/* Reviews */}
      <section>
        <h2 className="text-xl font-extrabold text-[#102A56]">
          Dish Reviews
        </h2>
        {reviews.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {reviews.map((rev) => (
              <div key={rev.id} className="cc-card p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#102A56]">
                    {rev.userName}
                  </span>
                  <span className="text-xs font-bold text-[#16A34A]">
                    ★ {rev.rating}.0
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{rev.comment}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm text-slate-500">
            No reviews yet for this dish. Order and be the first to review!
          </p>
        )}
      </section>
    </div>
  );
}
