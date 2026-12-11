import Link from "next/link";
import { CheckCircle2, ShieldCheck, Star, Tag, Truck } from "lucide-react";
import {
  listCategories,
  listOffers,
  listRestaurants,
  listReviews,
  searchFoodItems,
} from "@/lib/data/catalog-repo";
import { askCraveAI } from "@/lib/ai/crave-ai";
import { AiHeroOrderStudio } from "@/components/home/AiHeroOrderStudio";
import { AiMealPlanner } from "@/components/home/AiMealPlanner";
import { BudgetMealsSection } from "@/components/home/BudgetMealsSection";
import { LocationCatalogSection } from "@/components/home/LocationCatalogSection";
import { FoodCard } from "@/components/food/FoodCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, restaurants, allItems, offers, reviews, initialAiDraft] =
    await Promise.all([
      listCategories(),
      listRestaurants(),
      searchFoodItems({ onlyAvailable: true, includeCatalogVariants: false }),
      listOffers(),
      listReviews({ limit: 3 }),
      askCraveAI("Best rated meal combo under ₹250"),
    ]);

  const hotelDealByRestId = new Map<string, string>();
  for (const offer of offers) {
    if (offer.restaurantId && !hotelDealByRestId.has(offer.restaurantId)) {
      hotelDealByRestId.set(offer.restaurantId, offer.badgeText);
    }
  }
  const hotelDealEntries = Array.from(hotelDealByRestId.entries());
  const recommendedDishes = allItems
    .filter((i) => i.isRecommended)
    .slice(0, 8);

  return (
    <div>
      {/* AI-First Hero Ordering Command Center */}
      <section className="cc-gradient-hero text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 space-y-6">
          <AiHeroOrderStudio initialCombo={initialAiDraft.suggestedCombo} />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl text-xs">
            <div className="rounded-xl bg-white/10 p-3 backdrop-blur-xs flex items-center gap-3">
              <Truck className="h-4 w-4 text-emerald-300 shrink-0" />
              <div>
                <p className="font-bold">₹0 Free Delivery</p>
                <p className="text-blue-100">Orders ₹99+ auto-optimized</p>
              </div>
            </div>
            <div className="rounded-xl bg-white/10 p-3 backdrop-blur-xs flex items-center gap-3">
              <ShieldCheck className="h-4 w-4 text-emerald-300 shrink-0" />
              <div>
                <p className="font-bold">100% Grounded AI</p>
                <p className="text-blue-100">Live menus &amp; verified prices</p>
              </div>
            </div>
            <div className="rounded-xl bg-white/10 p-3 backdrop-blur-xs flex items-center gap-3">
              <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" />
              <div>
                <p className="font-bold">1-Tap AI Checkout</p>
                <p className="text-blue-100">Best coupon auto-matched</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI Meal Ordering Hub */}
      <AiMealPlanner />

      {/* Food Categories */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold text-[#102A56]">
            Explore by Category
          </h2>
          <Link
            href="/search"
            className="text-sm font-bold text-[#155EEF] hover:underline"
          >
            Browse All →
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/search?category=${encodeURIComponent(cat.slug)}`}
              className="cc-card group flex flex-col items-center p-3 text-center hover:border-[#155EEF]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cat.imageUrl}
                alt={cat.name}
                className="h-20 w-20 rounded-2xl object-cover shadow-xs transition-transform group-hover:scale-105"
              />
              <span className="mt-2.5 text-xs font-bold text-[#102A56]">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Best Offers Banner */}
      <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-extrabold text-[#102A56]">
            Best Offers & Deals
          </h2>
          <Link
            href="/offers"
            className="text-sm font-bold text-[#155EEF] hover:underline"
          >
            All Offers & Coupons →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {offers.slice(0, 6).map((offer) => (
            <Link
              key={offer.id}
              href={
                offer.restaurantId
                  ? `/restaurants/${offer.restaurantId}`
                  : "/offers"
              }
              className="cc-card flex flex-col justify-between p-5 bg-gradient-to-br from-white to-[#EFF6FF] hover:border-[#155EEF]"
            >
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#155EEF] px-2.5 py-0.5 text-[11px] font-bold text-white">
                  <Tag className="h-3 w-3" />
                  {offer.badgeText}
                </span>
                <h3 className="mt-3 text-lg font-extrabold text-[#102A56]">
                  {offer.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  {offer.description}
                </p>
              </div>
              <p className="mt-4 text-xs font-bold text-[#155EEF]">
                {offer.restaurantName || "Platform-wide"} •{" "}
                {offer.restaurantId ? "Order Hotel Deal →" : "View Coupons →"}
              </p>
            </Link>
          ))}
        </div>

        {/* 1-Tap Quick Shortcuts for Easy Navigation */}
        <div className="mt-5 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3.5 text-xs">
          <span className="font-extrabold text-[#102A56] mr-1">
            Quick Shortcuts:
          </span>
          {[
            { label: "All Hotel Deals & Coupons", href: "/offers" },
            { label: "Under ₹99 Meals", href: "/search?maxPrice=99" },
            { label: "Andhra Pradesh Hotels", href: "/restaurants?state=Andhra%20Pradesh" },
            { label: "Telangana Hotels", href: "/restaurants?state=Telangana" },
            { label: "Kadapa Hotels", href: "/restaurants?city=Kadapa" },
            { label: "Hyderabad Hotels", href: "/restaurants?city=Hyderabad" },
            { label: "AI Meal Builder", href: "/ai" },
          ].map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className="rounded-full border border-blue-200 bg-[#EFF6FF] px-3 py-1 font-bold text-[#155EEF] hover:bg-[#155EEF] hover:text-white transition"
            >
              {s.label}
            </Link>
          ))}
        </div>
      </section>

      {/* Location-Aware Hotels & Dishes */}
      <LocationCatalogSection
        restaurants={restaurants}
        items={allItems}
        hotelDeals={hotelDealEntries}
      />

      {/* Budget-Friendly Meals */}
      <BudgetMealsSection items={allItems} />

      {/* Recommended Food */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold text-[#102A56]">
            Recommended For You
          </h2>
          <Link
            href="/ai"
            className="text-sm font-bold text-[#155EEF] hover:underline"
          >
            Personalize with CraveAI →
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {recommendedDishes.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-extrabold text-[#102A56]">
          Loved by Smart Foodies
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {reviews.map((rev) => (
            <div key={rev.id} className="cc-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#102A56]">
                  {rev.userName}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-[#16A34A]">
                  <Star className="h-3 w-3 fill-[#16A34A]" />
                  {rev.rating}.0
                </span>
              </div>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                &ldquo;{rev.comment}&rdquo;
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
