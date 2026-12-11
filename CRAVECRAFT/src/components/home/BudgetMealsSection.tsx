"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import type { FoodItem } from "@/types/domain";
import { FoodCard } from "@/components/food/FoodCard";
import { useApp } from "@/context/AppContext";
import { resolveLocationCity } from "@/lib/data/dish-matching";

const BUDGET_TABS = [
  { label: "Under ₹99", maxPaise: 9900, href: "/search?maxPrice=99" },
  { label: "Under ₹149", maxPaise: 14900, href: "/search?maxPrice=149" },
  { label: "Under ₹199", maxPaise: 19900, href: "/search?maxPrice=199" },
  { label: "Under ₹299", maxPaise: 29900, href: "/search?maxPrice=299" },
];

export function BudgetMealsSection({ items }: { items: FoodItem[] }) {
  const { locationArea, liveLocation } = useApp();
  const [selectedMax, setSelectedMax] = useState(9900);

  const activeCity = useMemo(
    () => resolveLocationCity(locationArea, liveLocation?.city),
    [locationArea, liveLocation?.city]
  );

  const filtered = useMemo(() => {
    const withinBudget = items.filter((i) => i.sellingPricePaise <= selectedMax);
    if (!activeCity) return withinBudget.slice(0, 4);
    const cityLower = activeCity.toLowerCase();
    const local = withinBudget.filter((i) =>
      `${i.restaurantName ?? ""} ${i.name} ${i.description}`
        .toLowerCase()
        .includes(cityLower)
    );
    return (local.length >= 2 ? local : withinBudget).slice(0, 4);
  }, [activeCity, items, selectedMax]);

  const activeTab =
    BUDGET_TABS.find((t) => t.maxPaise === selectedMax) ?? BUDGET_TABS[0];
  const viewAllHref = activeCity
    ? `${activeTab.href}&city=${encodeURIComponent(activeCity)}`
    : activeTab.href;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-block rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#155EEF]">
            CRAVECRAFT AFFORDABLE PRICING
          </span>
          <h2 className="mt-2 text-2xl font-extrabold text-[#102A56]">
            Budget-Friendly Meals
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Real discounted dishes across India — add ₹99+ to unlock free
            delivery with zero hidden markups.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {BUDGET_TABS.map((tab) => (
            <button
              key={tab.maxPaise}
              type="button"
              onClick={() => setSelectedMax(tab.maxPaise)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                selectedMax === tab.maxPaise
                  ? "bg-[#155EEF] text-white shadow-sm"
                  : "bg-white text-[#172554] border border-slate-200 hover:border-[#155EEF]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No dishes currently available under this tier.
        </div>
      )}

      <div className="mt-5 text-right">
        <Link
          href={viewAllHref}
          className="text-sm font-bold text-[#155EEF] hover:underline"
        >
          View all meals {activeTab.label.toLowerCase()}
          {activeCity ? ` in ${activeCity}` : ""} →
        </Link>
      </div>
    </section>
  );
}
