import { notFound } from "next/navigation";
import { Clock, MapPin, Phone, Star, Tag } from "lucide-react";
import {
  getRestaurantById,
  listOffers,
  listReviews,
  searchFoodItems,
} from "@/lib/data/catalog-repo";
import { RestaurantMenuBrowser } from "@/components/restaurant/RestaurantMenuBrowser";
import { CopyCouponButton } from "@/components/offers/CopyCouponButton";

export const dynamic = "force-dynamic";

export default async function RestaurantDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const restaurant = await getRestaurantById(id);
  if (!restaurant) notFound();

  const [menu, offers, reviews] = await Promise.all([
    searchFoodItems({ restaurantId: id, onlyAvailable: true }),
    listOffers({ restaurantId: id }),
    listReviews({ restaurantId: id }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Restaurant Hero Banner */}
      <div className="cc-card overflow-hidden">
        <div className="relative h-56 sm:h-64 w-full bg-slate-200">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={restaurant.bannerUrl || restaurant.imageUrl}
            alt={restaurant.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#102A56]/90 via-[#102A56]/30 to-transparent" />
          <div className="absolute bottom-4 left-5 right-5 flex flex-col gap-2 text-white sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {restaurant.isVegOnly && (
                  <span className="rounded-full bg-[#16A34A] px-2.5 py-0.5 text-xs font-bold">
                    PURE VEG
                  </span>
                )}
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold">
                  {restaurant.isOpen ? "Open Now" : "Currently Closed"}
                </span>
              </div>
              <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                {restaurant.name}
              </h1>
              <p className="text-xs sm:text-sm text-blue-100">
                {restaurant.cuisines.join(" • ")}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white px-3 py-2 text-[#102A56] text-center shadow-md">
                <p className="flex items-center justify-center gap-1 text-base font-extrabold text-[#16A34A]">
                  <Star className="h-4 w-4 fill-[#16A34A]" />
                  {restaurant.rating.toFixed(1)}
                </p>
                <p className="text-[10px] font-semibold text-slate-500">
                  {restaurant.reviewCount} ratings
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#155EEF] shrink-0" />
            <span>
              {restaurant.address}, {restaurant.city}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#155EEF] shrink-0" />
            <span>{restaurant.deliveryTimeMins} mins • Free delivery ₹99+</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-[#155EEF] shrink-0" />
            <span>{restaurant.phone}</span>
          </div>
        </div>
      </div>

      {/* Restaurant Offers & Instant Coupons */}
      <section className="space-y-3">
        {offers.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {offers.map((offer) => (
              <div
                key={offer.id}
                className="flex items-center gap-3 rounded-2xl border border-blue-200 bg-[#EFF6FF] p-4"
              >
                <Tag className="h-5 w-5 text-[#155EEF] shrink-0" />
                <div>
                  <span className="inline-block rounded-full bg-[#155EEF] px-2 py-0.5 text-[10px] font-bold text-white">
                    {offer.badgeText}
                  </span>
                  <p className="mt-1 text-sm font-bold text-[#102A56]">
                    {offer.title}
                  </p>
                  <p className="text-xs text-slate-600">{offer.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 px-4 py-3">
          <p className="text-xs font-extrabold text-[#102A56]">
            Tap any deal code below to save &amp; auto-apply at checkout:
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {["FIRST25", "CRAVE20", "HOTEL30", "SMART50"].map((code) => (
              <CopyCouponButton key={code} code={code} />
            ))}
          </div>
        </div>
      </section>

      {/* Menu */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-extrabold text-[#102A56]">
              Available Menu ({menu.length}{" "}
              {menu.length === 1 ? "item" : "items"})
            </h2>
            <p className="text-xs text-slate-500">
              All currently available dishes prepared fresh at{" "}
              {restaurant.name}.
            </p>
          </div>
          {menu.length > 0 && (
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-[#16A34A]">
              Live Available Items Only
            </span>
          )}
        </div>
        <RestaurantMenuBrowser
          items={menu}
          restaurantName={restaurant.name}
          restaurantId={restaurant.id}
        />
      </section>

      {/* Reviews */}
      {reviews.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-extrabold text-[#102A56]">
            Customer Reviews
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
        </section>
      )}
    </div>
  );
}
