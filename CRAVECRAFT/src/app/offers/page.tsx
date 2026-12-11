import Link from "next/link";
import { Tag, TicketPercent } from "lucide-react";
import {
  listCoupons,
  listOffers,
  searchFoodItems,
} from "@/lib/data/catalog-repo";
import { formatPaise } from "@/lib/pricing/calculator";
import { FoodCard } from "@/components/food/FoodCard";
import { CopyCouponButton } from "@/components/offers/CopyCouponButton";

export const dynamic = "force-dynamic";

export default async function OffersPage() {
  const [offers, coupons, items] = await Promise.all([
    listOffers(),
    listCoupons(),
    searchFoodItems({ sort: "discount", onlyAvailable: true }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      <div className="cc-gradient-hero rounded-3xl p-6 sm:p-10 text-white">
        <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
          TRANSPARENT CRAVECRAFT SAVINGS
        </span>
        <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
          Offers, Discounts & Promo Coupons
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-blue-100">
          Every CraveCraft dish shows real discounts with zero fake markups.
          Combine item discounts with coupon codes and enjoy free delivery on
          orders ₹99+.
        </p>
      </div>

      {/* Coupons */}
      <section>
        <h2 className="flex items-center gap-2 text-2xl font-extrabold text-[#102A56]">
          <TicketPercent className="h-6 w-6 text-[#155EEF]" />
          Active Promo Codes
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {coupons.map((c) => (
            <div
              key={c.id}
              className="cc-card p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-extrabold text-[#102A56]">
                    {c.title}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">{c.description}</p>
                <p className="mt-2 text-[11px] font-semibold text-slate-500">
                  Min order: {formatPaise(c.minOrderPaise)}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <CopyCouponButton code={c.code} />
                <Link
                  href={`/checkout?coupon=${encodeURIComponent(c.code)}`}
                  className="text-xs font-bold text-[#155EEF] hover:underline"
                >
                  Apply at Checkout →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Platform & Restaurant Offers */}
      <section>
        <h2 className="flex items-center gap-2 text-2xl font-extrabold text-[#102A56]">
          <Tag className="h-6 w-6 text-[#155EEF]" />
          Partner Campaigns
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {offers.map((o) => (
            <Link
              key={o.id}
              href={o.restaurantId ? `/restaurants/${o.restaurantId}` : "/restaurants"}
              className="cc-card flex flex-col justify-between p-5 bg-gradient-to-br from-white to-[#EFF6FF] hover:border-[#155EEF] transition"
            >
              <div>
                <span className="rounded-full bg-[#155EEF] px-2.5 py-0.5 text-[11px] font-bold text-white">
                  {o.badgeText}
                </span>
                <h3 className="mt-3 text-lg font-extrabold text-[#102A56]">
                  {o.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600">{o.description}</p>
              </div>
              <p className="mt-4 text-xs font-bold text-[#155EEF]">
                {o.restaurantName || "CraveCraft"} •{" "}
                {o.restaurantId ? "Order Deal From Hotel →" : "Browse Hotels →"}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Top Discounted Dishes */}
      <section>
        <h2 className="text-2xl font-extrabold text-[#102A56]">
          Biggest Real Discounts Right Now
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.slice(0, 8).map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
