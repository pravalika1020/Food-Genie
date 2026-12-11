"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Sparkles } from "lucide-react";
import { LocationSelector } from "@/components/location/LocationSelector";
import { useApp } from "@/context/AppContext";
import { resolveLocationCity } from "@/lib/data/dish-matching";

export function HomeHeroSearch() {
  const router = useRouter();
  const { locationArea, liveLocation } = useApp();
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    const q = query.trim();
    if (q) params.set("q", q);
    const activeCity = resolveLocationCity(locationArea, liveLocation?.city);
    if (activeCity) params.set("city", activeCity);
    const qs = params.toString();
    router.push(qs ? `/search?${qs}` : "/search");
  };

  return (
    <div className="mt-6 space-y-3">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-xl sm:flex-row sm:items-center"
      >
        <div className="flex items-center border-b border-slate-100 px-3 py-2 sm:border-b-0 sm:border-r sm:w-60">
          <LocationSelector variant="hero" />
        </div>

        <div className="flex flex-1 items-center px-3 py-1">
          <Search className="h-4 w-4 text-slate-400 shrink-0" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search biryani, masala dosa, healthy bowls, or restaurants..."
            className="w-full bg-transparent px-2.5 py-1.5 text-sm text-[#172554] placeholder:text-slate-400 outline-none"
          />
        </div>

        <button
          type="submit"
          className="rounded-xl bg-[#155EEF] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#102A56] transition shrink-0"
        >
          Find Food
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-2 text-xs text-blue-100">
        <span>Try:</span>
        <Link
          href="/search?maxPrice=99"
          className="rounded-full bg-white/15 px-3 py-1 font-semibold text-white hover:bg-white/25"
        >
          Meals Under ₹99
        </Link>
        <Link
          href="/search?dietary=veg"
          className="rounded-full bg-white/15 px-3 py-1 font-semibold text-white hover:bg-white/25"
        >
          Pure Veg Picks
        </Link>
        <Link
          href="/restaurants"
          className="rounded-full bg-white/15 px-3 py-1 font-semibold text-white hover:bg-white/25"
        >
          Pan-India Kitchens
        </Link>
        <Link
          href="/ai"
          className="inline-flex items-center gap-1 rounded-full bg-emerald-500/25 border border-emerald-300/40 px-3 py-1 font-semibold text-white hover:bg-emerald-500/35"
        >
          <Sparkles className="h-3 w-3" />
          Ask CraveAI
        </Link>
      </div>
    </div>
  );
}
