import Link from "next/link";
import { listOffers, listRestaurants } from "@/lib/data/catalog-repo";
import { RestaurantCard } from "@/components/food/RestaurantCard";
import { getCitiesByState, PAN_INDIA_CITIES } from "@/lib/locations/india";

export const dynamic = "force-dynamic";

export default async function RestaurantsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    city?: string;
    state?: string;
    cuisine?: string;
    vegOnly?: string;
    minRating?: string;
    maxDeliveryTime?: string;
  }>;
}) {
  const sp = await searchParams;
  const [restaurants, offers] = await Promise.all([
    listRestaurants({
      q: sp.q,
      city: sp.city,
      state: sp.state,
      cuisine: sp.cuisine,
      vegOnly: sp.vegOnly === "true",
      minRating: sp.minRating ? Number(sp.minRating) : undefined,
      maxDeliveryTime: sp.maxDeliveryTime
        ? Number(sp.maxDeliveryTime)
        : undefined,
    }),
    listOffers(),
  ]);

  const dealByRestId = new Map<string, string>();
  for (const offer of offers) {
    if (offer.restaurantId && !dealByRestId.has(offer.restaurantId)) {
      dealByRestId.set(offer.restaurantId, offer.badgeText);
    }
  }

  const visibleCities = sp.state
    ? getCitiesByState(sp.state)
    : PAN_INDIA_CITIES.map((c) => c.city);
  const cities = ["All India", ...visibleCities];

  const cuisines = [
    "All",
    "Biryani",
    "North Indian",
    "South Indian",
    "Healthy Bowls",
    "Pizza & Burgers",
    "Chinese & Asian",
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-[#102A56]">
            Discover Restaurants Across India
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Free delivery on orders ₹99+ across India •{" "}
            <strong className="text-[#102A56]">
              {restaurants.length} hotel{restaurants.length === 1 ? "" : "s"}
            </strong>{" "}
            matching{sp.state ? ` in ${sp.state}` : ""}{sp.city ? ` • ${sp.city}` : ""}
          </p>
        </div>

        <form className="flex items-center gap-2">
          <input
            name="q"
            defaultValue={sp.q ?? ""}
            placeholder="Filter by restaurant, city, or area..."
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#172554] outline-none focus:border-[#155EEF]"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#155EEF] px-4 py-2 text-sm font-bold text-white hover:bg-[#102A56]"
          >
            Filter
          </button>
        </form>
      </div>

      {/* State Focus Pills (Andhra Pradesh & Telangana + All India) */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-slate-500 mr-1">State:</span>
        {["All India", "Andhra Pradesh", "Telangana"].map((st) => {
          const active =
            (st === "All India" && !sp.state) ||
            sp.state?.toLowerCase() === st.toLowerCase();
          const href =
            st === "All India"
              ? "/restaurants"
              : `/restaurants?state=${encodeURIComponent(st)}`;
          return (
            <Link
              key={st}
              href={href}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition ${
                active
                  ? "bg-[#155EEF] text-white border-[#155EEF]"
                  : "bg-white text-[#102A56] border-blue-200 hover:bg-[#EFF6FF]"
              }`}
            >
              {st}
            </Link>
          );
        })}
      </div>

      {/* Pan-India City Pills */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-slate-500 mr-1">City:</span>
        {cities.map((city) => {
          const active =
            (city === "All India" && !sp.city) ||
            sp.city?.toLowerCase() === city.toLowerCase();
          const params = new URLSearchParams();
          if (sp.state && city !== "All India") params.set("state", sp.state);
          if (city !== "All India") params.set("city", city);
          const qs = params.toString();
          const href = qs ? `/restaurants?${qs}` : sp.state && city === "All India" ? `/restaurants?state=${encodeURIComponent(sp.state)}` : "/restaurants";
          return (
            <Link
              key={city}
              href={href}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                active
                  ? "bg-[#102A56] text-white"
                  : "bg-[#EFF6FF] text-[#155EEF] hover:bg-blue-100"
              }`}
            >
              {city}
            </Link>
          );
        })}
      </div>

      {/* Cuisine & Dietary Filter Pills */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {cuisines.map((c) => {
          const active =
            (c === "All" && !sp.cuisine) ||
            sp.cuisine?.toLowerCase() === c.toLowerCase();
          const params = new URLSearchParams();
          if (sp.city) params.set("city", sp.city);
          if (c !== "All") params.set("cuisine", c);
          const qs = params.toString();
          const href = qs ? `/restaurants?${qs}` : "/restaurants";
          return (
            <Link
              key={c}
              href={href}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                active
                  ? "bg-[#155EEF] text-white"
                  : "bg-white text-slate-700 border border-slate-200 hover:border-[#155EEF]"
              }`}
            >
              {c}
            </Link>
          );
        })}

        <Link
          href={
            sp.vegOnly === "true"
              ? "/restaurants"
              : "/restaurants?vegOnly=true"
          }
          className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
            sp.vegOnly === "true"
              ? "bg-[#16A34A] text-white"
              : "bg-white text-[#16A34A] border border-emerald-200 hover:bg-emerald-50"
          }`}
        >
          Pure Veg Only
        </Link>

        <Link
          href={
            sp.minRating === "4.5"
              ? "/restaurants"
              : "/restaurants?minRating=4.5"
          }
          className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
            sp.minRating === "4.5"
              ? "bg-[#102A56] text-white"
              : "bg-white text-slate-700 border border-slate-200 hover:border-[#102A56]"
          }`}
        >
          Rating 4.5+
        </Link>
      </div>

      {restaurants.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((rest) => (
            <RestaurantCard
              key={rest.id}
              restaurant={rest}
              dealBadge={dealByRestId.get(rest.id)}
            />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-bold text-[#102A56]">
            No restaurants matched your filters.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try switching back to All India or clearing your filters.
          </p>
          <Link
            href="/restaurants"
            className="mt-4 inline-block rounded-xl bg-[#155EEF] px-4 py-2 text-sm font-bold text-white"
          >
            Explore All India
          </Link>
        </div>
      )}
    </div>
  );
}
